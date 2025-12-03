CREATE TABLE `invoice_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(255) NOT NULL,
	`description` text,
	`conditions` text NOT NULL,
	`actions` text NOT NULL,
	`priority` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoice_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`commercial_user_id` int,
	`invoice_number` varchar(50),
	`prefix` varchar(20),
	`status` varchar(50) NOT NULL DEFAULT 'draft',
	`provider` varchar(50),
	`subtotal_amount` decimal(12,2),
	`tax_amount` decimal(12,2),
	`total_amount` decimal(12,2) NOT NULL,
	`issue_date` date NOT NULL,
	`due_date` date,
	`sent_at` timestamp,
	`paid_at` timestamp,
	`provider_invoice_id` varchar(255),
	`provider_response` json,
	`customer_name` varchar(255),
	`customer_identification` varchar(100),
	`customer_email` varchar(255),
	`notes` text,
	`internal_notes` text,
	`data` json,
	`error_message` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoice_meta` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoice_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`value` text,
	`visible` tinyint NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoice_meta_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoice_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoice_id` int NOT NULL,
	`sku` varchar(100),
	`description` text NOT NULL,
	`quantity` decimal(10,2) NOT NULL,
	`unit_price` decimal(12,2) NOT NULL,
	`original_price` decimal(12,2),
	`discount_rate` decimal(5,2),
	`discount_amount` decimal(12,2),
	`subtotal` decimal(12,2) NOT NULL,
	`tax_amount` decimal(12,2),
	`total` decimal(12,2) NOT NULL,
	`tax_category` varchar(50),
	`tax_rate` decimal(5,2),
	`measuring_unit` varchar(50),
	`taxes` json,
	`retentions` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoice_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `invoice_rules` ADD CONSTRAINT `invoice_rules_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_commercial_user_id_commercial_users_id_fk` FOREIGN KEY (`commercial_user_id`) REFERENCES `commercial_users`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `invoice_meta` ADD CONSTRAINT `invoice_meta_invoice_id_invoices_id_fk` FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `invoice_items` ADD CONSTRAINT `invoice_items_invoice_id_invoices_id_fk` FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE cascade ON UPDATE cascade;