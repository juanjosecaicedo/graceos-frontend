RENAME TABLE `churchDistricts` TO `church_districts`;--> statement-breakpoint
ALTER TABLE `church_districts` DROP FOREIGN KEY `churchDistricts_district_id_districts_id_fk`;
--> statement-breakpoint
ALTER TABLE `church_districts` DROP FOREIGN KEY `churchDistricts_church_id_churches_id_fk`;
--> statement-breakpoint

ALTER TABLE `church_districts` ADD CONSTRAINT `church_districts_district_id_districts_id_fk` FOREIGN KEY (`district_id`) REFERENCES `districts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `church_districts` ADD CONSTRAINT `church_districts_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE no action;