CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`room_id` text NOT NULL,
	`name` text NOT NULL,
	`individual_ranking` text,
	`submitted_individual` integer DEFAULT false NOT NULL,
	`score` integer,
	`group_score` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`room_id`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`host_id` text NOT NULL,
	`phase` text DEFAULT 'lobby' NOT NULL,
	`group_ranking` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
