ALTER TABLE `communication_templates` MODIFY COLUMN `content` text NOT NULL;--> statement-breakpoint
ALTER TABLE `communication_templates` ADD `church_id` int;--> statement-breakpoint
ALTER TABLE `communication_templates` ADD CONSTRAINT `communication_templates_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;