-- db/setup-user.sql
-- Run this ONCE in MySQL Workbench (you are already logged in as root there).
-- It creates a fresh database for the LIC app and a dedicated app user with a
-- password we choose, so the app never needs the root password.
--
-- Workbench: open a Query tab, paste this whole file, click the ⚡ (Execute all).

CREATE DATABASE IF NOT EXISTS lic_agent
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'lic_user'@'localhost' IDENTIFIED BY 'LicApp@123';
CREATE USER IF NOT EXISTS 'lic_user'@'127.0.0.1' IDENTIFIED BY 'LicApp@123';

GRANT ALL PRIVILEGES ON lic_agent.* TO 'lic_user'@'localhost';
GRANT ALL PRIVILEGES ON lic_agent.* TO 'lic_user'@'127.0.0.1';

FLUSH PRIVILEGES;
