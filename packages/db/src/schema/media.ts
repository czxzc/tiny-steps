import { relations } from "drizzle-orm";
import {
	index,
	integer,
	numeric,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const media = pgTable(
	"media",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		// 先传后关联：上传时 recordId 为空，发布记录时回填。
		// 不设 DB 外键指向 growth_records——feature 3 早于 feature 4，加 FK 会因目标表不存在阻塞 migration。
		recordId: uuid("record_id"),
		type: text("type", { enum: ["image", "video"] }).notNull(),
		status: text("status", { enum: ["pending", "confirmed"] })
			.default("pending")
			.notNull(),
		storageKey: text("storage_key").notNull(),
		thumbnailKey: text("thumbnail_key"),
		duration: numeric("duration", { precision: 8, scale: 2 }),
		width: integer("width"),
		height: integer("height"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(table) => [
		index("media_user_id_idx").on(table.userId),
		index("media_record_id_idx").on(table.recordId),
	],
);

export const mediaRelations = relations(media, ({ one }) => ({
	user: one(user, {
		fields: [media.userId],
		references: [user.id],
	}),
}));
