CREATE TABLE `author_contacts` (
	`profile_url` text NOT NULL,
	`provider` text NOT NULL,
	`status` text NOT NULL,
	`request_id` text NOT NULL,
	`run_id` text DEFAULT '' NOT NULL,
	`result_json` text DEFAULT '[]' NOT NULL,
	`error` text DEFAULT '' NOT NULL,
	`cost_usd` real DEFAULT 0 NOT NULL,
	`credits` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`expires_at` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`profile_url`, `provider`)
);
