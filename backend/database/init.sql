-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `hrms_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Create user if not exists
CREATE USER IF NOT EXISTS 'hrms_user'@'%' IDENTIFIED BY 'hrms_password';

-- Grant full privileges on the database
GRANT ALL PRIVILEGES ON `hrms_db`.* TO 'hrms_user'@'%';

-- Apply privilege changes
FLUSH PRIVILEGES;
