CREATE TABLE "growth_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"baby_id" uuid NOT NULL,
	"record_date" date NOT NULL,
	"content" text,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_milestone" boolean DEFAULT false NOT NULL,
	"milestone_name" text,
	"baby_age_days" integer,
	"baby_age_months" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "growth_records" ADD CONSTRAINT "growth_records_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "growth_records" ADD CONSTRAINT "growth_records_baby_id_babies_id_fk" FOREIGN KEY ("baby_id") REFERENCES "public"."babies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "growth_records_baby_date_idx" ON "growth_records" USING btree ("baby_id","record_date");