CREATE TABLE `file_visibilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`file_id` int NOT NULL,
	`church_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `file_visibilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `file_visibilities` ADD CONSTRAINT `file_visibilities_file_id_files_id_fk` FOREIGN KEY (`file_id`) REFERENCES `files`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `file_visibilities` ADD CONSTRAINT `file_visibilities_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE no action;