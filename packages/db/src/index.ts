import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { createIamDbPoolConfig, getDatabaseUrl, isIamDatabaseAuthEnabled } from "./connection";
import * as schema from "./schema";

export function createDb() {
  if (isIamDatabaseAuthEnabled()) {
    const pool = new Pool(createIamDbPoolConfig());
    return drizzle({ client: pool, schema });
  }

  return drizzle(getDatabaseUrl(), { schema });
}

export const db = createDb();
