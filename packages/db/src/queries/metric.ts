import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "../index";
import { growthMetrics } from "../schema/growth-metric";

export type GrowthMetric = typeof growthMetrics.$inferSelect;
export type NewGrowthMetric = typeof growthMetrics.$inferInsert;

/** 某宝宝的全部指标记录（按测量日期升序，供曲线渲染）；带用户归属过滤。 */
export function listMetrics(babyId: string, userId: string) {
	return db
		.select()
		.from(growthMetrics)
		.where(
			and(eq(growthMetrics.babyId, babyId), eq(growthMetrics.userId, userId)),
		)
		.orderBy(asc(growthMetrics.measureDate));
}

/** 最近一条记录（测量日期倒序取首条）；带用户归属过滤。 */
export async function getLatestMetric(
	babyId: string,
	userId: string,
): Promise<GrowthMetric | null> {
	const rows = await db
		.select()
		.from(growthMetrics)
		.where(
			and(eq(growthMetrics.babyId, babyId), eq(growthMetrics.userId, userId)),
		)
		.orderBy(desc(growthMetrics.measureDate), desc(growthMetrics.createdAt))
		.limit(1);
	return rows[0] ?? null;
}

/** 单条记录，带归属过滤；不存在或不属于该用户返回 null。 */
export async function getMetricById(
	id: string,
	userId: string,
): Promise<GrowthMetric | null> {
	const rows = await db
		.select()
		.from(growthMetrics)
		.where(and(eq(growthMetrics.id, id), eq(growthMetrics.userId, userId)))
		.limit(1);
	return rows[0] ?? null;
}

/** 判断某宝宝在某测量日期是否已有记录（用于同日重复确认）。 */
/** 同一宝宝同一天的「最近一条」记录 id（供同日确认覆盖最近一条/保留）；无则 null。 */
export async function findMetricIdOnDate(
	babyId: string,
	userId: string,
	measureDate: Date,
): Promise<string | null> {
	const rows = await db
		.select({ id: growthMetrics.id })
		.from(growthMetrics)
		.where(
			and(
				eq(growthMetrics.babyId, babyId),
				eq(growthMetrics.userId, userId),
				eq(growthMetrics.measureDate, measureDate),
			),
		)
		// 同日可能有多条（用户选过「保留」），覆盖时确定性地取最近创建的一条。
		.orderBy(desc(growthMetrics.createdAt))
		.limit(1);
	return rows[0]?.id ?? null;
}

export async function insertMetric(
	data: NewGrowthMetric,
): Promise<GrowthMetric> {
	const [row] = await db.insert(growthMetrics).values(data).returning();
	if (!row) {
		throw new Error("insertMetric: 插入未返回记录");
	}
	return row;
}

/** 更新并返回；id 不属于该用户时返回 null（未更新任何行）。 */
export async function updateMetricById(
	id: string,
	userId: string,
	data: Partial<
		Omit<NewGrowthMetric, "id" | "userId" | "babyId" | "createdAt">
	>,
): Promise<GrowthMetric | null> {
	const rows = await db
		.update(growthMetrics)
		.set(data)
		.where(and(eq(growthMetrics.id, id), eq(growthMetrics.userId, userId)))
		.returning();
	return rows[0] ?? null;
}

/** 删除并返回被删 id；不属于该用户时返回 null。 */
export async function deleteMetricById(
	id: string,
	userId: string,
): Promise<{ id: string } | null> {
	const rows = await db
		.delete(growthMetrics)
		.where(and(eq(growthMetrics.id, id), eq(growthMetrics.userId, userId)))
		.returning({ id: growthMetrics.id });
	return rows[0] ?? null;
}

/** 某宝宝最近若干条成长指标（measureDate desc），供首页最近值与环比。 */
export function getRecentMetrics(
	babyId: string,
	userId: string,
	limit: number,
) {
	return db
		.select()
		.from(growthMetrics)
		.where(
			and(eq(growthMetrics.babyId, babyId), eq(growthMetrics.userId, userId)),
		)
		.orderBy(desc(growthMetrics.measureDate), desc(growthMetrics.createdAt))
		.limit(limit);
}
