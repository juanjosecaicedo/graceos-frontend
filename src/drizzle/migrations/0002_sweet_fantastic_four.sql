ALTER TABLE `notification_reads` MODIFY COLUMN `read_at` datetime NOT NULL DEFAULT '2025-10-09 23:50:55.418';--> statement-breakpoint
ALTER TABLE `donation_campaigns` ADD `church_id` int;--> statement-breakpoint
ALTER TABLE `donation_campaigns` ADD CONSTRAINT `donation_campaigns_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;