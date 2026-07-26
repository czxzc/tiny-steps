import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";
import { createDrizzleKitDbCredentials } from "./src/connection";

dotenv.config({
  path: "../../apps/server/.env",
});

export default defineConfig({
  schema: "./src/schema",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: createDrizzleKitDbCredentials(),
});
