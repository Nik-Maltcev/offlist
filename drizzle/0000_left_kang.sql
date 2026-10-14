CREATE TABLE `checkouts` (
	`session_id` text PRIMARY KEY NOT NULL,
	`search_id` text NOT NULL,
	`user_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`verified_at` integer,
	FOREIGN KEY (`search_id`) REFERENCES `searches`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `checkouts_owner_search` ON `checkouts` (`user_id`,`search_id`);--> statement-breakpoint
CREATE TABLE `search_posts` (
	`search_id` text NOT NULL,
	`post_id` text NOT NULL,
	`post_json` text NOT NULL,
	`ordinal` integer NOT NULL,
	`eligible` integer NOT NULL,
	`score` integer NOT NULL,
	`posted_at` integer NOT NULL,
	PRIMARY KEY(`search_id`, `post_id`),
	FOREIGN KEY (`search_id`) REFERENCES `searches`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `search_posts_rank` ON `search_posts` (`search_id`,`eligible`,`score`,`posted_at`);--> statement-breakpoint
CREATE TABLE `searches` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`fingerprint` text NOT NULL,
	`role` text NOT NULL,
	`input_json` text NOT NULL,
	`plan_json` text NOT NULL,
	`job` text DEFAULT '' NOT NULL,
	`status` text NOT NULL,
	`processed` integer DEFAULT 0 NOT NULL,
	`total` integer DEFAULT 0 NOT NULL,
	`cost_usd` real DEFAULT 0 NOT NULL,
	`tokens` integer DEFAULT 0 NOT NULL,
	`warning` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `searches_owner_recent` ON `searches` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `searches_fingerprint` ON `searches` (`user_id`,`fingerprint`);