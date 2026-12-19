CREATE TABLE `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`pair` text NOT NULL,
	`sender` text NOT NULL,
	`body` text NOT NULL,
	`sent` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `inbox` ON `messages` (`pair`,`id`);--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`gender` text NOT NULL,
	`interests` text NOT NULL,
	`course` text NOT NULL,
	`slots` text NOT NULL,
	`active` integer NOT NULL,
	`pair` text,
	`answers` text,
	`ready` integer DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX `waiting` ON `players` (`room`,`pair`,`active`);--> statement-breakpoint
CREATE INDEX `partners` ON `players` (`pair`);