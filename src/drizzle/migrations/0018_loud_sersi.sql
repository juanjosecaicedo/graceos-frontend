ALTER TABLE `events` DROP FOREIGN KEY `events_file_id_files_id_fk`;
--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_file_id_files_id_fk` FOREIGN KEY (`file_id`) REFERENCES `files`(`id`) ON DELETE set null ON UPDATE no action;