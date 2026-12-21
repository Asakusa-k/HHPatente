ALTER TYPE "public"."quiz_mode" ADD VALUE 'lesson';--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"user_id" text NOT NULL,
	"licence" "licence" NOT NULL,
	"chapter_id" bigint NOT NULL,
	"watched_at" timestamp with time zone,
	"passed_at" timestamp with time zone,
	"best_score" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_progress_user_id_licence_chapter_id_pk" PRIMARY KEY("user_id","licence","chapter_id"),
	CONSTRAINT "lesson_progress_best_score_range" CHECK ("lesson_progress"."best_score" is null or "lesson_progress"."best_score" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "chapter_lessons" ADD COLUMN "video_key" text;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lesson_progress_chapter_id_index" ON "lesson_progress" USING btree ("chapter_id");