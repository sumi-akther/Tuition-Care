
-- Tuition Care - Online Tutor Finding and Management System
-- Database Schema (MySQL / XAMPP / phpMyAdmin Compatible)


CREATE DATABASE IF NOT EXISTS `tuition_care`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `tuition_care`;

-- 1. users: Stores login credentials and roles for students, tutors, and admins

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('student', 'tutor', 'admin') NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 2. students: Stores profile details for users with role = 'student'

CREATE TABLE IF NOT EXISTS `students` (
  `student_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `class` VARCHAR(50) NOT NULL,
  `institution` VARCHAR(150) NOT NULL,
  `location` VARCHAR(150) NOT NULL,
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `uq_students_user_id` (`user_id`),
  CONSTRAINT `fk_students_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 3. tutors: Stores profile details for users with role = 'tutor'

CREATE TABLE IF NOT EXISTS `tutors` (
  `tutor_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `qualification` VARCHAR(150) NOT NULL,
  `experience` VARCHAR(100) NOT NULL,
  `location` VARCHAR(150) NOT NULL,
  `teaching_mode` ENUM('online', 'offline', 'both') NOT NULL DEFAULT 'both',
  `monthly_fee` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`tutor_id`),
  UNIQUE KEY `uq_tutors_user_id` (`user_id`),
  CONSTRAINT `fk_tutors_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 4. subjects: Master list of available tuition subjects

CREATE TABLE IF NOT EXISTS `subjects` (
  `subject_id` INT NOT NULL AUTO_INCREMENT,
  `subject_name` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`subject_id`),
  UNIQUE KEY `uq_subjects_name` (`subject_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. tutor_subjects: Many-to-many junction table linking tutors and subjects

CREATE TABLE IF NOT EXISTS `tutor_subjects` (
  `tutor_subject_id` INT NOT NULL AUTO_INCREMENT,
  `tutor_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  PRIMARY KEY (`tutor_subject_id`),
  UNIQUE KEY `uq_tutor_subject` (`tutor_id`, `subject_id`),
  KEY `idx_tutor_subjects_subject` (`subject_id`),
  CONSTRAINT `fk_tutor_subjects_tutor`
    FOREIGN KEY (`tutor_id`) REFERENCES `tutors` (`tutor_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_tutor_subjects_subject`
    FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. tutor_requests: Tuition requests sent by students to tutors for a subject

CREATE TABLE IF NOT EXISTS `tutor_requests` (
  `request_id` INT NOT NULL AUTO_INCREMENT,
  `student_id` INT NOT NULL,
  `tutor_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `request_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` ENUM('pending', 'accepted', 'rejected', 'completed') NOT NULL DEFAULT 'pending',
  PRIMARY KEY (`request_id`),
  KEY `idx_requests_student` (`student_id`),
  KEY `idx_requests_tutor` (`tutor_id`),
  KEY `idx_requests_subject` (`subject_id`),
  CONSTRAINT `fk_requests_student`
    FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_requests_tutor`
    FOREIGN KEY (`tutor_id`) REFERENCES `tutors` (`tutor_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_requests_subject`
    FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 7. admin: Stores system administrator accounts linked to users

CREATE TABLE IF NOT EXISTS `admin` (
  `admin_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  PRIMARY KEY (`admin_id`),
  UNIQUE KEY `uq_admin_user_id` (`user_id`),
  CONSTRAINT `fk_admin_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
