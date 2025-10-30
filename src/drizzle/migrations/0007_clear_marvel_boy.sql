CREATE TABLE `communication_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`type` enum('email','whatsapp'),
	`subject` varchar(150),
	`content` text,
	`entity_type` varchar(150),
	`locale` varchar(10) NOT NULL DEFAULT 'es',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `communication_templates_id` PRIMARY KEY(`id`)
);
