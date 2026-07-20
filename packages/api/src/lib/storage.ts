import {
	DeleteObjectCommand,
	GetObjectCommand,
	HeadObjectCommand,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@tiny-steps/env/server";

/**
 * 私有 S3 桶客户端。凭据走 AWS 默认凭据链（环境变量 / ~/.aws/credentials / IAM role），
 * 不在 env 里显式存 access key。
 */
const s3 = new S3Client({ region: env.AWS_REGION });

const UPLOAD_TTL = 300; // 5min
const ACCESS_TTL = 900; // 15min

/** 生成短期预签名 PUT URL（直传原文件/缩略图到桶）。 */
export function getUploadUrl(
	key: string,
	contentType: string,
): Promise<string> {
	return getSignedUrl(
		s3,
		new PutObjectCommand({
			Bucket: env.S3_MEDIA_BUCKET,
			Key: key,
			ContentType: contentType,
		}),
		{ expiresIn: UPLOAD_TTL },
	);
}

/** 生成短期预签名 GET URL（受控访问私有对象）。 */
export function getAccessUrl(key: string): Promise<string> {
	return getSignedUrl(
		s3,
		new GetObjectCommand({ Bucket: env.S3_MEDIA_BUCKET, Key: key }),
		{
			expiresIn: ACCESS_TTL,
		},
	);
}

/** 读取对象大小（字节）；对象不存在返回 null。用于 confirmUpload 二次校验实际上传大小。 */
export async function headObjectSize(key: string): Promise<number | null> {
	try {
		const res = await s3.send(
			new HeadObjectCommand({ Bucket: env.S3_MEDIA_BUCKET, Key: key }),
		);
		return res.ContentLength ?? null;
	} catch (err) {
		if (isNotFound(err)) return null;
		throw err;
	}
}

/** 删除对象（清理超限/未确认上传）；对象不存在视为成功。 */
export async function deleteObject(key: string): Promise<void> {
	try {
		await s3.send(
			new DeleteObjectCommand({ Bucket: env.S3_MEDIA_BUCKET, Key: key }),
		);
	} catch (err) {
		if (isNotFound(err)) return;
		throw err;
	}
}

function isNotFound(err: unknown): boolean {
	if (typeof err !== "object" || err === null) return false;
	const name = (err as { name?: string }).name;
	const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata
		?.httpStatusCode;
	return name === "NotFound" || name === "NoSuchKey" || status === 404;
}
