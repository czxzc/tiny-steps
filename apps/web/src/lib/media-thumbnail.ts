/**
 * 客户端缩略图生成（T-006）：图片经 canvas 压缩、视频抽首帧封面，统一输出 JPEG blob。
 * 失败时回退（返回 null 缩略图），上传流程照常继续（confirmUpload 传 thumbnailUploaded=false）。
 */

export type ThumbnailResult = {
	blob: Blob | null;
	width?: number;
	height?: number;
	duration?: number;
};

const MAX_THUMB_DIM = 400;
const THUMB_QUALITY = 0.8;

export async function generateThumbnail(file: File): Promise<ThumbnailResult> {
	try {
		if (file.type.startsWith("image/")) return await imageThumbnail(file);
		if (file.type.startsWith("video/")) return await videoThumbnail(file);
	} catch {
		// 抽帧/解码失败 → 回退，无缩略图
	}
	return { blob: null };
}

function scaledSize(w: number, h: number) {
	const scale = Math.min(1, MAX_THUMB_DIM / Math.max(w, h));
	return {
		tw: Math.max(1, Math.round(w * scale)),
		th: Math.max(1, Math.round(h * scale)),
	};
}

function toJpegBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
	return new Promise((resolve) =>
		canvas.toBlob((b) => resolve(b), "image/jpeg", THUMB_QUALITY),
	);
}

async function imageThumbnail(file: File): Promise<ThumbnailResult> {
	const url = URL.createObjectURL(file);
	try {
		const img = await loadImage(url);
		const width = img.naturalWidth;
		const height = img.naturalHeight;
		const { tw, th } = scaledSize(width, height);
		const canvas = document.createElement("canvas");
		canvas.width = tw;
		canvas.height = th;
		canvas.getContext("2d")?.drawImage(img, 0, 0, tw, th);
		return { blob: await toJpegBlob(canvas), width, height };
	} finally {
		URL.revokeObjectURL(url);
	}
}

async function videoThumbnail(file: File): Promise<ThumbnailResult> {
	const url = URL.createObjectURL(file);
	const video = document.createElement("video");
	video.muted = true;
	video.playsInline = true;
	video.preload = "metadata";
	video.src = url;
	try {
		await new Promise<void>((resolve, reject) => {
			video.onloadeddata = () => resolve();
			video.onerror = () => reject(new Error("视频解码失败"));
		});
		const seekTo = Math.min(0.1, (video.duration || 1) / 2);
		await new Promise<void>((resolve, reject) => {
			video.onseeked = () => resolve();
			video.onerror = () => reject(new Error("视频抽帧失败"));
			video.currentTime = seekTo;
		});
		const width = video.videoWidth;
		const height = video.videoHeight;
		const { tw, th } = scaledSize(width, height);
		const canvas = document.createElement("canvas");
		canvas.width = tw;
		canvas.height = th;
		canvas.getContext("2d")?.drawImage(video, 0, 0, tw, th);
		return {
			blob: await toJpegBlob(canvas),
			width,
			height,
			duration: video.duration || undefined,
		};
	} finally {
		URL.revokeObjectURL(url);
	}
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error("图片解码失败"));
		img.src = src;
	});
}
