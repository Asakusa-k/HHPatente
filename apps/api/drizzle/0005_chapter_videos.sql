CREATE TABLE "chapter_videos" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chapter_videos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"chapter_id" bigint NOT NULL,
	"locale" "locale" NOT NULL,
	"position" integer NOT NULL,
	"title" text,
	"pages" text,
	"file" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapter_videos_file_unique" UNIQUE("file")
);
--> statement-breakpoint
ALTER TABLE "chapter_videos" ADD CONSTRAINT "chapter_videos_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chapter_videos_chapter_id_position_index" ON "chapter_videos" USING btree ("chapter_id","position");