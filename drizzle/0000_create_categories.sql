CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"price_from_cents" integer NOT NULL,
	"warranty_days" integer DEFAULT 30 NOT NULL,
	"sort_order" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categories_id_format_ck" CHECK ("categories"."id" ~ '^[a-z][a-z0-9-]{1,39}$'),
	CONSTRAINT "categories_price_from_cents_ck" CHECK ("categories"."price_from_cents" >= 0),
	CONSTRAINT "categories_warranty_days_ck" CHECK ("categories"."warranty_days" >= 0)
);
