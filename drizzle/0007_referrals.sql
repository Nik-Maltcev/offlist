CREATE TABLE IF NOT EXISTS `referral_codes` (
	`user_id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`referrer_ip` text DEFAULT '' NOT NULL,
	`unlock_credits` integer DEFAULT 0 NOT NULL,
	`free_credits_earned` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `referral_codes_code_idx` ON `referral_codes` (`code`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `referrals` (
	`referred_user_id` text PRIMARY KEY NOT NULL,
	`referrer_user_id` text NOT NULL,
	`code` text NOT NULL,
	`referred_ip` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'signed_up' NOT NULL,
	`created_at` integer NOT NULL,
	`activated_at` integer DEFAULT 0 NOT NULL,
	`paid_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `referrals_referrer_idx` ON `referrals` (`referrer_user_id`, `status`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `referrals_ip_idx` ON `referrals` (`referrer_user_id`, `referred_ip`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `referral_unlocks` (
	`search_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `referral_unlocks_user_idx` ON `referral_unlocks` (`user_id`);
