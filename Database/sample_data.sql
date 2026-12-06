-- Tuition Care - Sample Demonstration Data
-- Note: Run schema.sql before importing this file in phpMyAdmin / MySQL.
-- Password values below are placeholder hash strings for academic demo use only.
USE `tuition_care`;

-- 1. Insert Users (1 Admin, 3 Students, 4 Tutors)

INSERT INTO `users` (`user_id`, `name`, `email`, `password`, `role`) VALUES
  (1, 'System Administrator', 'admin@tuitioncare.edu', 'pbkdf2:sha256:demo_admin_hash_placeholder', 'admin'),
  (2, 'Ayesha Rahman', 'ayesha.student@example.com', 'pbkdf2:sha256:demo_student1_hash_placeholder', 'student'),
  (3, 'Tanvir Ahmed', 'tanvir.student@example.com', 'pbkdf2:sha256:demo_student2_hash_placeholder', 'student'),
  (4, 'Nusrat Jahan', 'nusrat.student@example.com', 'pbkdf2:sha256:demo_student3_hash_placeholder', 'student'),
  (5, 'Dr. Mahmudul Hasan', 'mahmudul.tutor@example.com', 'pbkdf2:sha256:demo_tutor1_hash_placeholder', 'tutor'),
  (6, 'Farhana Yasmin', 'farhana.tutor@example.com', 'pbkdf2:sha256:demo_tutor2_hash_placeholder', 'tutor'),
  (7, 'Rafiqul Islam', 'rafiqul.tutor@example.com', 'pbkdf2:sha256:demo_tutor3_hash_placeholder', 'tutor'),
  (8, 'Sadia Afrin', 'sadia.tutor@example.com', 'pbkdf2:sha256:demo_tutor4_hash_placeholder', 'tutor');

-- 2. Insert Admin
INSERT INTO `admin` (`admin_id`, `user_id`) VALUES
  (1, 1);
-- 3. Insert Students

INSERT INTO `students` (`student_id`, `user_id`, `class`, `institution`, `location`) VALUES
  (1, 2, 'Class 10 (SSC)', 'Uttara High School', 'Uttara, Dhaka'),
  (2, 3, 'HSC 1st Year', 'Notre Dame College', 'Motijheel, Dhaka'),
  (3, 4, 'O Level', 'Scholastica', 'Dhanmondi, Dhaka');

-- 4. Insert Tutors
INSERT INTO `tutors` (`tutor_id`, `user_id`, `qualification`, `experience`, `location`, `teaching_mode`, `monthly_fee`) VALUES
  (1, 5, 'MSc in Mathematics, Dhaka University', '6 years', 'Uttara, Dhaka', 'both', 6500.00),
  (2, 6, 'BSc in Physics, BUET', '4 years', 'Dhanmondi, Dhaka', 'offline', 7000.00),
  (3, 7, 'MA in English Literature, Jahangirnagar University', '5 years', 'Mirpur, Dhaka', 'online', 5000.00),
  (4, 8, 'BSc in Computer Science & Engineering', '3 years', 'Banani, Dhaka', 'both', 6000.00);

-- 5. Insert Subjects

INSERT INTO `subjects` (`subject_id`, `subject_name`) VALUES
  (1, 'Mathematics'),
  (2, 'Physics'),
  (3, 'Chemistry'),
  (4, 'English'),
  (5, 'Biology'),
  (6, 'Computer Science');

-- 6. Connect Tutors with Subjects (tutor_subjects)

INSERT INTO `tutor_subjects` (`tutor_id`, `subject_id`) VALUES
  (1, 1), -- Dr. Mahmudul Hasan -> Mathematics
  (1, 2), -- Dr. Mahmudul Hasan -> Physics
  (2, 2), -- Farhana Yasmin -> Physics
  (2, 3), -- Farhana Yasmin -> Chemistry
  (3, 4), -- Rafiqul Islam -> English
  (4, 1), -- Sadia Afrin -> Mathematics
  (4, 6); -- Sadia Afrin -> Computer Science

-- 7. Insert Tutor Requests (tutor_requests)

INSERT INTO `tutor_requests` (`request_id`, `student_id`, `tutor_id`, `subject_id`, `request_date`, `status`) VALUES
  (1, 1, 1, 1, '2026-03-01 10:30:00', 'accepted'),
  (2, 1, 3, 4, '2026-03-03 14:15:00', 'pending'),
  (3, 2, 2, 2, '2026-03-05 16:45:00', 'pending'),
  (4, 3, 4, 6, '2026-03-06 11:00:00', 'completed'),
  (5, 2, 1, 1, '2026-03-08 09:20:00', 'rejected');
