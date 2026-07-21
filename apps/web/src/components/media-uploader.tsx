import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { generateThumbnail } from "../lib/media-thumbnail";
import { trpcClient } from "../utils/trpc";

type MediaType = "image" | "video";

type UploadItem = {
	localId: string;
	file: File;
	type: MediaType;
	previewUrl: string;
	status: "uploading" | "done" | "error";
	progress: number;
	mediaId?: string;
	error?: string;
};

type MediaUploaderProps = {
	onChange?: (mediaIds: string[]) => void;
	/** 是否有上传进行中——供表单在上传未完成时禁用提交。 */
	onUploadingChange?: (uploading: boolean) => void;
	maxImages?: number;
	maxVideos?: number;
};

function putWithProgress(
	url: string,
	body: Blob,
	contentType: string,
	onProgress?: (ratio: number) => void,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("PUT", url);
		xhr.setRequestHeader("Content-Type", contentType);
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) onProgress?.(e.loaded / e.total);
		};
		xhr.onload = () =>
			xhr.status >= 200 && xhr.status < 300
				? resolve()
				: reject(new Error(`上传失败（${xhr.status}）`));
		xhr.onerror = () => reject(new Error("网络错误，请重试"));
		xhr.send(body);
	});
}

export default function MediaUploader({
	onChange,
	onUploadingChange,
	maxImages = 9,
	maxVideos = 3,
}: MediaUploaderProps) {
	const [items, setItems] = useState<UploadItem[]>([]);
	const pickRef = useRef<HTMLInputElement>(null);
	const captureRef = useRef<HTMLInputElement>(null);
	const inputId = useId();

	// 卸载时释放所有预览 object URL，避免内存泄漏
	const itemsRef = useRef<UploadItem[]>([]);
	itemsRef.current = items;
	useEffect(
		() => () => {
			for (const it of itemsRef.current) URL.revokeObjectURL(it.previewUrl);
		},
		[],
	);

	// 有上传进行中时通知外部（供表单禁用提交）
	useEffect(() => {
		onUploadingChange?.(items.some((i) => i.status === "uploading"));
	}, [items, onUploadingChange]);

	const emit = (next: UploadItem[]) => {
		onChange?.(
			next
				.filter((i) => i.status === "done" && i.mediaId)
				.map((i) => i.mediaId as string),
		);
	};

	const patch = (localId: string, data: Partial<UploadItem>) => {
		setItems((prev) => {
			const next = prev.map((i) =>
				i.localId === localId ? { ...i, ...data } : i,
			);
			emit(next);
			return next;
		});
	};

	async function runUpload(item: UploadItem) {
		patch(item.localId, { status: "uploading", progress: 0, error: undefined });
		try {
			const thumb = await generateThumbnail(item.file);
			const created = await trpcClient.media.createUploadUrl.mutate({
				type: item.type,
				contentType: item.file.type,
				fileName: item.file.name,
				fileSize: item.file.size,
			});
			await putWithProgress(created.uploadUrl, item.file, item.file.type, (r) =>
				patch(item.localId, { progress: r }),
			);
			if (thumb.blob) {
				await putWithProgress(
					created.thumbnailUploadUrl,
					thumb.blob,
					"image/jpeg",
				);
			}
			await trpcClient.media.confirmUpload.mutate({
				mediaId: created.mediaId,
				thumbnailUploaded: !!thumb.blob,
				width: thumb.width,
				height: thumb.height,
				duration: thumb.duration,
			});
			patch(item.localId, {
				status: "done",
				progress: 1,
				mediaId: created.mediaId,
			});
		} catch (err) {
			patch(item.localId, {
				status: "error",
				error: err instanceof Error ? err.message : "上传失败",
			});
		}
	}

	function onFilesSelected(files: FileList | null) {
		if (!files || files.length === 0) return;
		const current = { image: 0, video: 0 };
		for (const i of items) current[i.type]++;

		const accepted: UploadItem[] = [];
		for (const file of Array.from(files)) {
			const type: MediaType | null = file.type.startsWith("image/")
				? "image"
				: file.type.startsWith("video/")
					? "video"
					: null;
			if (!type) {
				toast.error(`不支持的文件：${file.name}`);
				continue;
			}
			const limit = type === "image" ? maxImages : maxVideos;
			if (
				current[type] + accepted.filter((a) => a.type === type).length >=
				limit
			) {
				toast.error(
					type === "image"
						? `最多上传 ${maxImages} 张图片`
						: `最多上传 ${maxVideos} 个视频`,
				);
				continue;
			}
			accepted.push({
				localId: crypto.randomUUID(),
				file,
				type,
				previewUrl: URL.createObjectURL(file),
				status: "uploading",
				progress: 0,
			});
		}
		if (accepted.length === 0) return;
		setItems((prev) => [...prev, ...accepted]);
		for (const item of accepted) runUpload(item);
	}

	function removeItem(localId: string) {
		setItems((prev) => {
			const target = prev.find((i) => i.localId === localId);
			if (target) URL.revokeObjectURL(target.previewUrl);
			const next = prev.filter((i) => i.localId !== localId);
			emit(next);
			return next;
		});
	}

	return (
		<div className="space-y-3">
			<div className="grid grid-cols-3 gap-2">
				{items.map((item) => (
					<div
						key={item.localId}
						className="relative aspect-square overflow-hidden rounded-xl bg-surface-container"
					>
						{item.type === "image" ? (
							<img
								src={item.previewUrl}
								alt=""
								className="h-full w-full object-cover"
							/>
						) : (
							<div className="grid h-full w-full place-items-center bg-on-surface/80 text-white">
								<span className="material-symbols-outlined text-3xl">
									movie
								</span>
							</div>
						)}

						{item.status === "uploading" && (
							<div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-on-background/40 text-white text-xs">
								<span>{Math.round(item.progress * 100)}%</span>
								<div className="h-1 w-3/4 overflow-hidden rounded-full bg-white/30">
									<div
										className="h-full bg-white transition-[width]"
										style={{ width: `${item.progress * 100}%` }}
									/>
								</div>
							</div>
						)}

						{item.status === "error" && (
							<button
								type="button"
								onClick={() => runUpload(item)}
								className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-error/70 text-on-error text-xs"
							>
								<span className="material-symbols-outlined">refresh</span>
								重试
							</button>
						)}

						{/* 所有状态都可移除/取消（上传中移除后续 patch 自然成为 no-op） */}
						<button
							type="button"
							aria-label="移除"
							onClick={() => removeItem(item.localId)}
							className="absolute top-1 right-1 z-10 grid h-6 w-6 place-items-center rounded-full bg-on-background/50 text-white"
						>
							<span className="material-symbols-outlined text-[16px]">
								close
							</span>
						</button>
					</div>
				))}

				<button
					type="button"
					onClick={() => pickRef.current?.click()}
					className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-outline-variant border-dashed text-on-surface-variant"
				>
					<span className="material-symbols-outlined">add_photo_alternate</span>
					<span className="text-xs">相册</span>
				</button>
				<button
					type="button"
					onClick={() => captureRef.current?.click()}
					className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-outline-variant border-dashed text-on-surface-variant"
				>
					<span className="material-symbols-outlined">photo_camera</span>
					<span className="text-xs">拍摄</span>
				</button>
			</div>

			<input
				id={inputId}
				ref={pickRef}
				type="file"
				accept="image/*,video/*"
				multiple
				className="hidden"
				onChange={(e) => {
					onFilesSelected(e.target.files);
					e.target.value = "";
				}}
			/>
			<input
				ref={captureRef}
				type="file"
				accept="image/*,video/*"
				capture="environment"
				className="hidden"
				onChange={(e) => {
					onFilesSelected(e.target.files);
					e.target.value = "";
				}}
			/>
		</div>
	);
}
