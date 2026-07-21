import { and, desc, eq, exists, isNotNull, lt, or } from "drizzle-orm";

import { db } from "../index";
import { growthRecords } from "../schema/growth-record";
import { media } from "../schema/media";

export type TimelineFilter =
	| "all"
	| "milestone"
	| "photo"
	| "video"
	| "journal";
// recordDate 为 date-only（schema date mode），无时间精度可丢；同一天多条用 id desc 兜底，游标含 id 保证不重不漏。
export type TimelineCursor = { recordDate: Date; id: string };

export type GrowthRecord = typeof growthRecords.$inferSelect;
export type NewGrowthRecord = typeof growthRecords.$inferInsert;

export async function insertRecord(
	data: NewGrowthRecord,
): Promise<GrowthRecord> {
	const [row] = await db.insert(growthRecords).values(data).returning();
	if (!row) {
		throw new Error("insertRecord: 插入未返回记录");
	}
	return row;
}

export async function getRecordById(
	id: string,
	userId: string,
): Promise<GrowthRecord | null> {
	const rows = await db
		.select()
		.from(growthRecords)
		.where(and(eq(growthRecords.id, id), eq(growthRecords.userId, userId)))
		.limit(1);
	return rows[0] ?? null;
}

/** 某宝宝的成长记录，按记录日期倒序（供时间轴 feature 5 复用）。 */
export function listRecordsByBaby(babyId: string, userId: string) {
	return db
		.select()
		.from(growthRecords)
		.where(
			and(eq(growthRecords.babyId, babyId), eq(growthRecords.userId, userId)),
		)
		.orderBy(desc(growthRecords.recordDate));
}

export async function updateRecordById(
	id: string,
	userId: string,
	data: Partial<
		Omit<NewGrowthRecord, "id" | "userId" | "babyId" | "createdAt">
	>,
): Promise<GrowthRecord | null> {
	const rows = await db
		.update(growthRecords)
		.set(data)
		.where(and(eq(growthRecords.id, id), eq(growthRecords.userId, userId)))
		.returning();
	return rows[0] ?? null;
}

export async function deleteRecordById(
	id: string,
	userId: string,
): Promise<{ id: string } | null> {
	const rows = await db
		.delete(growthRecords)
		.where(and(eq(growthRecords.id, id), eq(growthRecords.userId, userId)))
		.returning({ id: growthRecords.id });
	return rows[0] ?? null;
}

/**
 * 时间轴查询：倒序 (recordDate desc, id desc) + 游标分页 + 类型筛选。
 * 多取 1 条用于判断是否有下一页。
 */
export function listTimelineRecords(
	babyId: string,
	userId: string,
	filter: TimelineFilter,
	limit: number,
	cursor?: TimelineCursor,
): Promise<GrowthRecord[]> {
	const conds = [
		eq(growthRecords.babyId, babyId),
		eq(growthRecords.userId, userId),
	];

	if (filter === "milestone") {
		conds.push(eq(growthRecords.isMilestone, true));
	} else if (filter === "journal") {
		// 写入层已把空白 content 规范化为 null，故 isNotNull 即「有日记」
		conds.push(isNotNull(growthRecords.content));
	} else if (filter === "photo" || filter === "video") {
		const type = filter === "photo" ? "image" : "video";
		conds.push(
			exists(
				db
					.select({ one: media.id })
					.from(media)
					.where(
						and(
							eq(media.recordId, growthRecords.id),
							eq(media.userId, userId),
							eq(media.type, type),
							eq(media.status, "confirmed"),
						),
					),
			),
		);
	}

	if (cursor) {
		const c = or(
			lt(growthRecords.recordDate, cursor.recordDate),
			and(
				eq(growthRecords.recordDate, cursor.recordDate),
				lt(growthRecords.id, cursor.id),
			),
		);
		if (c) conds.push(c);
	}

	return db
		.select()
		.from(growthRecords)
		.where(and(...conds))
		.orderBy(desc(growthRecords.recordDate), desc(growthRecords.id))
		.limit(limit + 1);
}

/** 某宝宝最近一条成长记录（供首页最近动态）。 */
export async function getLatestRecord(
	babyId: string,
	userId: string,
): Promise<GrowthRecord | null> {
	const rows = await db
		.select()
		.from(growthRecords)
		.where(
			and(eq(growthRecords.babyId, babyId), eq(growthRecords.userId, userId)),
		)
		.orderBy(desc(growthRecords.recordDate), desc(growthRecords.id))
		.limit(1);
	return rows[0] ?? null;
}
