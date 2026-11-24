CREATE TABLE `access_grants` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`plan` text NOT NULL,
	`status` text NOT NULL,
	`role_scope` text DEFAULT '[]' NOT NULL,
	`source` text NOT NULL,
	`reference_id` text DEFAULT '' NOT NULL,
	`started_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `access_grants_owner` ON `access_grants` (`user_id`,`status`,`expires_at`);--> statement-breakpoint
CREATE INDEX `access_grants_reference` ON `access_grants` (`source`,`reference_id`);