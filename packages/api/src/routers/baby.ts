import {
	type Baby,
	countBabies,
	deleteBabyById,
	getBabyById,
	insertBaby,
	listBabies,
	updateBabyById,
} from "@tiny-steps/db/queries/baby";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import { formatAge } from "../lib/age";

const genderSchema = z.enum(["male", "female", "other"]);

/** 严格 `YYYY-MM-DD` → UTC Date；不接受 coerce，避免 null 被转成 1970-01-01 绕过必填。 */
const birthdaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, "请选择有效的出生日期")
	.transform((s, ctx) => {
		const dt = new Date(`${s}T00:00:00Z`);
		if (Number.isNaN(dt.getTime()) || s !== dt.toISOString().slice(0, 10)) {
			ctx.addIssue({ code: "custom", message: "出生日期无效" });
			return z.NEVER;
		}
		return dt;
	});

const timeSchema = z
	.string()
	.regex(/^([01]\d|2[0-3]):[0-5]\d$/, "时间格式应为 HH:MM");

/**
 * 客户端本地「今天」（YYYY-MM-DD）。与 birthday 同为 UTC 午夜日历日，用于：
 * 1) 月龄按用户本地日历计算（避免 UTC+ 用户当天出生显示「尚未出生」）；
 * 2) 生日「不得晚于今天」的校验按用户本地日历判定（避免 UTC 时区误判）。
 */
const todaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((s) => {
		const dt = new Date(`${s}T00:00:00Z`);
		return !Number.isNaN(dt.getTime()) && s === dt.toISOString().slice(0, 10);
	}, "无效日期");

// 注意：avatarStorageKey 不在客户端可写字段内——头像 key 由 feature 3 的上传流程在服务端
// 按当前用户归属生成，避免用户把他人对象 key 写入自己档案造成越权读取（IDOR）。
const babyFields = z.object({
	name: z.string().trim().min(1, "请输入昵称").max(20, "昵称最多 20 个字符"),
	gender: genderSchema,
	birthday: birthdaySchema,
	birthTime: timeSchema.nullish(),
	birthHeight: z
		.number()
		.min(10, "身高需在 10-150cm")
		.max(150, "身高需在 10-150cm")
		.nullish(),
	birthWeight: z
		.number()
		.min(0.5, "体重需在 0.5-20kg")
		.max(20, "体重需在 0.5-20kg")
		.nullish(),
});

const createInput = babyFields.extend({ today: todaySchema.optional() });

const updateInput = babyFields
	.partial()
	.extend({ id: z.uuid(), today: todaySchema.optional() })
	.refine(
		(o) =>
			Object.entries(o).some(
				([k, v]) => k !== "id" && k !== "today" && v !== undefined,
			),
		{ message: "没有需要更新的字段" },
	);

function toUTCDay(d: Date): number {
	return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * 「不得晚于今天」的上界（UTC 日历日）。客户端 today 只能收紧、不能放宽：
 * 取 min(客户端 today, 服务端今天+1 日历日)。+1 天覆盖最东时区的合法「今天」，
 * 同时防止伪造未来 today（如 2099）绕过校验。
 */
function maxAllowedDay(clientToday?: string): number {
	const serverMax = toUTCDay(new Date(Date.now() + 24 * 60 * 60 * 1000));
	if (!clientToday) return serverMax;
	return Math.min(toUTCDay(new Date(`${clientToday}T00:00:00Z`)), serverMax);
}

function assertBirthdayNotFuture(birthday: Date, today?: string) {
	if (toUTCDay(birthday) > maxAllowedDay(today)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "出生日期不能晚于今天",
		});
	}
}

function resolveAt(today?: string): Date {
	return today ? new Date(`${today}T00:00:00Z`) : new Date();
}

/** DB 行 → 前端 DTO：附派生月龄（按 at 计算）、numeric 字段转 number。头像 URL 待 feature 3 于 T-005 补签。 */
function toBabyDTO(baby: Baby, at: Date = new Date()) {
	return {
		...baby,
		birthHeight: baby.birthHeight === null ? null : Number(baby.birthHeight),
		birthWeight: baby.birthWeight === null ? null : Number(baby.birthWeight),
		age: formatAge(baby.birthday, at),
	};
}

export const babyRouter = router({
	list: protectedProcedure
		.input(z.object({ today: todaySchema.optional() }).optional())
		.query(async ({ ctx, input }) => {
			const at = resolveAt(input?.today);
			const rows = await listBabies(ctx.user.id);
			return rows.map((b) => toBabyDTO(b, at));
		}),

	get: protectedProcedure
		.input(z.object({ id: z.uuid(), today: todaySchema.optional() }))
		.query(async ({ ctx, input }) => {
			const baby = await getBabyById(input.id, ctx.user.id);
			if (!baby) {
				throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
			}
			return toBabyDTO(baby, resolveAt(input.today));
		}),

	create: protectedProcedure
		.input(createInput)
		.mutation(async ({ ctx, input }) => {
			assertBirthdayNotFuture(input.birthday, input.today);
			const baby = await insertBaby({
				userId: ctx.user.id,
				name: input.name,
				gender: input.gender,
				birthday: input.birthday,
				birthTime: input.birthTime ?? null,
				birthHeight:
					input.birthHeight == null ? null : String(input.birthHeight),
				birthWeight:
					input.birthWeight == null ? null : String(input.birthWeight),
			});
			return toBabyDTO(baby, resolveAt(input.today));
		}),

	update: protectedProcedure
		.input(updateInput)
		.mutation(async ({ ctx, input }) => {
			const { id, today, birthHeight, birthWeight, birthTime, ...rest } = input;
			if (rest.birthday) {
				assertBirthdayNotFuture(rest.birthday, today);
			}
			const baby = await updateBabyById(id, ctx.user.id, {
				...rest,
				...(birthTime !== undefined ? { birthTime: birthTime ?? null } : {}),
				...(birthHeight !== undefined
					? { birthHeight: birthHeight == null ? null : String(birthHeight) }
					: {}),
				...(birthWeight !== undefined
					? { birthWeight: birthWeight == null ? null : String(birthWeight) }
					: {}),
			});
			if (!baby) {
				throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
			}
			return toBabyDTO(baby, resolveAt(today));
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.uuid() }))
		.mutation(async ({ ctx, input }) => {
			const deleted = await deleteBabyById(input.id, ctx.user.id);
			if (!deleted) {
				throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
			}
			return deleted;
		}),

	count: protectedProcedure.query(({ ctx }) => countBabies(ctx.user.id)),
});
