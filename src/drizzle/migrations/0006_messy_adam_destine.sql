CREATE TABLE `districts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`description` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `districts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `church_districts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`district_id` int NOT NULL,
	`church_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `church_districts_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_district_church_idx` UNIQUE(`district_id`,`church_id`)
);
--> statement-breakpoint
ALTER TABLE `church_districts` ADD CONSTRAINT `church_districts_district_id_districts_id_fk` FOREIGN KEY (`district_id`) REFERENCES `districts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `church_districts` ADD CONSTRAINT `church_districts_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE no action;