CREATE TABLE `commercial_users_responsibilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commercial_user_id` int NOT NULL,
	`responsibility_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commercial_users_responsibilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `users_responsibilities`;--> statement-breakpoint
ALTER TABLE `notification_reads` MODIFY COLUMN `read_at` datetime NOT NULL DEFAULT '2025-10-11 06:03:15.885';--> statement-breakpoint
ALTER TABLE `commercial_users_responsibilities` ADD CONSTRAINT `commercial_users_responsibilities_commercial_user_id_commercial_users_id_fk` FOREIGN KEY (`commercial_user_id`) REFERENCES `commercial_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `commercial_users_responsibilities` ADD CONSTRAINT `commercial_users_responsibilities_responsibility_id_responsibilities_id_fk` FOREIGN KEY (`responsibility_id`) REFERENCES `responsibilities`(`id`) ON DELETE no action ON UPDATE no action;