CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`first_name` varchar(100),
	`last_name` varchar(100),
	`phone` varchar(20),
	`status` varchar(20) NOT NULL DEFAULT 'activo',
	`avatar` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`role_id` int NOT NULL,
	`notes` text,
	`password` varchar(255) NOT NULL,
	`request_new_password` boolean DEFAULT false,
	`is_global` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`system_role` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `roles_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `roles_permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`role_id` int,
	`permission` varchar(100) NOT NULL,
	`allowed` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roles_permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_role_permission` UNIQUE(`role_id`,`permission`)
);
--> statement-breakpoint
CREATE TABLE `notification_reads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`notification_id` int NOT NULL,
	`user_id` int NOT NULL,
	`read_at` datetime NOT NULL DEFAULT '2025-10-02 18:05:34.286',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notification_reads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(100) NOT NULL,
	`message` text NOT NULL,
	`type` varchar(20) NOT NULL,
	`priority` varchar(20) NOT NULL DEFAULT 'normal',
	`recipients` varchar(100) NOT NULL,
	`send_now` boolean NOT NULL DEFAULT true,
	`status` varchar(20) DEFAULT 'draft',
	`sent_at` datetime,
	`recipient_count` int DEFAULT 0,
	`created_by` int,
	`updated_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`title` varchar(150) NOT NULL,
	`description` text NOT NULL,
	`category` enum('culto','reunión','retiro','conferencia','taller','evento_especial','otro'),
	`start` datetime NOT NULL,
	`end` datetime NOT NULL,
	`location` varchar(100) NOT NULL,
	`expected_attendees` int,
	`status` varchar(100) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`document_type` enum('cedula','pasaporte','cedula_extranjeria','tarjeta_identidad','otro'),
	`document_number` varchar(50),
	`email` varchar(255),
	`phone` varchar(20),
	`address` text,
	`birth_date` date,
	`gender` enum('masculino','femenino','otro'),
	`marital_status` enum('soltero','casado','divorciado','viudo'),
	`membership_date` date NOT NULL,
	`baptized` boolean DEFAULT false,
	`baptism_date` date,
	`spiritual_level` varchar(50) NOT NULL,
	`is_pastor` boolean DEFAULT false,
	`is_employee` boolean DEFAULT false,
	`employee_id` varchar(50),
	`position` varchar(100),
	`department` varchar(100),
	`hire_date` date,
	`salary` decimal(10,2),
	`employment_status` enum('activo','inactivo','terminado','en_licencia'),
	`skills` text,
	`availability` text,
	`emergency_contact` text,
	`status` enum('activo','inactivo','transferido') DEFAULT 'activo',
	`notes` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `members_id` PRIMARY KEY(`id`),
	CONSTRAINT `members_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `member_teams` (
	`id` int AUTO_INCREMENT NOT NULL,
	`member_id` int NOT NULL,
	`team_id` int NOT NULL,
	`teamlead` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `member_teams_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_member_team` UNIQUE(`member_id`,`team_id`)
);
--> statement-breakpoint
CREATE TABLE `teams` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(100) NOT NULL,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`apk_download_url` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `teams_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `core_config_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`value` longtext NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `core_config_data_id` PRIMARY KEY(`id`),
	CONSTRAINT `core_config_data_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `income_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`description` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`visible` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `income_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `income_categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `incomes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`donor` varchar(150) DEFAULT '',
	`date` date NOT NULL,
	`category_id` int NOT NULL,
	`member_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `incomes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expense_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`description` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`visible` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expense_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `expense_categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`date` date NOT NULL,
	`category_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payment_methods` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`description` text,
	`active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payment_methods_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `donation_campaign_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`description` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`visible` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `donation_campaign_categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `donation_campaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`category_id` int NOT NULL,
	`name` varchar(150) NOT NULL,
	`description` text,
	`goal` decimal(10,2) NOT NULL,
	`start_date` date NOT NULL,
	`end_date` date NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `donation_campaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `donations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaign_id` int NOT NULL,
	`member_id` int,
	`date` date NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`donor` varchar(150) DEFAULT '',
	`note` text,
	`payment_method_id` int,
	`transaction_code` varchar(100),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `donations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inventory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`description` text,
	`code` varchar(100) NOT NULL,
	`category` varchar(100) NOT NULL,
	`condition` enum('nuevo','bueno','usado','reparado','dañado','fuera_servicio'),
	`location` varchar(100) NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`acquisition_value` float NOT NULL,
	`acquisition_date` date NOT NULL,
	`responsible_id` int,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inventory_id` PRIMARY KEY(`id`),
	CONSTRAINT `inventory_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `churches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parent_church_id` int,
	`name` varchar(255) NOT NULL,
	`type` varchar(50) NOT NULL,
	`address` text NOT NULL,
	`city` varchar(100) NOT NULL,
	`state` varchar(100),
	`phone` varchar(20),
	`email` varchar(255),
	`foundation_date` date NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'activa',
	`responsible_id` int,
	`assistant_id` int,
	`notes` text,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `churches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `news` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`title` varchar(150) NOT NULL,
	`content` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`visibility` enum('publico','privado','solo_lideres'),
	`date` date NOT NULL,
	`created_by` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `news_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `qr_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`content` text,
	`qr_code` text,
	`settings` json,
	`type` varchar(100) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `qr_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pastoral_agenda` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(150) NOT NULL,
	`type` varchar(100) NOT NULL,
	`person` varchar(100) NOT NULL,
	`location` varchar(150) NOT NULL,
	`priority` varchar(20) NOT NULL,
	`date` timestamp NOT NULL,
	`time` varchar(5) NOT NULL,
	`notes` text,
	`pastor_id` int,
	`status` varchar(20) DEFAULT 'programada',
	`is_recurring` boolean DEFAULT false,
	`send_reminder` boolean DEFAULT false,
	`privacy` varchar(20) DEFAULT 'publica',
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pastoral_agenda_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(150) NOT NULL,
	`type` varchar(100) NOT NULL,
	`person` varchar(100) NOT NULL,
	`location` varchar(150) NOT NULL,
	`priority` varchar(20) NOT NULL,
	`date` timestamp NOT NULL,
	`time` varchar(5) NOT NULL,
	`notes` text,
	`member_id` int,
	`pastor_id` int,
	`status` varchar(20) DEFAULT 'programada',
	`is_recurring` boolean DEFAULT false,
	`send_reminder` boolean DEFAULT false,
	`privacy` varchar(20) DEFAULT 'publica',
	`channel` varchar(20) DEFAULT 'presencial',
	`meeting_link` varchar(255),
	`reminder_at` timestamp,
	`color` varchar(20) NOT NULL DEFAULT '#3B82F6',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`name` varchar(150) NOT NULL,
	`day` int NOT NULL,
	`time` time NOT NULL,
	`description` text,
	`expected_attendees` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `services_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_service` UNIQUE(`name`,`time`,`day`,`church_id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`church_id` int,
	`action` varchar(100) NOT NULL,
	`entity` varchar(100) NOT NULL,
	`entity_id` varchar(100),
	`description` text,
	`metadata` json,
	`ip` varchar(45),
	`user_agent` varchar(255),
	`success` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `attendance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int,
	`service_id` int,
	`member_id` int NOT NULL,
	`status` varchar(15) NOT NULL DEFAULT 'present',
	`attendance_date` date NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `attendance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `course_enrollments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`course_id` int NOT NULL,
	`member_id` int NOT NULL,
	`enrolled_at` date NOT NULL,
	`status` enum('activo','completado','cancelado') DEFAULT 'activo',
	`completed_at` date,
	`progress` decimal(5,2) DEFAULT '0.00',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `course_enrollments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `course_lessons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`course_id` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`content` text,
	`order_index` int DEFAULT 1,
	`duration_minutes` int DEFAULT 0,
	`is_published` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `course_lessons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`church_id` int,
	`title` varchar(200) NOT NULL,
	`description` text,
	`level` enum('basico','intermedio','avanzado') DEFAULT 'basico',
	`status` enum('borrador','publicado','archivado') DEFAULT 'borrador',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `courses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lesson_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollment_id` int NOT NULL,
	`lesson_id` int NOT NULL,
	`completed` boolean DEFAULT false,
	`completed_at` date,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lesson_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resource_visibilities` (
	`resource_id` int NOT NULL,
	`church_id` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `resources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`type` varchar(20) NOT NULL,
	`category` varchar(100) NOT NULL,
	`author_name` varchar(255),
	`owner_church_id` int,
	`file_url` varchar(1024),
	`size_bytes` int NOT NULL DEFAULT 0,
	`downloads` int NOT NULL DEFAULT 0,
	`tags` json DEFAULT ('null'),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_churches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`church_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_churches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_roles_id_fk` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `roles_permissions` ADD CONSTRAINT `roles_permissions_role_id_roles_id_fk` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `notification_reads` ADD CONSTRAINT `notification_reads_notification_id_notifications_id_fk` FOREIGN KEY (`notification_id`) REFERENCES `notifications`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `notification_reads` ADD CONSTRAINT `notification_reads_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `member_teams` ADD CONSTRAINT `member_teams_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `member_teams` ADD CONSTRAINT `member_teams_team_id_teams_id_fk` FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `teams` ADD CONSTRAINT `teams_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `income_categories` ADD CONSTRAINT `income_categories_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `incomes` ADD CONSTRAINT `incomes_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `incomes` ADD CONSTRAINT `incomes_category_id_income_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `income_categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expense_categories` ADD CONSTRAINT `expense_categories_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_category_id_expense_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `expense_categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `donation_campaign_categories` ADD CONSTRAINT `donation_campaign_categories_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `donation_campaigns` ADD CONSTRAINT `fk_fundraising_campaigns_category_id` FOREIGN KEY (`category_id`) REFERENCES `donation_campaign_categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `donations` ADD CONSTRAINT `donations_campaign_id_donation_campaigns_id_fk` FOREIGN KEY (`campaign_id`) REFERENCES `donation_campaigns`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `donations` ADD CONSTRAINT `donations_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `donations` ADD CONSTRAINT `donations_payment_method_id_payment_methods_id_fk` FOREIGN KEY (`payment_method_id`) REFERENCES `payment_methods`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `inventory` ADD CONSTRAINT `inventory_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `inventory` ADD CONSTRAINT `inventory_responsible_id_members_id_fk` FOREIGN KEY (`responsible_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `churches` ADD CONSTRAINT `churches_responsible_id_members_id_fk` FOREIGN KEY (`responsible_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `churches` ADD CONSTRAINT `churches_assistant_id_members_id_fk` FOREIGN KEY (`assistant_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `churches` ADD CONSTRAINT `churches_parent_church_id_fkey` FOREIGN KEY (`parent_church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `news` ADD CONSTRAINT `news_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `news` ADD CONSTRAINT `news_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pastoral_agenda` ADD CONSTRAINT `pastoral_agenda_pastor_id_members_id_fk` FOREIGN KEY (`pastor_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_member_id_members_id_fk` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_pastor_id_members_id_fk` FOREIGN KEY (`pastor_id`) REFERENCES `members`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `services` ADD CONSTRAINT `services_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `attendance` ADD CONSTRAINT `attendance_service_id_services_id_fk` FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `resource_visibilities` ADD CONSTRAINT `resource_visibilities_resource_id_resources_id_fk` FOREIGN KEY (`resource_id`) REFERENCES `resources`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `resource_visibilities` ADD CONSTRAINT `resource_visibilities_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `resources` ADD CONSTRAINT `resources_owner_church_id_churches_id_fk` FOREIGN KEY (`owner_church_id`) REFERENCES `churches`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `user_churches` ADD CONSTRAINT `user_churches_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `user_churches` ADD CONSTRAINT `user_churches_church_id_churches_id_fk` FOREIGN KEY (`church_id`) REFERENCES `churches`(`id`) ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX `unique_notification_user` ON `notification_reads` (`notification_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `notification_reads_notification_idx` ON `notification_reads` (`notification_id`);--> statement-breakpoint
CREATE INDEX `notification_reads_user_idx` ON `notification_reads` (`user_id`);--> statement-breakpoint
CREATE INDEX `notifications_type_idx` ON `notifications` (`type`);--> statement-breakpoint
CREATE INDEX `notifications_priority_idx` ON `notifications` (`priority`);--> statement-breakpoint
CREATE INDEX `notifications_status_idx` ON `notifications` (`status`);--> statement-breakpoint
CREATE INDEX `notifications_recipients_idx` ON `notifications` (`recipients`);--> statement-breakpoint
CREATE INDEX `notifications_created_by_idx` ON `notifications` (`created_by`);--> statement-breakpoint
CREATE INDEX `notifications_sent_at_idx` ON `notifications` (`sent_at`);--> statement-breakpoint
CREATE INDEX `notifications_created_at_idx` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_rv_resource` ON `resource_visibilities` (`resource_id`);--> statement-breakpoint
CREATE INDEX `idx_rv_church` ON `resource_visibilities` (`church_id`);--> statement-breakpoint
CREATE INDEX `idx_resources_type` ON `resources` (`type`);--> statement-breakpoint
CREATE INDEX `idx_resources_category` ON `resources` (`category`);--> statement-breakpoint
CREATE INDEX `idx_resources_owner` ON `resources` (`owner_church_id`);
