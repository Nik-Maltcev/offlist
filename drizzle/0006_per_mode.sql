ALTER TABLE access_grants ADD COLUMN mode TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE board_posts ADD COLUMN mode TEXT NOT NULL DEFAULT 'jobs';
--> statement-breakpoint
ALTER TABLE board_views ADD COLUMN mode TEXT NOT NULL DEFAULT 'jobs';
--> statement-breakpoint
UPDATE board_posts SET mode=COALESCE((SELECT json_extract(s.input_json,'$.mode') FROM searches s WHERE s.id=board_posts.search_id),json_extract(post_json,'$.searchMode'),'jobs');
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS board_posts_owner_mode ON board_posts(user_id,mode,status,priority,posted_at);