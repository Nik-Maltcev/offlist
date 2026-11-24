CREATE TABLE `digest_state` (
	`user_id` text PRIMARY KEY NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`locale` text DEFAULT 'en-ca' NOT NULL,
	`last_sent_at` integer DEFAULT 0 NOT NULL
);
