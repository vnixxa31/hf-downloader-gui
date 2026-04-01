CREATE TABLE `downloaded_file` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repo_id` text NOT NULL,
	`file_path` text NOT NULL,
	`local_path` text NOT NULL,
	`size_bytes` integer,
	`etag` text,
	`commit_hash` text,
	`first_downloaded_at` text NOT NULL,
	`last_downloaded_at` text NOT NULL,
	`download_count` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `downloaded_file_repo_file_unique` ON `downloaded_file` (`repo_id`,`file_path`);--> statement-breakpoint
CREATE TABLE `task` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`priority` integer DEFAULT 1 NOT NULL
);
