import { getBabyById } from "@tiny-steps/db/queries/baby";
import {
	deleteVaccineRecordById,
	getVaccineRecordById,
	insertVaccineRecord,
	listUpcomingVaccineRecords,
	listVaccineRecords,
	updateVaccineRecordById,
	type VaccineRecord,
} from "@tiny-steps/db/queries/vaccine";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import { calcAge, formatAge } from "../lib/age";

/** 严格 `YYYY-MM-DD` → UTC Date；不接受 coerce，避免 null 被转成 1970-01-01 绕过必填。 */
const dateSchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, "请选择有效的日期")
	.transform((s, ctx) => {
		const dt = new Date(`${s}T00:00:00Z`);
		if (Number.isNaN(dt.getTime()) || s !== dt.toISOString().slice(0, 10)) {
			ctx.addIssue({ code: "custom", message: "日期无效" });
			return z.NEVER;
		}
		return dt;
	});

/** 客户端本地「今天」（YYYY-MM-DD），用于待接种边界与月龄按用户本地日历计算。 */
const todaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((s) => {
		const dt = new Date(`${s}T00:00:00Z`);
		return !Number.isNaN(dt.getTime()) && s === dt.toISOString().slice(0, 10);
	}, "无效日期");

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const nameSchema = z
	.string()
	.trim()
	.min(1, "请输入疫苗名称")
	.max(60, "疫苗名称最多 60 个字符");
const locationSchema = z.string().trim().max(60, "地点最多 60 个字符");
const batchNoSchema = z.string().trim().max(60, "批次号最多 60 个字符");
const noteSchema = z.string().trim().max(500, "备注最多 500 个字符");

const createInput = z.object({
	babyId: z.uuid(),
	vaccineName: nameSchema,
	vaccinationDate: dateSchema,
	location: locationSchema.nullish(),
	batchNo: batchNoSchema.nullish(),
	nextDate: dateSchema.nullish(),
	note: noteSchema.nullish(),
	today: todaySchema.optional(),
});

const updateInput = z
	.object({
		id: z.uuid(),
		vaccineName: nameSchema.optional(),
		vaccinationDate: dateSchema.optional(),
		location: locationSchema.nullish(),
		batchNo: batchNoSchema.nullish(),
		nextDate: dateSchema.nullish(),
		note: noteSchema.nullish(),
		today: todaySchema.optional(),
	})
	.refine(
		(o) =>
			Object.entries(o).some(
				([k, v]) => k !== "id" && k !== "today" && v !== undefined,
			),
		{ message: "没有需要更新的字段" },
	);

function resolveToday(today?: string): Date {
	if (today) {
		return new Date(`${today}T00:00:00Z`);
	}
	const now = new Date();
	return new Date(
		Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
	);
}

/** 归属校验：宝宝必须属于当前用户，否则 NOT_FOUND。 */
async function assertBabyOwnership(babyId: string, userId: string) {
	const baby = await getBabyById(babyId, userId);
	if (!baby) {
		throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
	}
	return baby;
}

/** 接种日期不得早于宝宝出生日期（按日历日比较）。 */
function assertNotBeforeBirth(vaccinationDate: Date, birthday: Date) {
	const vac = Date.UTC(
		vaccinationDate.getUTCFullYear(),
		vaccinationDate.getUTCMonth(),
		vaccinationDate.getUTCDate(),
	);
	const birth = Date.UTC(
		birthday.getUTCFullYear(),
		birthday.getUTCMonth(),
		birthday.getUTCDate(),
	);
	if (vac < birth) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "接种日期不能早于宝宝出生日期",
		});
	}
}

function toUTCDay(d: Date): number {
	return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * 「不得晚于今天」的上界（UTC 日历日）。客户端 today 只能收紧、不能放宽：
 * 取 min(客户端 today, 服务端今天+1 日历日)，防止伪造未来 today 绕过校验。
 */
function maxAllowedDay(clientToday?: string): number {
	const serverMax = toUTCDay(new Date(Date.now() + 24 * 60 * 60 * 1000));
	if (!clientToday) return serverMax;
	return Math.min(toUTCDay(new Date(`${clientToday}T00:00:00Z`)), serverMax);
}

/** 接种日期不得晚于「今天」（上界见 maxAllowedDay，不盲信客户端 today）。 */
function assertNotFuture(vaccinationDate: Date, today?: string) {
	if (toUTCDay(vaccinationDate) > maxAllowedDay(today)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "接种日期不能晚于今天",
		});
	}
}

/** 下次接种时间不得早于本次接种日期。 */
function assertNextNotBeforeVaccination(vaccinationDate: Date, nextDate: Date) {
	if (toUTCDay(nextDate) < toUTCDay(vaccinationDate)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "下次接种时间不能早于本次接种日期",
		});
	}
}

/** DB 行 → 前端 DTO：附接种当时派生月龄。 */
function toVaccineDTO(record: VaccineRecord, birthday: Date) {
	return {
		...record,
		age: formatAge(birthday, record.vaccinationDate),
	};
}

export const vaccineRouter = router({
	list: protectedProcedure
		.input(z.object({ babyId: z.uuid(), today: todaySchema.optional() }))
		.query(async ({ ctx, input }) => {
			const baby = await assertBabyOwnership(input.babyId, ctx.user.id);
			const rows = await listVaccineRecords(ctx.user.id, input.babyId);
			return rows.map((r) => toVaccineDTO(r, baby.birthday));
		}),

	upcoming: protectedProcedure
		.input(z.object({ babyId: z.uuid(), today: todaySchema.optional() }))
		.query(async ({ ctx, input }) => {
			const baby = await assertBabyOwnership(input.babyId, ctx.user.id);
			const today = resolveToday(input.today);
			const rows = await listUpcomingVaccineRecords(
				ctx.user.id,
				input.babyId,
				today,
			);
			return rows.map((r) => {
				// nextDate 在 upcoming 查询里一定非空（gte 过滤）。
				const next = r.nextDate ?? today;
				const nextDay = Date.UTC(
					next.getUTCFullYear(),
					next.getUTCMonth(),
					next.getUTCDate(),
				);
				const todayDay = Date.UTC(
					today.getUTCFullYear(),
					today.getUTCMonth(),
					today.getUTCDate(),
				);
				const daysUntil = Math.round((nextDay - todayDay) / MS_PER_DAY);
				return { ...toVaccineDTO(r, baby.birthday), daysUntil };
			});
		}),

	create: protectedProcedure
		.input(createInput)
		.mutation(async ({ ctx, input }) => {
			const baby = await assertBabyOwnership(input.babyId, ctx.user.id);
			assertNotBeforeBirth(input.vaccinationDate, baby.birthday);
			assertNotFuture(input.vaccinationDate, input.today);
			if (input.nextDate) {
				assertNextNotBeforeVaccination(input.vaccinationDate, input.nextDate);
			}
			const { ageDays, ageMonths } = calcAge(
				baby.birthday,
				input.vaccinationDate,
			);
			const record = await insertVaccineRecord({
				userId: ctx.user.id,
				babyId: input.babyId,
				vaccineName: input.vaccineName,
				vaccinationDate: input.vaccinationDate,
				location: input.location ?? null,
				batchNo: input.batchNo ?? null,
				nextDate: input.nextDate ?? null,
				note: input.note ?? null,
				babyAgeDays: ageDays,
				babyAgeMonths: ageMonths,
			});
			return toVaccineDTO(record, baby.birthday);
		}),

	update: protectedProcedure
		.input(updateInput)
		.mutation(async ({ ctx, input }) => {
			const existing = await getVaccineRecordById(input.id, ctx.user.id);
			if (!existing) {
				throw new TRPCError({ code: "NOT_FOUND", message: "疫苗记录不存在" });
			}
			const baby = await assertBabyOwnership(existing.babyId, ctx.user.id);
			const { vaccinationDate } = input;
			if (vaccinationDate) {
				assertNotBeforeBirth(vaccinationDate, baby.birthday);
				assertNotFuture(vaccinationDate, input.today);
			}
			const finalVacDate = vaccinationDate ?? existing.vaccinationDate;
			const finalNextDate =
				input.nextDate !== undefined ? input.nextDate : existing.nextDate;
			if (finalNextDate) {
				assertNextNotBeforeVaccination(finalVacDate, finalNextDate);
			}
			const patch: Parameters<typeof updateVaccineRecordById>[2] = {};
			if (input.vaccineName !== undefined) {
				patch.vaccineName = input.vaccineName;
			}
			if (vaccinationDate !== undefined) {
				patch.vaccinationDate = vaccinationDate;
				const { ageDays, ageMonths } = calcAge(baby.birthday, vaccinationDate);
				patch.babyAgeDays = ageDays;
				patch.babyAgeMonths = ageMonths;
			}
			if (input.location !== undefined) {
				patch.location = input.location ?? null;
			}
			if (input.batchNo !== undefined) {
				patch.batchNo = input.batchNo ?? null;
			}
			if (input.nextDate !== undefined) {
				patch.nextDate = input.nextDate ?? null;
			}
			if (input.note !== undefined) {
				patch.note = input.note ?? null;
			}
			const record = await updateVaccineRecordById(
				input.id,
				ctx.user.id,
				patch,
			);
			if (!record) {
				throw new TRPCError({ code: "NOT_FOUND", message: "疫苗记录不存在" });
			}
			return toVaccineDTO(record, baby.birthday);
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.uuid() }))
		.mutation(async ({ ctx, input }) => {
			const deleted = await deleteVaccineRecordById(input.id, ctx.user.id);
			if (!deleted) {
				throw new TRPCError({ code: "NOT_FOUND", message: "疫苗记录不存在" });
			}
			return deleted;
		}),
});
