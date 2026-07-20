import { and, eq, inArray, lt } from "drizzle-orm";

import { db } from "../index";
import { media } from "../schema/media";

export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;

export async function insertMedia(data: NewMedia): Promise<Media> {
	const [row] = await db.insert(media).values(data).returning();
	if (!row) {
		throw new Error("insertMedia: 插入未返回记录");
	}
	return row;
}

/** 单条媒体，带归属过滤。 */
export async function getMediaById(
	id: string,
	userId: string,
): Promise<Media | null> {
	const rows = await db
		.select()
		.from(media)
		.where(and(eq(media.id, id), eq(media.userId, userId)))
		.limit(1);
	return rows[0] ?? null;
}

/** 批量媒体，仅返回属于该用户的。 */
export async function getManyMediaByIds(
	ids: string[],
	userId: string,
): Promise<Media[]> {
	if (ids.length === 0) return [];
	return db
		.select()
		.from(media)
		.where(and(inArray(media.id, ids), eq(media.userId, userId)));
}

export async function updateMediaById(
	id: string,
	userId: string,
	data: Partial<Omit<NewMedia, "id" | "userId" | "createdAt">>,
): Promise<Media | null> {
	const rows = await db
		.update(media)
		.set(data)
		.where(and(eq(media.id, id), eq(media.userId, userId)))
		.returning();
	return rows[0] ?? null;
}

export async function deleteMediaById(
	id: string,
	userId: string,
): Promise<void> {
	await db.delete(media).where(and(eq(media.id, id), eq(media.userId, userId)));
}

/** 超过 before 仍为 pending（未确认）的媒体——供定时清理任务删除桶内对象与记录。 */
export function listStalePendingMedia(before: Date): Promise<Media[]> {
	return db
		.select()
		.from(media)
		.where(and(eq(media.status, "pending"), lt(media.createdAt, before)));
}

export async function deleteMediaByIds(ids: string[]): Promise<void> {
	if (ids.length === 0) return;
	await db.delete(media).where(inArray(media.id, ids));
}
