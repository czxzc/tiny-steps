import { getBabyById } from "@tiny-steps/db/queries/baby";
import {
	deleteMetricById,
	findMetricIdOnDate,
	type GrowthMetric,
	getLatestMetric,
	getMetricById,
	insertMetric,
	listMetrics,
	updateMetricById,
} from "@tiny-steps/db/queries/metric";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import { calcAge, formatAge } from "../lib/age";

const rangeSchema = z.enum(["0-6", "6-12", "12-24", "all"]);

/** 各 range 对应的月龄区间 `[min, max)`（单位：月），`all` 不限。 */
const RANGE_BOUNDS: Record<
	z.infer<typeof rangeSchema>,
	{ min: number; max: number } | null
> = {
	"0-6": { min: 0, max: 6 },
	"6-12": { min: 6, max: 12 },
	"12-24": { min: 12, max: 24 },
	all: null,
};

/** 严格 `YYYY-MM-DD` → UTC Date；不接受 coerce，避免 null 被转成 1970-01-01 绕过必填。 */
const measureDateSchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, "请选择有效的测量日期")
	.transform((s, ctx) => {
		const dt = new Date(`${s}T00:00:00Z`);
		if (Number.isNaN(dt.getTime()) || s !== dt.toISOString().slice(0, 10)) {
			ctx.addIssue({ code: "custom", message: "测量日期无效" });
			return z.NEVER;
		}
		return dt;
	});

/** 客户端本地「今天」（YYYY-MM-DD），用于按用户本地日历算月龄，避免服务端 UTC 时区误差。 */
const todaySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((s) => {
		const dt = new Date(`${s}T00:00:00Z`);
		return !Number.isNaN(dt.getTime()) && s === dt.toISOString().slice(0, 10);
	}, "无效日期");

const heightSchema = z
	.number()
	.min(20, "身高需在 20-150cm")
	.max(150, "身高需在 20-150cm");

const weightSchema = z
	.number()
	.min(0.5, "体重需在 0.5-50kg")
	.max(50, "体重需在 0.5-50kg");

const createInput = z
	.object({
		babyId: z.uuid(),
		measureDate: measureDateSchema,
		height: heightSchema.nullish(),
		weight: weightSchema.nullish(),
		note: z.string().trim().max(200, "备注最多 200 字").nullish(),
		force: z.boolean().optional(),
		today: todaySchema.optional(),
	})
	.refine((o) => o.height != null || o.weight != null, {
		message: "身高、体重至少填写一项",
	});

const updateInput = z
	.object({
		id: z.uuid(),
		measureDate: measureDateSchema.optional(),
		height: heightSchema.nullish(),
		weight: weightSchema.nullish(),
		note: z.string().trim().max(200, "备注最多 200 字").nullish(),
		today: todaySchema.optional(),
	})
	.refine(
		(o) =>
			o.measureDate !== undefined ||
			o.height !== undefined ||
			o.weight !== undefined ||
			o.note !== undefined,
		{ message: "没有需要更新的字段" },
	);

/** DB 行 → 前端 DTO：numeric 转 number，附派生月龄（按测量日期实时计算）。 */
function toMetricDTO(metric: GrowthMetric, birthday: Date) {
	const age = calcAge(birthday, metric.measureDate);
	return {
		...metric,
		height: metric.height === null ? null : Number(metric.height),
		weight: metric.weight === null ? null : Number(metric.weight),
		age: formatAge(birthday, metric.measureDate),
		ageMonths: age.ageMonths,
		ageDays: age.ageDays,
	};
}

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

/** 测量日期不得晚于「今天」（上界见 maxAllowedDay，不盲信客户端 today）。 */
function assertMeasureNotFuture(measureDate: Date, today?: string) {
	if (toUTCDay(measureDate) > maxAllowedDay(today)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "测量日期不能晚于今天",
		});
	}
}

/** 校验 babyId 归属，返回宝宝；不属于当前用户则抛 NOT_FOUND。 */
async function requireBaby(babyId: string, userId: string) {
	const baby = await getBabyById(babyId, userId);
	if (!baby) {
		throw new TRPCError({ code: "NOT_FOUND", message: "宝宝档案不存在" });
	}
	return baby;
}

function assertMeasureNotBeforeBirth(measureDate: Date, birthday: Date) {
	const m = Date.UTC(
		measureDate.getUTCFullYear(),
		measureDate.getUTCMonth(),
		measureDate.getUTCDate(),
	);
	const b = Date.UTC(
		birthday.getUTCFullYear(),
		birthday.getUTCMonth(),
		birthday.getUTCDate(),
	);
	if (m < b) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "测量日期不能早于出生日期",
		});
	}
}

export const metricRouter = router({
	list: protectedProcedure
		.input(
			z.object({
				babyId: z.uuid(),
				range: rangeSchema.default("all"),
				today: todaySchema.optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const baby = await requireBaby(input.babyId, ctx.user.id);
			const rows = await listMetrics(input.babyId, ctx.user.id);
			const bounds = RANGE_BOUNDS[input.range];
			// compute-on-read：按当前 baby.birthday 与每条 measureDate 实时算月龄区间过滤，
			// 不依赖冗余的 babyAgeMonths 缓存列（改生日后缓存会陈旧）。
			const filtered = bounds
				? rows.filter((r) => {
						const m = calcAge(baby.birthday, r.measureDate).ageMonths;
						return m >= bounds.min && m < bounds.max;
					})
				: rows;
			return filtered.map((r) => toMetricDTO(r, baby.birthday));
		}),

	latest: protectedProcedure
		.input(z.object({ babyId: z.uuid(), today: todaySchema.optional() }))
		.query(async ({ ctx, input }) => {
			const baby = await requireBaby(input.babyId, ctx.user.id);
			const row = await getLatestMetric(input.babyId, ctx.user.id);
			return row ? toMetricDTO(row, baby.birthday) : null;
		}),

	create: protectedProcedure
		.input(createInput)
		.mutation(async ({ ctx, input }) => {
			const baby = await requireBaby(input.babyId, ctx.user.id);
			assertMeasureNotBeforeBirth(input.measureDate, baby.birthday);
			assertMeasureNotFuture(input.measureDate, input.today);

			// 同日已有记录且未确认 → 返回需确认（带已有记录 id 供前端选择覆盖/保留），不创建。
			if (!input.force) {
				const existingId = await findMetricIdOnDate(
					input.babyId,
					ctx.user.id,
					input.measureDate,
				);
				if (existingId) {
					return { needsConfirm: true as const, existingId };
				}
			}

			const age = calcAge(baby.birthday, input.measureDate);
			const row = await insertMetric({
				userId: ctx.user.id,
				babyId: input.babyId,
				measureDate: input.measureDate,
				height: input.height == null ? null : String(input.height),
				weight: input.weight == null ? null : String(input.weight),
				note: input.note ?? null,
				babyAgeDays: age.ageDays,
				babyAgeMonths: age.ageMonths,
			});
			return {
				needsConfirm: false as const,
				metric: toMetricDTO(row, baby.birthday),
			};
		}),

	update: protectedProcedure
		.input(updateInput)
		.mutation(async ({ ctx, input }) => {
			const existing = await getMetricById(input.id, ctx.user.id);
			if (!existing) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			const baby = await requireBaby(existing.babyId, ctx.user.id);

			const nextHeight =
				input.height !== undefined
					? input.height
					: existing.height === null
						? null
						: Number(existing.height);
			const nextWeight =
				input.weight !== undefined
					? input.weight
					: existing.weight === null
						? null
						: Number(existing.weight);
			if (nextHeight == null && nextWeight == null) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "身高、体重至少填写一项",
				});
			}

			const measureDate = input.measureDate ?? existing.measureDate;
			if (input.measureDate) {
				assertMeasureNotBeforeBirth(input.measureDate, baby.birthday);
				assertMeasureNotFuture(input.measureDate, input.today);
			}
			const age = calcAge(baby.birthday, measureDate);

			const row = await updateMetricById(input.id, ctx.user.id, {
				...(input.measureDate !== undefined
					? { measureDate: input.measureDate }
					: {}),
				...(input.height !== undefined
					? { height: input.height == null ? null : String(input.height) }
					: {}),
				...(input.weight !== undefined
					? { weight: input.weight == null ? null : String(input.weight) }
					: {}),
				...(input.note !== undefined ? { note: input.note ?? null } : {}),
				babyAgeDays: age.ageDays,
				babyAgeMonths: age.ageMonths,
			});
			if (!row) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			return toMetricDTO(row, baby.birthday);
		}),

	delete: protectedProcedure
		.input(z.object({ id: z.uuid() }))
		.mutation(async ({ ctx, input }) => {
			const deleted = await deleteMetricById(input.id, ctx.user.id);
			if (!deleted) {
				throw new TRPCError({ code: "NOT_FOUND", message: "记录不存在" });
			}
			return deleted;
		}),
});
