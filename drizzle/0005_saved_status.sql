UPDATE board_posts SET status='saved' WHERE status='in_progress';
--> statement-breakpoint
UPDATE board_views SET filters_json=REPLACE(filters_json,'"in_progress"','"saved"') WHERE filters_json LIKE '%"in_progress"%';