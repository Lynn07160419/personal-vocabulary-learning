CREATE TABLE `notebook` (
	`user_id` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`payload` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `owner` (
	`key` integer PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL
);
