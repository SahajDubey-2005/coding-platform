/**
 * MySQL Database Schema for CP Platform
 * 
 * Tables:
 * 1. users - User authentication
 * 2. problems - Coding problems
 * 3. test_cases - Problem test cases
 * 4. submissions - User submissions
 * 5. replay_sessions - Code replay data
 * 6. replay_steps - Individual execution steps
 * 7. battles - 1v1 battle records
 * 8. battle_participants - Battle participant details
 * 9. teams - Team information
 * 10. team_members - Team membership
 * 11. team_contests - Team-based contests
 * 12. team_scores - Team contest scores
 * 13. interview_sessions - Interview mode sessions
 * 14. interview_reports - Interview performance reports
 * 15. offline_sync_log - Offline data synchronization
 */

-- Create database
CREATE DATABASE IF NOT EXISTS cp_platform;
USE cp_platform;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100),
  avatar_url VARCHAR(255),
  bio TEXT,
  rating INT DEFAULT 800,
  rank INT DEFAULT 0,
  problems_solved INT DEFAULT 0,
  submission_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  otp VARCHAR(6) NULL,
  otp_expiry DATETIME NULL,

  INDEX idx_email (email),
  INDEX idx_username (username),
  INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Problems Table
CREATE TABLE IF NOT EXISTS problems (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT NOT NULL,
  difficulty ENUM('EASY', 'MEDIUM', 'HARD') DEFAULT 'MEDIUM',
  topic VARCHAR(50),
  tags JSON,
  time_limit INT DEFAULT 1000,
  memory_limit INT DEFAULT 256,
  accepted_count INT DEFAULT 0,
  submission_count INT DEFAULT 0,
  author_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (author_id) REFERENCES users(id),
  INDEX idx_difficulty (difficulty),
  INDEX idx_topic (topic)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Test Cases Table
CREATE TABLE IF NOT EXISTS test_cases (
  id INT PRIMARY KEY AUTO_INCREMENT,
  problem_id INT NOT NULL,
  input_data LONGTEXT NOT NULL,
  expected_output LONGTEXT NOT NULL,
  is_hidden BOOLEAN DEFAULT FALSE,
  display_order INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
  INDEX idx_problem_id (problem_id),
  UNIQUE KEY unique_test_case (problem_id, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Submissions Table
CREATE TABLE IF NOT EXISTS submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  problem_id INT NOT NULL,
  code LONGTEXT NOT NULL,
  language VARCHAR(20) NOT NULL,
  status ENUM('PENDING', 'ACCEPTED', 'WRONG_ANSWER', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'COMPILATION_ERROR', 'MEMORY_LIMIT_EXCEEDED') DEFAULT 'PENDING',
  verdict VARCHAR(50),
  execution_time INT,
  memory_used INT,
  code_size INT,
  compression_score INT,
  test_cases_passed INT,
  test_cases_total INT,
  output TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_problem_id (problem_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Replay Sessions Table
CREATE TABLE IF NOT EXISTS replay_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  submission_id INT NOT NULL,
  user_id INT NOT NULL,
  problem_id INT NOT NULL,
  language VARCHAR(20),
  total_steps INT,
  execution_time INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
  INDEX idx_submission_id (submission_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Replay Steps Table
CREATE TABLE IF NOT EXISTS replay_steps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  replay_session_id INT NOT NULL,
  step_number INT NOT NULL,
  line_number INT,
  variables JSON,
  output TEXT,
  state_dump JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (replay_session_id) REFERENCES replay_sessions(id) ON DELETE CASCADE,
  INDEX idx_replay_session_id (replay_session_id),
  UNIQUE KEY unique_step (replay_session_id, step_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Battles Table
CREATE TABLE IF NOT EXISTS battles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  problem_id INT NOT NULL,
  status ENUM('WAITING', 'IN_PROGRESS', 'COMPLETED') DEFAULT 'WAITING',
  duration INT DEFAULT 300,
  winner_id INT,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (problem_id) REFERENCES problems(id),
  FOREIGN KEY (winner_id) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_problem_id (problem_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Battle Participants Table
CREATE TABLE IF NOT EXISTS battle_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  battle_id INT NOT NULL,
  user_id INT NOT NULL,
  submission_id INT,
  submission_time INT,
  status ENUM('WAITING', 'SUBMITTED', 'WON', 'LOST') DEFAULT 'WAITING',
  is_winner BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (battle_id) REFERENCES battles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (submission_id) REFERENCES submissions(id),
  UNIQUE KEY unique_participant (battle_id, user_id),
  INDEX idx_battle_id (battle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Teams Table
CREATE TABLE IF NOT EXISTS teams (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  owner_id INT NOT NULL,
  logo_url VARCHAR(255),
  is_public BOOLEAN DEFAULT TRUE,
  member_count INT DEFAULT 1,
  score INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (owner_id) REFERENCES users(id),
  INDEX idx_owner_id (owner_id),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Team Members Table
CREATE TABLE IF NOT EXISTS team_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  team_id INT NOT NULL,
  user_id INT NOT NULL,
  role ENUM('OWNER', 'ADMIN', 'MEMBER') DEFAULT 'MEMBER',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_membership (team_id, user_id),
  INDEX idx_team_id (team_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Team Contests Table
CREATE TABLE IF NOT EXISTS team_contests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  problems JSON,
  status ENUM('UPCOMING', 'ACTIVE', 'ENDED') DEFAULT 'UPCOMING',
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  duration INT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_start_time (start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Team Scores Table
CREATE TABLE IF NOT EXISTS team_scores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  contest_id INT NOT NULL,
  team_id INT NOT NULL,
  total_score INT DEFAULT 0,
  problems_solved INT DEFAULT 0,
  rank INT,
  last_submission_time TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (contest_id) REFERENCES team_contests(id) ON DELETE CASCADE,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE KEY unique_team_contest (contest_id, team_id),
  INDEX idx_contest_id (contest_id),
  INDEX idx_rank (rank)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Interview Sessions Table
CREATE TABLE IF NOT EXISTS interview_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  status ENUM('ACTIVE', 'COMPLETED', 'ABANDONED') DEFAULT 'ACTIVE',
  duration INT DEFAULT 1800,
  problems_assigned JSON,
  current_problem_index INT DEFAULT 0,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Interview Reports Table
CREATE TABLE IF NOT EXISTS interview_reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  interview_session_id INT NOT NULL,
  user_id INT NOT NULL,
  total_problems INT,
  problems_solved INT,
  total_time INT,
  average_time_per_problem INT,
  accuracy DECIMAL(5, 2),
  performance_summary JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (interview_session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Offline Sync Log Table
CREATE TABLE IF NOT EXISTS offline_sync_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  submission_id INT,
  action VARCHAR(50),
  local_timestamp TIMESTAMP,
  server_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sync_status ENUM('PENDING', 'SYNCED', 'CONFLICT') DEFAULT 'PENDING',
  conflict_data JSON,
  
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (submission_id) REFERENCES submissions(id),
  INDEX idx_user_id (user_id),
  INDEX idx_sync_status (sync_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
