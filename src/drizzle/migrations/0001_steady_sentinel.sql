ALTER TABLE `notification_reads` MODIFY COLUMN `read_at` datetime NOT NULL DEFAULT '2025-10-09 20:02:50.727';--> statement-breakpoint
ALTER TABLE `expenses` ADD `church_id` int;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;