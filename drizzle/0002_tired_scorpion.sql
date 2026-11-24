CREATE TABLE `board_posts` (
	`user_id` text NOT NULL,
	`post_id` text NOT NULL,
	`search_id` text DEFAULT '' NOT NULL,
	`role` text DEFAULT '' NOT NULL,
	`source` text DEFAULT 'linkedin' NOT NULL,
	`post_json` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`priority` integer DEFAULT 0 NOT NULL,
	`is_hiring` integer DEFAULT 0 NOT NULL,
	`score` integer DEFAULT 0 NOT NULL,
	`posted_at` integer DEFAULT 0 NOT NULL,
	`manual` integer DEFAULT 0 NOT NULL,
	`first_seen_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `post_id`)
);
--> statement-breakpoint
CREATE INDEX `board_posts_owner_status` ON `board_posts` (`user_id`,`status`,`priority`,`posted_at`);--> statement-breakpoint
CREATE TABLE `board_views` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`filters_json` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `board_views_owner` ON `board_views` (`user_id`,`created_at`);