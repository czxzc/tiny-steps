import { relations, sql } from "drizzle-orm";
import {
	check,
	date,
	index,
	integer,
	numeric,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { babies } from "./baby";

export const growthMetrics = pgTable(
	"growth_metrics",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		babyId: uuid("baby_id")
			.notNull()
			.references(() => babies.id, { onDelete: "cascade" }),
		measureDate: date("measure_date", { mode: "date" }).notNull(),
		height: numeric("height", { precision: 5, scale: 2 }),
		weight: numeric("weight", { precision: 5, scale: 2 }),
		note: text("note"),
		// 冗余缓存（可选）；展示以 compute-on-read 为准
		babyAgeDays: integer("baby_age_days"),
		babyAgeMonths: integer("baby_age_months"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("growth_metrics_baby_measure_idx").on(
			table.babyId,
			table.measureDate,
		),
		// 身高、体重至少一项非空
		check(
			"growth_metrics_height_or_weight",
			sql`${table.height} is not null or ${table.weight} is not null`,
		),
	],
);

export const growthMetricsRelations = relations(growthMetrics, ({ one }) => ({
	baby: one(babies, {
		fields: [growthMetrics.babyId],
		references: [babies.id],
	}),
}));
