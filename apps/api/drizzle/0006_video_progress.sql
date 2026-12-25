CREATE TABLE "video_progress" (
	"user_id" text NOT NULL,
	"video_id" bigint NOT NULL,
	"position_seconds" integer NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "video_progress_user_id_video_id_pk" PRIMARY KEY("user_id","video_id"),
	CONSTRAINT "video_progress_position_nonnegative" CHECK ("video_progress"."position_seconds" >= 0)
);
--> statement-breakpoint
ALTER TABLE "chapter_videos" ADD COLUMN "duration_seconds" integer;--> statement-breakpoint
ALTER TABLE "video_progress" ADD CONSTRAINT "video_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_progress" ADD CONSTRAINT "video_progress_video_id_chapter_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."chapter_videos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "video_progress_video_id_index" ON "video_progress" USING btree ("video_id");