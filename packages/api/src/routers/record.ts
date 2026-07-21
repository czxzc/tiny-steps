import { getBabyById } from "@tiny-steps/db/queries/baby";
import {
	getManyMediaByIds,
	listMediaByRecordId,
	syncRecordMedia,
} from "@tiny-steps/db/queries/media";
import {
	deleteRecordById,
	type GrowthRecord,
	getRecordById,
	insertRecord,
	updateRecordById,
} from "@tiny-steps/db/queries/record";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import { calcAge, formatAge } from "../lib/age";
import { getAccessUrl } from "../lib/storage";

const MAX_CONTENT = 2000;

/** 严格 `YYYY-MM-DD` → UTC Date；不接受 coerce。 */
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

const todaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((s) => {
		const dt = new Date(`${s}T00:00:00Z`);
		return !Number.isNaN(dt.getTime()) && s === dt.toISOString().slice(0, 10);
	}, "无效日期");

const baseFields = {
	content: z.string().max(MAX_CONTENT, `日记最多 ${MAX_CONTENT} 字`).nullish(),
	tags: z.array(z.string().trim().min(1).max(20)).max(15).default([]),
	isMilestone: z.boolean().default(false),
	milestoneName: z.string().trim().min(1).max(30).nullish(),
	mediaIds: z.array(z.uuid()).max(20).default([]),
	today: todaySchema.optional(),
};

const createInput = z
	.object({ babyId: z.uuid(), recordDate: dateSchema, ...baseFields })
	.refine((o) => (o.content?.trim().length ?? 0) > 0 || o.mediaIds.length > 0, {
		message: "请至少填写日记或添加媒体",
	})
	.refine((o) => !o.isMilestone || (o.milestoneName?.trim().length ?? 0) > 0, {
		message: "重要时刻需填写事件名称",
	});

const updateInput = z
	.object({ id: z.uuid(), recordDate: dateSchema, ...baseFields })
	.refine((o) => (o.content?.trim().length ?? 0) > 0 || o.mediaIds.length > 0, {
		message: "请至少填写日记或添加媒体",
	})
	.refine((o) => !o.isMilestone || (o.milestoneName?.trim().length ?? 0) > 0, {
		message: "重要时刻需填写事件名称",
	});

function toUTCDay(d: Date): number {
	return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function maxAllowedDay(clientToday?: string): number {
	const serverMax = toUTCDay(new Date(Date.now() + 24 * 60 * 60 * 1000));
	if (!clientToday) return serverMax;
	return Math.min(toUTCDay(new Date(`${clientToday}T00:00:00Z`)), serverMax);
}

/** 记录日期须 ≥ 出生、≤ 今天。 */
function assertRecordDate(recordDate: Date, birthday: Date, today?: string) {
	if (toUTCDay(recordDate) < toUTCDay(birthday)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "记录日期不能早于宝宝出生日期",
		});
	}
	if (toUTCDay(recordDate) > maxAllowedDay(today)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "记录日期不能晚于今天",
		});
	}
}

async function requireBaby(babyId: string, userId: string) {
	const baby = await getBabyById(babyId, userId);
	if (!baby) {
		throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
	}
	return baby;
}

/**
 * 去重并校验待关联媒体：必须全部存在、归属当前用户、已确认，且未被别的记录占用
 * （recordId 为空或就是本记录）。防止用无效 id 绕过「至少有媒体」或把媒体从他处偷来。
 */
async function loadAttachableMedia(
	mediaIds: string[],
	userId: string,
	recordId?: string,
): Promise<string[]> {
	const dedup = [...new Set(mediaIds)];
	if (dedup.length === 0) return [];
	const rows = await getManyMediaByIds(dedup, userId);
	const confirmed = rows.filter((m) => m.status === "confirmed");
	if (confirmed.length !== dedup.length) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "存在无效或未确认的媒体",
		});
	}
	if (confirmed.some((m) => m.recordId !== null && m.recordId !== recordId)) {
		throw new TRPCError({ code: "BAD_REQUEST", message: "媒体已关联其它记录" });
	}
	return dedup;
}

/** 记录 DTO：附派生月龄 + 关联媒体的预签名访问 URL。 */
async function toRecordDTO(record: GrowthRecord, birthday: Date) {
	const rows = await listMediaByRecordId(record.id, record.userId);
	const media = await Promise.all(
		rows.map(async (m) => ({
			id: m.id,
			type: m.type,
			url: await getAccessUrl(m.storageKey),
			thumbnailUrl: m.thumbnailKey ? await getAccessUrl(m.thumbnailKey) : null,
		})),
	);
	return { ...record, age: formatAge(birthday, record.recordDate), media };
}

export const recordRouter = router({
	get: protectedProcedure
		.input(z.object({ id: z.uuid() }))
		.query(async ({ ctx, input }) => {
			const record = await getRecordById(input.id, ctx.user.id);
			if (!record) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			const baby = await requireBaby(record.babyId, ctx.user.id);
			return toRecordDTO(record, baby.birthday);
		}),

	create: protectedProcedure
		.input(createInput)
		.mutation(async ({ ctx, input }) => {
			const baby = await requireBaby(input.babyId, ctx.user.id);
			assertRecordDate(input.recordDate, baby.birthday, input.today);
			const validMediaIds = await loadAttachableMedia(
				input.mediaIds,
				ctx.user.id,
			);
			if (!input.content?.trim() && validMediaIds.length === 0) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "请至少填写日记或添加媒体",
				});
			}
			const age = calcAge(baby.birthday, input.recordDate);
			const record = await insertRecord({
				userId: ctx.user.id,
				babyId: input.babyId,
				recordDate: input.recordDate,
				content: input.content?.trim() ? input.content.trim() : null,
				tags: input.tags,
				isMilestone: input.isMilestone,
				milestoneName: input.isMilestone ? (input.milestoneName ?? null) : null,
				babyAgeDays: age.ageDays,
				babyAgeMonths: age.ageMonths,
			});
			await syncRecordMedia(record.id, ctx.user.id, validMediaIds);
			return toRecordDTO(record, baby.birthday);
		}),

	update: protectedProcedure
		.input(updateInput)
		.mutation(async ({ ctx, input }) => {
			const existing = await getRecordById(input.id, ctx.user.id);
			if (!existing) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			const baby = await requireBaby(existing.babyId, ctx.user.id);
			assertRecordDate(input.recordDate, baby.birthday, input.today);
			const validMediaIds = await loadAttachableMedia(
				input.mediaIds,
				ctx.user.id,
				input.id,
			);
			if (!input.content?.trim() && validMediaIds.length === 0) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "请至少填写日记或添加媒体",
				});
			}
			const age = calcAge(baby.birthday, input.recordDate);
			const record = await updateRecordById(input.id, ctx.user.id, {
				recordDate: input.recordDate,
				content: input.content?.trim() ? input.content.trim() : null,
				tags: input.tags,
				isMilestone: input.isMilestone,
				milestoneName: input.isMilestone ? (input.milestoneName ?? null) : null,
				babyAgeDays: age.ageDays,
				babyAgeMonths: age.ageMonths,
			});
			if (!record) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			await syncRecordMedia(record.id, ctx.user.id, validMediaIds);
			return toRecordDTO(record, baby.birthday);
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.uuid() }))
		.mutation(async ({ ctx, input }) => {
			// 先确认记录存在且归属当前用户，再解绑媒体、删除记录。
			const existing = await getRecordById(input.id, ctx.user.id);
			if (!existing) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			await syncRecordMedia(input.id, ctx.user.id, []);
			await deleteRecordById(input.id, ctx.user.id);
			return { id: input.id };
		}),
});
