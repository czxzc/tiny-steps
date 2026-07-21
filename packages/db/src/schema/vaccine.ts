import { relations } from "drizzle-orm";
import {
	date,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { babies } from "./baby";

export const vaccineRecords = pgTable(
	"vaccine_records",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		babyId: uuid("baby_id")
			.notNull()
			.references(() => babies.id, { onDelete: "cascade" }),
		vaccineName: text("vaccine_name").notNull(),
		vaccinationDate: date("vaccination_date", { mode: "date" }).notNull(),
		location: text("location"),
		batchNo: text("batch_no"),
		nextDate: date("next_date", { mode: "date" }),
		note: text("note"),
		babyAgeDays: integer("baby_age_days"),
		babyAgeMonths: integer("baby_age_months"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("vaccine_records_baby_date_idx").on(
			table.babyId,
			table.vaccinationDate,
		),
	],
);

export const vaccineRecordsRelations = relations(vaccineRecords, ({ one }) => ({
	baby: one(babies, {
		fields: [vaccineRecords.babyId],
		references: [babies.id],
	}),
}));
