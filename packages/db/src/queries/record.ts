import { and, desc, eq } from "drizzle-orm";

import { db } from "../index";
import { growthRecords } from "../schema/growth-record";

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
