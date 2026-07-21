import { relations } from "drizzle-orm";
import {
	boolean,
	date,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { babies } from "./baby";

export const growthRecords = pgTable(
	"growth_records",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		babyId: uuid("baby_id")
			.notNull()
			.references(() => babies.id, { onDelete: "cascade" }),
		recordDate: date("record_date", { mode: "date" }).notNull(),
		content: text("content"),
		tags: jsonb("tags").$type<string[]>().notNull().default([]),
		isMilestone: boolean("is_milestone").default(false).notNull(),
		milestoneName: text("milestone_name"),
		babyAgeDays: integer("baby_age_days"),
		babyAgeMonths: integer("baby_age_months"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("growth_records_baby_date_idx").on(table.babyId, table.recordDate),
	],
);

export const growthRecordsRelations = relations(growthRecords, ({ one }) => ({
	baby: one(babies, {
		fields: [growthRecords.babyId],
		references: [babies.id],
	}),
}));
