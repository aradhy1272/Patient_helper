-- MediConnect MySQL schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS mediconnect
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mediconnect;

CREATE TABLE IF NOT EXISTS users (
  email VARCHAR(255) NOT NULL,
  role ENUM('patient', 'doctor') NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (email)
);

CREATE TABLE IF NOT EXISTS patient_details (
  id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  dob DATE NULL,
  gender VARCHAR(50) NULL,
  contact_no VARCHAR(20) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_patient_details_email (email),
  CONSTRAINT fk_patient_details_user
    FOREIGN KEY (email) REFERENCES users (email)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS doctor_details (
  id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  dob DATE NULL,
  gender VARCHAR(50) NULL,
  contact_no VARCHAR(20) NULL,
  registration_no VARCHAR(100) NULL,
  qualification VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_doctor_details_email (email),
  CONSTRAINT fk_doctor_details_user
    FOREIGN KEY (email) REFERENCES users (email)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patient_reports (
  pr_id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  report JSON NOT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (pr_id),
  KEY idx_patient_reports_email (email),
  CONSTRAINT fk_patient_reports_user
    FOREIGN KEY (email) REFERENCES users (email)
    ON DELETE CASCADE
);
