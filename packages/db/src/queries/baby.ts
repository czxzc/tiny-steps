import { and, count, desc, eq } from "drizzle-orm";

import { db } from "../index";
import { babies } from "../schema/baby";

export type Baby = typeof babies.$inferSelect;
export type NewBaby = typeof babies.$inferInsert;

/** 当前用户的所有宝宝（按创建时间倒序）。 */
export function listBabies(userId: string) {
	return db
		.select()
		.from(babies)
		.where(eq(babies.userId, userId))
		.orderBy(desc(babies.createdAt));
}

/** 单个宝宝，带归属过滤；不存在或不属于该用户返回 null。 */
export async function getBabyById(
	id: string,
	userId: string,
): Promise<Baby | null> {
	const rows = await db
		.select()
		.from(babies)
		.where(and(eq(babies.id, id), eq(babies.userId, userId)))
		.limit(1);
	return rows[0] ?? null;
}

export async function insertBaby(data: NewBaby): Promise<Baby> {
	const [row] = await db.insert(babies).values(data).returning();
	if (!row) {
		throw new Error("insertBaby: 插入未返回记录");
	}
	return row;
}

/** 更新并返回；id 不属于该用户时返回 null（未更新任何行）。 */
export async function updateBabyById(
	id: string,
	userId: string,
	data: Partial<Omit<NewBaby, "id" | "userId" | "createdAt">>,
): Promise<Baby | null> {
	const rows = await db
		.update(babies)
		.set(data)
		.where(and(eq(babies.id, id), eq(babies.userId, userId)))
		.returning();
	return rows[0] ?? null;
}

/** 删除并返回被删 id；不属于该用户时返回 null。级联删除其名下记录由外键 onDelete 处理。 */
export async function deleteBabyById(
	id: string,
	userId: string,
): Promise<{ id: string } | null> {
	const rows = await db
		.delete(babies)
		.where(and(eq(babies.id, id), eq(babies.userId, userId)))
		.returning({ id: babies.id });
	return rows[0] ?? null;
}

/** 统计当前用户宝宝数量（用于「首个宝宝」判定等）。 */
export async function countBabies(userId: string): Promise<number> {
	const rows = await db
		.select({ n: count() })
		.from(babies)
		.where(eq(babies.userId, userId));
	return rows[0]?.n ?? 0;
}
