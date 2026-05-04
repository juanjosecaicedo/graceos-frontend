CREATE TABLE `event_collection_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventCollection_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`price` decimal(12,2) NOT NULL,
	`stock` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `event_collection_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_collection_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventCollection_id` int NOT NULL,
	`member_id` int,
	`person_name` varchar(255),
	`amount` decimal(12,2) NOT NULL,
	`payment_date` datetime NOT NULL,
	`payment_method` varchar(50) DEFAULT 'cash',
	`status` varchar(50) DEFAULT 'completed',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `event_collection_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_collection_sales` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventCollection_id` int NOT NULL,
	`item_id` int NOT NULL,
	`member_id` int,
	`person_name` varchar(255),
	`quantity` int NOT NULL DEFAULT 1,
	`total_price` decimal(12,2) NOT NULL,
	`sale_date` datetime NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `event_collection_sales_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventCollections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`total_amount` decimal(12,2) NOT NULL,
	`allow_installments` boolean NOT NULL DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `eventCollections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_collection_meta` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventCollection_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`value` text,
	`visible` tinyint NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `event_collection_meta_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `event_collection_items` ADD CONSTRAINT `event_collection_items_eventCollection_id_eventCollections_id_fk` FOREIGN KEY (`eventCollection_id`) REFERENCES `eventCollections`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_payments` ADD CONSTRAINT `event_collection_payments_eventCollection_id_eventCollections_id_fk` FOREIGN KEY (`eventCollection_id`) REFERENCES `eventCollections`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_payments` ADD CONSTRAINT `event_collection_payments_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_sales` ADD CONSTRAINT `event_collection_sales_eventCollection_id_eventCollections_id_fk` FOREIGN KEY (`eventCollection_id`) REFERENCES `eventCollections`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_sales` ADD CONSTRAINT `event_collection_sales_item_id_event_collection_items_id_fk` FOREIGN KEY (`item_id`) REFERENCES `event_collection_items`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_sales` ADD CONSTRAINT `event_collection_sales_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventCollections` ADD CONSTRAINT `eventCollections_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_collection_meta` ADD CONSTRAINT `event_collection_meta_eventCollection_id_eventCollections_id_fk` FOREIGN KEY (`eventCollection_id`) REFERENCES `eventCollections`(`id`) ON DELETE cascade ON UPDATE no action;