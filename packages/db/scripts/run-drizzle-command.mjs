import { spawn } from "node:child_process";
import { resolve } from "node:path";

import dotenv from "dotenv";
import { Signer } from "@aws-sdk/rds-signer";

const packageRoot = resolve(import.meta.dirname, "..");
const envPath = resolve(packageRoot, "../../apps/server/.env");

dotenv.config({ path: envPath });

const command = process.argv[2];
const extraArgs = process.argv.slice(3);

if (!command) {
	throw new Error("Missing drizzle-kit command. Expected push, migrate, or studio.");
}

const childEnv = {
	...process.env,
};

if (process.env.DATABASE_AUTH_MODE === "iam") {
	const host = requiredEnv(process.env.DATABASE_HOST, "DATABASE_HOST");
	const database = requiredEnv(process.env.DATABASE_NAME, "DATABASE_NAME");
	const user = requiredEnv(process.env.DATABASE_USER, "DATABASE_USER");
	const region = requiredEnv(
		process.env.DATABASE_AWS_REGION,
		"DATABASE_AWS_REGION",
	);
	const port = Number(process.env.DATABASE_PORT || 5432);
	const signer = new Signer({
		hostname: host,
		port,
		username: user,
		region,
	});
	const token = await signer.getAuthToken();
	const databaseUrl = new URL(`postgresql://${host}:${port}/${database}`);

	databaseUrl.username = user;
	databaseUrl.password = token;
	databaseUrl.searchParams.set("sslmode", "require");

	childEnv.DATABASE_URL = databaseUrl.toString();
	childEnv.DATABASE_AUTH_MODE = "url";
}

const child = spawn(
	process.platform === "win32" ? "pnpm.cmd" : "pnpm",
	["exec", "drizzle-kit", command, ...extraArgs],
	{
		cwd: packageRoot,
		env: childEnv,
		stdio: "inherit",
	},
);

child.on("exit", (code) => {
	process.exit(code ?? 1);
});

child.on("error", (error) => {
	console.error(error);
	process.exit(1);
});

function requiredEnv(value, name) {
	if (!value) {
		throw new Error(`${name} is required when DATABASE_AUTH_MODE is set to 'iam'.`);
	}

	return value;
}
