import { and, eq, inArray, isNull, lt, or } from "drizzle-orm";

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

/** 记录关联的已确认媒体（供成长记录详情展示）。 */
export function listMediaByRecordId(
	recordId: string,
	userId: string,
): Promise<Media[]> {
	return db
		.select()
		.from(media)
		.where(
			and(
				eq(media.recordId, recordId),
				eq(media.userId, userId),
				eq(media.status, "confirmed"),
			),
		);
}

/**
 * 同步记录的媒体关联：把 mediaIds 关联到 recordId，解绑该记录上不在列表里的媒体。
 * 仅操作当前用户、confirmed 的媒体，防越权关联他人对象。
 */
export async function syncRecordMedia(
	recordId: string,
	userId: string,
	mediaIds: string[],
): Promise<void> {
	const current = await db
		.select({ id: media.id })
		.from(media)
		.where(and(eq(media.recordId, recordId), eq(media.userId, userId)));
	const toDetach = current
		.map((m) => m.id)
		.filter((id) => !mediaIds.includes(id));
	if (toDetach.length > 0) {
		await db
			.update(media)
			.set({ recordId: null })
			.where(and(inArray(media.id, toDetach), eq(media.userId, userId)));
	}
	if (mediaIds.length > 0) {
		await db
			.update(media)
			.set({ recordId })
			.where(
				and(
					inArray(media.id, mediaIds),
					eq(media.userId, userId),
					eq(media.status, "confirmed"),
					// 只挂未关联或本就属于该记录的媒体，防止把媒体从别的记录「偷」过来
					or(isNull(media.recordId), eq(media.recordId, recordId)),
				),
			);
	}
}

/** 批量取多个记录的已确认媒体（按创建时间升序，供时间轴取封面/计数）。 */
export function listMediaByRecordIds(
	recordIds: string[],
	userId: string,
): Promise<Media[]> {
	if (recordIds.length === 0) return Promise.resolve([]);
	return db
		.select()
		.from(media)
		.where(
			and(
				inArray(media.recordId, recordIds),
				eq(media.userId, userId),
				eq(media.status, "confirmed"),
			),
		)
		.orderBy(media.createdAt);
}
