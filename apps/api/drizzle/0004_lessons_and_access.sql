CREATE TYPE "public"."access_source" AS ENUM('revenuecat', 'admin');--> statement-breakpoint
CREATE TABLE "licence_access" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "licence_access_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"licence" "licence" NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"source" "access_source" NOT NULL,
	"store" text,
	"transaction_id" text,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "licence_access_transactionId_unique" UNIQUE("transaction_id"),
	CONSTRAINT "licence_access_period" CHECK ("licence_access"."expires_at" > "licence_access"."starts_at")
);
--> statement-breakpoint
CREATE TABLE "revenuecat_events" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"app_user_id" text,
	"payload" jsonb NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapter_lessons" (
	"chapter_id" bigint NOT NULL,
	"locale" "locale" NOT NULL,
	"body" text,
	"video_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapter_lessons_chapter_id_locale_pk" PRIMARY KEY("chapter_id","locale")
);
--> statement-breakpoint
ALTER TABLE "licence_access" ADD CONSTRAINT "licence_access_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_lessons" ADD CONSTRAINT "chapter_lessons_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "licence_access_user_id_licence_expires_at_index" ON "licence_access" USING btree ("user_id","licence","expires_at");--> statement-breakpoint
CREATE INDEX "revenuecat_events_app_user_id_index" ON "revenuecat_events" USING btree ("app_user_id");