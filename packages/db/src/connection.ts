import { readFileSync } from "node:fs";

import { Signer } from "@aws-sdk/rds-signer";
import type { PoolConfig } from "pg";

type DrizzleKitSslConfig = PoolConfig["ssl"] | "require";

type IamDatabaseConfig = {
	host: string;
	port: number;
	database: string;
	user: string;
	region: string;
};

export function isIamDatabaseAuthEnabled() {
	return getDatabaseAuthMode() === "iam";
}

export function getDatabaseUrl() {
	const databaseUrl = process.env.DATABASE_URL;

	if (!databaseUrl) {
		throw new Error(
			"DATABASE_URL is required when DATABASE_AUTH_MODE is set to 'url'.",
		);
	}

	return databaseUrl;
}

export function getIamDatabaseConfig(): IamDatabaseConfig {
	return {
		host: requiredEnv(process.env.DATABASE_HOST, "DATABASE_HOST"),
		port: Number(process.env.DATABASE_PORT || 5432),
		database: requiredEnv(process.env.DATABASE_NAME, "DATABASE_NAME"),
		user: requiredEnv(process.env.DATABASE_USER, "DATABASE_USER"),
		region: requiredEnv(
			process.env.DATABASE_AWS_REGION,
			"DATABASE_AWS_REGION",
		),
	};
}

export function createIamDbPoolConfig(): PoolConfig {
	const config = getIamDatabaseConfig();
	const signer = new Signer({
		hostname: config.host,
		port: config.port,
		username: config.user,
		region: config.region,
	});

	return {
		host: config.host,
		port: config.port,
		database: config.database,
		user: config.user,
		password: async () => signer.getAuthToken(),
		ssl: getRuntimeSslConfig(),
	};
}

export function createDrizzleKitDbCredentials() {
	if (isIamDatabaseAuthEnabled() && !process.env.DATABASE_URL) {
		if (isDrizzleGenerateCommand()) {
			return {
				url: "postgresql://placeholder:placeholder@localhost:5432/postgres",
			};
		}

		throw new Error(
			"IAM database auth for Drizzle Kit must be run through the package scripts so a short-lived DATABASE_URL can be generated first.",
		);
	}

	return getDrizzleKitCredentialsFromUrl(getDatabaseUrl());
}

function getRuntimeSslConfig(): PoolConfig["ssl"] {
	const certPath = process.env.DATABASE_SSL_ROOT_CERT_PATH;

	if (!certPath) {
		return {
			rejectUnauthorized: true,
		};
	}

	return {
		ca: readFileSync(certPath, "utf8"),
		rejectUnauthorized: true,
	};
}

function getDrizzleKitSslConfig(): DrizzleKitSslConfig {
	const certPath = process.env.DATABASE_SSL_ROOT_CERT_PATH;

	if (!certPath) {
		return "require";
	}

	return {
		ca: readFileSync(certPath, "utf8"),
		rejectUnauthorized: true,
	};
}

function getDrizzleKitCredentialsFromUrl(databaseUrl: string) {
	const certPath = process.env.DATABASE_SSL_ROOT_CERT_PATH;

	if (!certPath) {
		return { url: databaseUrl };
	}

	const url = new URL(databaseUrl);

	return {
		host: url.hostname,
		port: Number(url.port || 5432),
		user: decodeURIComponent(url.username),
		password: decodeURIComponent(url.password),
		database: decodeURIComponent(url.pathname.slice(1)),
		ssl: getDrizzleKitSslConfig(),
	};
}

function isDrizzleGenerateCommand() {
	return process.argv.some((arg) => arg.includes("generate"));
}

function getDatabaseAuthMode() {
	return process.env.DATABASE_AUTH_MODE === "iam" ? "iam" : "url";
}

function requiredEnv(value: string | undefined, name: string) {
	if (!value) {
		throw new Error(
			`${name} is required when DATABASE_AUTH_MODE is set to 'iam'.`,
		);
	}

	return value;
}
