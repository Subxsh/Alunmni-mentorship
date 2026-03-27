/**
 * SQL Schema for Alumni Portal Database
 * Execute this script to create all tables
 */

-- Drop existing database if it exists
DROP DATABASE IF EXISTS alumni_portal;

-- Create database
CREATE DATABASE alumni_portal;
USE alumni_portal;

-- =====================================================
-- 1. CENTRAL USERS TABLE (AUTHENTICATION)
-- =====================================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'alumni', 'admin') NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_email (email),
  INDEX idx_created_at (created_at)
);

-- =====================================================
-- 2. STUDENTS TABLE
-- =====================================================
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  department VARCHAR(100),
  phone VARCHAR(20),
  area_of_interest VARCHAR(255),
  specialization VARCHAR(255),
  passout_year INT,
  linkedin VARCHAR(255),
  resume VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_department (department),
  INDEX idx_passout_year (passout_year)
);

-- =====================================================
-- 3. ALUMNI TABLE
-- =====================================================
CREATE TABLE alumni (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company VARCHAR(150),
  designation VARCHAR(150),
  years_of_experience INT DEFAULT 0,
  place VARCHAR(100),
  specialization VARCHAR(255),
  passout_year INT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_company (company),
  INDEX idx_passout_year (passout_year)
);

-- =====================================================
-- 4. ADMINS TABLE
-- =====================================================
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  admin_role VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);

-- =====================================================
-- 5. MENTORSHIP REQUESTS TABLE
-- =====================================================
CREATE TABLE mentorship_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  alumni_id INT NOT NULL,
  status ENUM('pending', 'accepted', 'rejected', 'completed') DEFAULT 'pending',
  message TEXT,
  rejection_reason TEXT,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_student_id (student_id),
  INDEX idx_alumni_id (alumni_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  UNIQUE KEY unique_active_request (student_id, alumni_id)
);

-- =====================================================
-- 6. SESSIONS TABLE
-- =====================================================
CREATE TABLE sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  student_id INT NOT NULL,
  alumni_id INT NOT NULL,
  session_date DATETIME NOT NULL,
  duration_minutes INT DEFAULT 60,
  mode ENUM('video', 'audio', 'in-person', 'chat') DEFAULT 'video',
  status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
  meeting_link VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES mentorship_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_request_id (request_id),
  INDEX idx_student_id (student_id),
  INDEX idx_alumni_id (alumni_id),
  INDEX idx_status (status),
  INDEX idx_session_date (session_date),
  I=====================================================
-- 7. RESOURCES TABLE
-- =====================================================d_at (created_at)
);

-- Resources table
CREATE TABLE resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  uploaded_by INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_type VARCHAR(100),
  file_size BIGINT,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_uploaded_by (uploaded_by)
);=====================================================
-- 8. FEEDBACK TABLE
-- =====================================================
CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  from_user_id INT NOT NULL,
  to_user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comments TEXT,
  professionalism INT CHECK (professionalism BETWEEN 1 AND 5),
  knowledge INT CHECK (knowledge BETWEEN 1 AND 5),
  communication INT CHECK (communication BETWEEN 1 AND 5),
  timeliness INT CHECK (timeliness BETWEEN 1 AND 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_from_user_id (from_user_id),
  INDEX idx_to_user_id (to_user_id),
  INDEX idx_created_at (created_at),
  UNIQUE KEY unique_feedback (session_id, from_user_id, to_user_id)
);

-- =====================================================
-- 9. MESSAGES TABLE (CHAT FUNCTIONALITY)
-- =====================================================
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sender_id (sender_id),
  INDEX idx_receiver_id (receiver_id),
  INDEX idx_created_at (created_at),
  INDEX idx_conversation (sender_id, receiver_id, created_at)
);
