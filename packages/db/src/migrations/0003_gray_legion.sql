CREATE TABLE "growth_metrics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"baby_id" uuid NOT NULL,
	"measure_date" date NOT NULL,
	"height" numeric(5, 2),
	"weight" numeric(5, 2),
	"note" text,
	"baby_age_days" integer,
	"baby_age_months" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "growth_metrics_height_or_weight" CHECK ("growth_metrics"."height" is not null or "growth_metrics"."weight" is not null)
);
--> statement-breakpoint
CREATE TABLE "vaccine_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"baby_id" uuid NOT NULL,
	"vaccine_name" text NOT NULL,
	"vaccination_date" date NOT NULL,
	"location" text,
	"batch_no" text,
	"next_date" date,
	"note" text,
	"baby_age_days" integer,
	"baby_age_months" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "growth_metrics" ADD CONSTRAINT "growth_metrics_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "growth_metrics" ADD CONSTRAINT "growth_metrics_baby_id_babies_id_fk" FOREIGN KEY ("baby_id") REFERENCES "public"."babies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vaccine_records" ADD CONSTRAINT "vaccine_records_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vaccine_records" ADD CONSTRAINT "vaccine_records_baby_id_babies_id_fk" FOREIGN KEY ("baby_id") REFERENCES "public"."babies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "growth_metrics_baby_measure_idx" ON "growth_metrics" USING btree ("baby_id","measure_date");--> statement-breakpoint
CREATE INDEX "vaccine_records_baby_date_idx" ON "vaccine_records" USING btree ("baby_id","vaccination_date");