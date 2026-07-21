import { and, asc, desc, eq, gte } from "drizzle-orm";

import { db } from "../index";
import { vaccineRecords } from "../schema/vaccine";

export type VaccineRecord = typeof vaccineRecords.$inferSelect;
export type NewVaccineRecord = typeof vaccineRecords.$inferInsert;

/** 某宝宝的已接种记录（带归属过滤），按接种日期倒序。 */
export function listVaccineRecords(userId: string, babyId: string) {
	return db
		.select()
		.from(vaccineRecords)
		.where(
			and(eq(vaccineRecords.userId, userId), eq(vaccineRecords.babyId, babyId)),
		)
		.orderBy(desc(vaccineRecords.vaccinationDate));
}

/**
 * 待接种：nextDate ≥ today 的记录（带归属过滤），按 nextDate 升序。
 * today 为 UTC 午夜日历日，用日期（非 datetime）比较避免时区抖动。
 */
export function listUpcomingVaccineRecords(
	userId: string,
	babyId: string,
	today: Date,
) {
	return db
		.select()
		.from(vaccineRecords)
		.where(
			and(
				eq(vaccineRecords.userId, userId),
				eq(vaccineRecords.babyId, babyId),
				gte(vaccineRecords.nextDate, today),
			),
		)
		.orderBy(asc(vaccineRecords.nextDate));
}

/** 单条记录，带归属过滤；不存在或不属于该用户返回 null。 */
export async function getVaccineRecordById(
	id: string,
	userId: string,
): Promise<VaccineRecord | null> {
	const rows = await db
		.select()
		.from(vaccineRecords)
		.where(and(eq(vaccineRecords.id, id), eq(vaccineRecords.userId, userId)))
		.limit(1);
	return rows[0] ?? null;
}

export async function insertVaccineRecord(
	data: NewVaccineRecord,
): Promise<VaccineRecord> {
	const [row] = await db.insert(vaccineRecords).values(data).returning();
	if (!row) {
		throw new Error("insertVaccineRecord: 插入未返回记录");
	}
	return row;
}

/** 更新并返回；id 不属于该用户时返回 null（未更新任何行）。 */
export async function updateVaccineRecordById(
	id: string,
	userId: string,
	data: Partial<
		Omit<NewVaccineRecord, "id" | "userId" | "babyId" | "createdAt">
	>,
): Promise<VaccineRecord | null> {
	const rows = await db
		.update(vaccineRecords)
		.set(data)
		.where(and(eq(vaccineRecords.id, id), eq(vaccineRecords.userId, userId)))
		.returning();
	return rows[0] ?? null;
}

/** 删除并返回被删 id；不属于该用户时返回 null。 */
export async function deleteVaccineRecordById(
	id: string,
	userId: string,
): Promise<{ id: string } | null> {
	const rows = await db
		.delete(vaccineRecords)
		.where(and(eq(vaccineRecords.id, id), eq(vaccineRecords.userId, userId)))
		.returning({ id: vaccineRecords.id });
	return rows[0] ?? null;
}
