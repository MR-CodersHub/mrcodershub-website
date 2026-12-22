-- MR Coders Hub CMS schema (MySQL 5.7+/MariaDB 10.3+). Generated from app/schema.php.
-- Tables use the prefix mrch_ (change it with search and replace if you want another).

CREATE TABLE IF NOT EXISTS `mrch_admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NULL,
  `email` VARCHAR(190) NULL,
  `password_hash` VARCHAR(255) NULL,
  `role` VARCHAR(20) NOT NULL DEFAULT 'editor',
  `status` VARCHAR(12) NOT NULL DEFAULT 'active',
  `last_login_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_login_attempts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `ip` VARCHAR(64) NULL,
  `email` VARCHAR(190) NULL,
  `success` TINYINT NOT NULL DEFAULT 0,
  `attempted_at` DATETIME NULL,
  KEY `ix_login_attempts_ip_attempted_at` (`ip`,`attempted_at`),
  KEY `ix_login_attempts_email_attempted_at` (`email`,`attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_projects` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(160) NULL,
  `name` VARCHAR(190) NULL,
  `description` TEXT NULL,
  `category` VARCHAR(120) NULL,
  `thumbnail` VARCHAR(255) NULL,
  `gallery` MEDIUMTEXT NULL,
  `technologies` MEDIUMTEXT NULL,
  `client_name` VARCHAR(190) NULL,
  `project_url` VARCHAR(255) NULL,
  `featured` TINYINT NOT NULL DEFAULT 0,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_projects_slug` (`slug`),
  KEY `ix_projects_status_sort_order` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_services` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(160) NULL,
  `title` VARCHAR(190) NULL,
  `category` VARCHAR(60) NULL,
  `description` TEXT NULL,
  `icon` VARCHAR(30) NULL,
  `image` VARCHAR(255) NULL,
  `gallery` MEDIUMTEXT NULL,
  `headline` VARCHAR(255) NULL,
  `intro` TEXT NULL,
  `highlights` MEDIUMTEXT NULL,
  `result` MEDIUMTEXT NULL,
  `features` MEDIUMTEXT NULL,
  `details` MEDIUMTEXT NULL,
  `faq` MEDIUMTEXT NULL,
  `clients` MEDIUMTEXT NULL,
  `form_options` MEDIUMTEXT NULL,
  `seo_title` VARCHAR(190) NULL,
  `meta_description` VARCHAR(320) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_services_slug` (`slug`),
  KEY `ix_services_status_sort_order` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_blogs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(160) NULL,
  `title` VARCHAR(255) NULL,
  `author` VARCHAR(120) NULL,
  `category` VARCHAR(120) NULL,
  `featured_image` VARCHAR(255) NULL,
  `excerpt` TEXT NULL,
  `content` MEDIUMTEXT NULL,
  `tags` MEDIUMTEXT NULL,
  `seo_title` VARCHAR(190) NULL,
  `meta_description` VARCHAR(320) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_blogs_slug` (`slug`),
  KEY `ix_blogs_status_published_at` (`status`,`published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_courses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(160) NULL,
  `name` VARCHAR(190) NULL,
  `description` TEXT NULL,
  `duration` VARCHAR(80) NULL,
  `fees` VARCHAR(80) NULL,
  `syllabus` MEDIUMTEXT NULL,
  `image` VARCHAR(255) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_courses_slug` (`slug`),
  KEY `ix_courses_status_sort_order` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_clients` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(190) NULL,
  `logo` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `website_url` VARCHAR(255) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  KEY `ix_clients_status_sort_order` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_testimonials` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `customer_name` VARCHAR(120) NULL,
  `designation` VARCHAR(120) NULL,
  `company` VARCHAR(160) NULL,
  `review` TEXT NULL,
  `rating` TINYINT NOT NULL DEFAULT 5,
  `photo` VARCHAR(255) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'draft',
  `published_at` DATETIME NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  KEY `ix_testimonials_status_sort_order` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_media` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `path` VARCHAR(255) NULL,
  `original_name` VARCHAR(255) NULL,
  `mime` VARCHAR(80) NULL,
  `size` INT NULL,
  `width` INT NULL,
  `height` INT NULL,
  `alt_text` VARCHAR(255) NULL,
  `folder` VARCHAR(80) NOT NULL DEFAULT 'general',
  `uploaded_by` INT NULL,
  `created_at` DATETIME NULL,
  UNIQUE KEY `uq_media_path` (`path`),
  KEY `ix_media_folder_created_at` (`folder`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_homepage_sections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `section_key` VARCHAR(60) NULL,
  `data` MEDIUMTEXT NULL,
  `updated_by` INT NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_homepage_sections_section_key` (`section_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `setting_key` VARCHAR(80) NULL,
  `value` TEXT NULL,
  `updated_by` INT NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_settings_setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `type` VARCHAR(20) NOT NULL DEFAULT 'business',
  `subject` VARCHAR(190) NULL,
  `page` VARCHAR(190) NULL,
  `name` VARCHAR(120) NULL,
  `phone` VARCHAR(40) NULL,
  `email` VARCHAR(190) NULL,
  `message` MEDIUMTEXT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'new',
  `notes` TEXT NULL,
  `ip` VARCHAR(64) NULL,
  `user_agent` VARCHAR(255) NULL,
  `handled_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  KEY `ix_enquiries_status_created_at` (`status`,`created_at`),
  KEY `ix_enquiries_ip_created_at` (`ip`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_page_seo` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `path` VARCHAR(160) NULL,
  `title` VARCHAR(190) NULL,
  `description` VARCHAR(320) NULL,
  `og_image` VARCHAR(255) NULL,
  `noindex` TINYINT NOT NULL DEFAULT 0,
  `updated_by` INT NULL,
  `updated_at` DATETIME NULL,
  UNIQUE KEY `uq_page_seo_path` (`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_themes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(190) NULL,
  `description` TEXT NULL,
  `occasion` VARCHAR(60) NULL,
  `thumbnail` VARCHAR(255) NULL,
  `config` MEDIUMTEXT NULL,
  `mode` VARCHAR(12) NOT NULL DEFAULT 'off',
  `starts_at` DATETIME NULL,
  `ends_at` DATETIME NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  KEY `ix_themes_mode_starts_at` (`mode`,`starts_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mrch_activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `admin_id` INT NULL,
  `admin_name` VARCHAR(120) NULL,
  `action` VARCHAR(40) NULL,
  `module` VARCHAR(40) NULL,
  `item_id` INT NULL,
  `item_title` VARCHAR(255) NULL,
  `ip` VARCHAR(64) NULL,
  `created_at` DATETIME NULL,
  KEY `ix_activity_logs_created_at` (`created_at`),
  KEY `ix_activity_logs_module_item_id` (`module`,`item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
