CREATE TABLE `folders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`parent_id` int,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `folders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`original_name` varchar(255),
	`url` text NOT NULL,
	`file_type` varchar(100),
	`file_extension` varchar(10) NOT NULL,
	`size` int NOT NULL,
	`folder_id` int NOT NULL,
	`owner_church_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `folders` ADD CONSTRAINT `folders_parent_folder_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `folders`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `files` ADD CONSTRAINT `files_folder_id_folders_id_fk` FOREIGN KEY (`folder_id`) REFERENCES `folders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `files` ADD CONSTRAINT `files_owner_church_id_churches_id_fk` FOREIGN KEY (`owner_church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;