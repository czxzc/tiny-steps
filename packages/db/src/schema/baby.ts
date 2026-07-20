import { relations } from "drizzle-orm";
import {
	date,
	index,
	numeric,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const babies = pgTable(
	"babies",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		gender: text("gender", { enum: ["male", "female", "other"] }).notNull(),
		birthday: date("birthday", { mode: "date" }).notNull(),
		birthTime: text("birth_time"),
		avatarStorageKey: text("avatar_storage_key"),
		birthHeight: numeric("birth_height", { precision: 5, scale: 2 }),
		birthWeight: numeric("birth_weight", { precision: 5, scale: 2 }),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("babies_user_id_idx").on(table.userId)],
);

export const babiesRelations = relations(babies, ({ one }) => ({
	user: one(user, {
		fields: [babies.userId],
		references: [user.id],
	}),
}));
