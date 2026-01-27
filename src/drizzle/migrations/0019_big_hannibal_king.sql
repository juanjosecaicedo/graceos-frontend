ALTER TABLE `news` ADD `notification_recipients` json;--> statement-breakpoint
ALTER TABLE `news` ADD `file_id` int;--> statement-breakpoint
ALTER TABLE `news` ADD CONSTRAINT `news_file_id_files_id_fk` FOREIGN KEY (`file_id`) REFERENCES `files`(`id`) ON DELETE set null ON UPDATE no action;