import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		DATABASE_AUTH_MODE: z.enum(["url", "iam"]).default("url"),
		DATABASE_URL: z.string().min(1).optional(),
		DATABASE_AWS_REGION: z.string().min(1).optional(),
		DATABASE_HOST: z.string().min(1).optional(),
		DATABASE_PORT: z.coerce.number().int().positive().optional(),
		DATABASE_NAME: z.string().min(1).optional(),
		DATABASE_USER: z.string().min(1).optional(),
		DATABASE_SSL_ROOT_CERT_PATH: z.string().min(1).optional(),
		CORS_ORIGIN: z.url(),
		BETTER_AUTH_SECRET: z.string().min(32),
		BETTER_AUTH_URL: z.url(),
		AWS_REGION: z.string().min(1),
		S3_MEDIA_BUCKET: z.string().min(1),
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
	},
	runtimeEnv: process.env,
	skipValidation: !!process.env.SKIP_ENV_VALIDATION,
	emptyStringAsUndefined: true,
});
