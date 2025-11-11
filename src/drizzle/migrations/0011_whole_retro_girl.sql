CREATE TABLE `church_meta` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`value` text,
	`visible` tinyint NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `church_meta_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `church_meta` ADD CONSTRAINT `church_meta_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE no action;