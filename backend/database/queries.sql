-- =====================================================
-- ALUMNI DIRECTORY QUERIES
-- Sample queries for the new database architecture
-- =====================================================

-- ----------------------------------------------------
-- 1. VIEW ALL ALUMNI WITH USER INFO
-- ----------------------------------------------------
SELECT
  u.id AS user_id,
  u.name,
  u.email,
  u.is_active,
  a.company,
  a.designation,
  a.years_of_experience,
  a.place,
  a.specialization,
  a.passout_year
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
ORDER BY u.name ASC;

-- ----------------------------------------------------
-- 2. FILTER ALUMNI BY COMPANY
-- ----------------------------------------------------
SELECT
  u.name,
  u.email,
  a.company,
  a.designation,
  a.years_of_experience
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
  AND a.company LIKE '%Tech%'
ORDER BY u.name;

-- ----------------------------------------------------
-- 3. FILTER ALUMNI BY SPECIALIZATION
-- ----------------------------------------------------
SELECT
  u.name,
  u.email,
  a.company,
  a.specialization,
  a.years_of_experience
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
  AND a.specialization LIKE '%Full Stack%'
ORDER BY a.years_of_experience DESC;

-- ----------------------------------------------------
-- 4. FILTER ALUMNI BY PASSOUT YEAR
-- ----------------------------------------------------
SELECT
  u.name,
  u.email,
  a.company,
  a.designation,
  a.passout_year
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE a.passout_year >= 2020
ORDER BY a.passout_year DESC;

-- ----------------------------------------------------
-- 5. GET ALUMNI WITH MOST EXPERIENCE
-- ----------------------------------------------------
SELECT
  u.name,
  u.email,
  a.company,
  a.designation,
  a.years_of_experience
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
ORDER BY a.years_of_experience DESC
LIMIT 10;

-- ----------------------------------------------------
-- 6. COUNT ALUMNI BY COMPANY
-- ----------------------------------------------------
SELECT
  a.company,
  COUNT(*) AS alumni_count
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
  AND a.company IS NOT NULL
GROUP BY a.company
ORDER BY alumni_count DESC;

-- ----------------------------------------------------
-- 7. COUNT ALUMNI BY PASSOUT YEAR
-- ----------------------------------------------------
SELECT
  a.passout_year,
  COUNT(*) AS alumni_count
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
  AND a.passout_year IS NOT NULL
GROUP BY a.passout_year
ORDER BY a.passout_year DESC;

-- ----------------------------------------------------
-- 8. SEARCH ALUMNI BY NAME OR EMAIL
-- ----------------------------------------------------
SELECT
  u.name,
  u.email,
  a.company,
  a.designation,
  a.specialization
FROM alumni a
JOIN users u ON a.user_id = u.id
WHERE u.is_active = 1
  AND (u.name LIKE '%John%' OR u.email LIKE '%john%')
ORDER BY u.name;

-- ----------------------------------------------------
-- 9. GET FULL STUDENT PROFILE (NEW ARCHITECTURE)
-- ----------------------------------------------------
SELECT
  u.id,
  u.name,
  u.email,
  u.role,
  s.department,
  s.phone,
  s.area_of_interest,
  s.specialization,
  s.passout_year,
  s.linkedin,
  s.resume
FROM students s
JOIN users u ON s.user_id = u.id
WHERE u.id = 1; -- Replace with actual user ID

-- ----------------------------------------------------
-- 10. GET ALL MENTORSHIP REQUESTS WITH NAMES
-- ----------------------------------------------------
SELECT
  mr.id,
  mr.status,
  mr.message,
  mr.created_at,
  student.name AS student_name,
  student.email AS student_email,
  alumni.name AS alumni_name,
  alumni.email AS alumni_email
FROM mentorship_requests mr
JOIN users student ON mr.student_id = student.id
JOIN users alumni ON mr.alumni_id = alumni.id
ORDER BY mr.created_at DESC;

-- ----------------------------------------------------
-- 11. INSERT SAMPLE ALUMNI (for testing)
-- ----------------------------------------------------
-- First, create a user
INSERT INTO users (name, email, password, role, is_verified, is_active)
VALUES ('John Doe', 'john.doe@alumni.com', '$2b$10$hashedpassword', 'alumni', 1, 1);

-- Then, create alumni profile (use the user_id from above)
INSERT INTO alumni (user_id, company, designation, years_of_experience, place, specialization, passout_year)
VALUES (LAST_INSERT_ID(), 'Tech Corp', 'Senior Developer', 5, 'New York', 'Full Stack Development', 2019);

-- ----------------------------------------------------
-- 12. INSERT SAMPLE STUDENT (for testing)
-- ----------------------------------------------------
-- First, create a user
INSERT INTO users (name, email, password, role, is_verified, is_active)
VALUES ('Jane Smith', 'jane.smith@student.com', '$2b$10$hashedpassword', 'student', 1, 1);

-- Then, create student profile
INSERT INTO students (user_id, department, phone, area_of_interest, specialization, passout_year, linkedin, resume)
VALUES (LAST_INSERT_ID(), 'Computer Science', '+1-555-0001', 'Web Development', 'React & Node.js', 2024, 'https://linkedin.com/in/janesmith', 'resume.pdf');

-- ----------------------------------------------------
-- 13. INSERT SAMPLE ADMIN (for testing)
-- ----------------------------------------------------
-- First, create a user
INSERT INTO users (name, email, password, role, is_verified, is_active)
VALUES ('Admin User', 'admin@portal.com', '$2b$10$hashedpassword', 'admin', 1, 1);

-- Then, create admin profile
INSERT INTO admins (user_id, admin_role)
VALUES (LAST_INSERT_ID(), 'Super Admin');
