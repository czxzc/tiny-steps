import { randomUUID } from "node:crypto";

import {
	deleteMediaById,
	getManyMediaByIds,
	getMediaById,
	insertMedia,
	updateMediaById,
} from "@tiny-steps/db/queries/media";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";
import {
	deleteObject,
	getAccessUrl,
	getUploadUrl,
	headObjectSize,
} from "../lib/storage";

const SIZE_LIMIT: Record<"image" | "video", number> = {
	image: 10 * 1024 * 1024, // 10MB
	video: 100 * 1024 * 1024, // 100MB
};

const THUMBNAIL_SIZE_LIMIT = 2 * 1024 * 1024; // 2MB

const ALLOWED_CONTENT_TYPES: Record<
	"image" | "video",
	Record<string, string>
> = {
	image: {
		"image/jpeg": "jpg",
		"image/png": "png",
		"image/webp": "webp",
		"image/gif": "gif",
		"image/heic": "heic",
		"image/heif": "heif",
	},
	video: {
		"video/mp4": "mp4",
		"video/quicktime": "mov",
		"video/webm": "webm",
	},
};

const createUploadInput = z.object({
	type: z.enum(["image", "video"]),
	contentType: z.string().min(1),
	fileName: z.string().min(1).max(255),
	fileSize: z.number().int().positive(),
});

function buildKeys(userId: string, ext: string) {
	const year = new Date().getUTCFullYear();
	const uuid = randomUUID();
	return {
		storageKey: `${userId}/${year}/${uuid}.${ext}`,
		thumbnailKey: `${userId}/${year}/${uuid}_thumb.jpg`,
	};
}

export const mediaRouter = router({
	// 生成原文件 + 缩略图两个预签名 PUT URL，并创建 pending 媒体记录。
	createUploadUrl: protectedProcedure
		.input(createUploadInput)
		.mutation(async ({ ctx, input }) => {
			const ext = ALLOWED_CONTENT_TYPES[input.type][input.contentType];
			if (!ext) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "不支持的文件类型",
				});
			}
			if (input.fileSize > SIZE_LIMIT[input.type]) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message:
						input.type === "image" ? "图片不能超过 10MB" : "视频不能超过 100MB",
				});
			}

			const { storageKey, thumbnailKey } = buildKeys(ctx.user.id, ext);

			const record = await insertMedia({
				userId: ctx.user.id,
				type: input.type,
				status: "pending",
				storageKey,
				thumbnailKey,
			});

			const [uploadUrl, thumbnailUploadUrl] = await Promise.all([
				getUploadUrl(storageKey, input.contentType),
				getUploadUrl(thumbnailKey, "image/jpeg"),
			]);

			// 不返回 storageKey/thumbnailKey：桶内路径保持服务端内部字段，避免泄露给前端。
			return { mediaId: record.id, uploadUrl, thumbnailUploadUrl };
		}),

	// 上传完成后确认：HeadObject 二次校验实际大小（超限则删对象并拒绝），回填元数据并置为 confirmed。
	confirmUpload: protectedProcedure
		.input(
			z.object({
				mediaId: z.uuid(),
				thumbnailUploaded: z.boolean(),
				duration: z.number().positive().optional(),
				width: z.number().int().positive().optional(),
				height: z.number().int().positive().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const record = await getMediaById(input.mediaId, ctx.user.id);
			if (!record) {
				throw new TRPCError({ code: "NOT_FOUND", message: "媒体不存在" });
			}

			const actualSize = await headObjectSize(record.storageKey);
			if (actualSize === null) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "文件尚未上传完成",
				});
			}
			const limit = SIZE_LIMIT[record.type];
			if (actualSize > limit) {
				await Promise.all([
					deleteObject(record.storageKey),
					record.thumbnailKey
						? deleteObject(record.thumbnailKey)
						: Promise.resolve(),
				]);
				await deleteMediaById(record.id, ctx.user.id);
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "文件超过大小上限",
				});
			}

			// 缩略图不能只信任 thumbnailUploaded 布尔：HeadObject 校验其存在且不超限，
			// 否则删除并置空，避免有人向 thumbnailKey 塞任意大对象后经 thumbnailUrl 暴露。
			let thumbnailOk = false;
			if (input.thumbnailUploaded && record.thumbnailKey) {
				const thumbSize = await headObjectSize(record.thumbnailKey);
				if (thumbSize !== null && thumbSize <= THUMBNAIL_SIZE_LIMIT) {
					thumbnailOk = true;
				} else {
					await deleteObject(record.thumbnailKey);
				}
			}

			const updated = await updateMediaById(record.id, ctx.user.id, {
				status: "confirmed",
				thumbnailKey: thumbnailOk ? record.thumbnailKey : null,
				duration: input.duration == null ? null : String(input.duration),
				width: input.width ?? null,
				height: input.height ?? null,
			});
			if (!updated) {
				throw new TRPCError({ code: "NOT_FOUND", message: "媒体不存在" });
			}
			return { id: updated.id, status: updated.status };
		}),

	// 单条受控访问 URL（归属校验 + 预签名 GET）。
	getAccessUrl: protectedProcedure
		.input(z.object({ mediaId: z.uuid() }))
		.query(async ({ ctx, input }) => {
			const record = await getMediaById(input.mediaId, ctx.user.id);
			// 仅允许访问已确认（通过大小校验）的媒体，防止绕过 confirmUpload 直接取超限对象。
			if (!record || record.status !== "confirmed") {
				throw new TRPCError({ code: "NOT_FOUND", message: "媒体不存在" });
			}
			const [url, thumbnailUrl] = await Promise.all([
				getAccessUrl(record.storageKey),
				record.thumbnailKey
					? getAccessUrl(record.thumbnailKey)
					: Promise.resolve(null),
			]);
			return { id: record.id, type: record.type, url, thumbnailUrl };
		}),

	// 批量受控访问 URL（只返回属于当前用户的）。
	getAccessUrls: protectedProcedure
		.input(z.object({ ids: z.array(z.uuid()).max(50) }))
		.query(async ({ ctx, input }) => {
			const rows = (await getManyMediaByIds(input.ids, ctx.user.id)).filter(
				(r) => r.status === "confirmed",
			);
			return Promise.all(
				rows.map(async (record) => {
					const [url, thumbnailUrl] = await Promise.all([
						getAccessUrl(record.storageKey),
						record.thumbnailKey
							? getAccessUrl(record.thumbnailKey)
							: Promise.resolve(null),
					]);
					return { id: record.id, type: record.type, url, thumbnailUrl };
				}),
			);
		}),
});
