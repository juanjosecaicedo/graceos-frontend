CREATE TABLE `commercial_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`document_type` enum('NIT','Cédula de ciudadanía','Cédula de extranjería','Pasaporte','Otro') NOT NULL,
	`document` varchar(150) NOT NULL,
	`name` varchar(150) NOT NULL,
	`commercial_name` varchar(150),
	`phone` varchar(150),
	`person_type` enum('Persona natural','Persona jurídica'),
	`business_partner_type` enum('Proveedor','Cliente','Proveedor y Cliente'),
	`sector` enum('Comercial','Industrial','Servicios','Otro'),
	`ciiu` varchar(150),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commercial_users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `commercial_users_contact_information` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commercial_user_id` int NOT NULL,
	`address` varchar(150) NOT NULL,
	`city` varchar(150) NOT NULL,
	`state` varchar(150) NOT NULL,
	`country` varchar(150) NOT NULL,
	`zip_code` varchar(150),
	`phone` varchar(150) NOT NULL,
	`phone2` varchar(150),
	`email` varchar(150) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commercial_users_contact_information_id` PRIMARY KEY(`id`),
	CONSTRAINT `commercial_users_contact_information_commercial_user_id_unique` UNIQUE(`commercial_user_id`)
);
--> statement-breakpoint
CREATE TABLE `responsibilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `responsibilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `commercial_users_responsibilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commercial_user_id` int NOT NULL,
	`responsibility_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `commercial_users_responsibilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `notification_reads` MODIFY COLUMN `read_at` datetime NOT NULL DEFAULT '2025-10-11 06:00:11.627';--> statement-breakpoint
ALTER TABLE `commercial_users_contact_information` ADD CONSTRAINT `cu_contact_cu_id_fk` FOREIGN KEY (`commercial_user_id`) REFERENCES `commercial_users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `commercial_users_responsibilities` ADD CONSTRAINT `users_responsibilities_commercial_user_id_commercial_users_id_fk` FOREIGN KEY (`commercial_user_id`) REFERENCES `commercial_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `commercial_users_responsibilities` ADD CONSTRAINT `users_responsibilities_responsibility_id_responsibilities_id_fk` FOREIGN KEY (`responsibility_id`) REFERENCES `responsibilities`(`id`) ON DELETE no action ON UPDATE no action;