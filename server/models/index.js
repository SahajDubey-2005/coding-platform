import { query } from '../config/database.js';

/**
 * User Model
 * Handles all user-related database operations
 */

export const User = {
  /**
   * Find user by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL', [id]);
    return results[0] || null;
  },

  /**
   * Find user by email
   */
  findByEmail: async (email) => {
    const results = await query('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', [email]);
    return results[0] || null;
  },

  /**
   * Find user by username
   */
  findByUsername: async (username) => {
    const results = await query('SELECT * FROM users WHERE username = ? AND deleted_at IS NULL', [username]);
    return results[0] || null;
  },

  /**
   * Create new user (optionally with otp, otp_expiry for email verification)
   */
  create: async (userData) => {
    const { username, email, password_hash, display_name, otp, otp_expiry } = userData;
    const result = await query(
      `INSERT INTO users (username, email, password_hash, display_name, otp, otp_expiry)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [username, email, password_hash, display_name || username, otp || null, otp_expiry || null]
    );
    return result.insertId;
  },

  /**
   * Set user as verified and clear OTP
   */
  setVerifiedAndClearOtp: async (userId) => {
    await query(
      'UPDATE users SET is_verified = TRUE, otp = NULL, otp_expiry = NULL WHERE id = ?',
      [userId]
    );
    return User.findById(userId);
  },

  /**
   * Update user
   */
  update: async (id, userData) => {
    const fields = Object.keys(userData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(userData);
    await query(`UPDATE users SET ${fields} WHERE id = ?`, [...values, id]);
    return User.findById(id);
  },

  /**
   * Get user statistics
   */
  getStats: async (id) => {
    const results = await query(
      `SELECT 
        id, username, email, rating, rank, problems_solved, submission_count
       FROM users WHERE id = ?`,
      [id]
    );
    return results[0] || null;
  },

  /**
   * Get leaderboard (top users by rating)
   */
  getLeaderboard: async (limit = 100, offset = 0) => {
    return await query(
      `SELECT 
        id, username, display_name, avatar_url, rating, rank, problems_solved
       FROM users 
       WHERE deleted_at IS NULL
       ORDER BY rating DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  },
};

/**
 * Problem Model
 */
export const Problem = {
  /**
   * Find problem by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM problems WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Get all problems with pagination
   */
  getAll: async (limit = 20, offset = 0, filters = {}) => {
  let sql =
    'SELECT id, title, difficulty, topic, tags, accepted_count, submission_count FROM problems WHERE 1=1';
  const params = [];

  if (filters.difficulty) {
    sql += ' AND difficulty = ?';
    params.push(filters.difficulty);
  }

  if (filters.topic) {
    sql += ' AND topic = ?';
    params.push(filters.topic);
  }

  if (filters.search) {
    sql += ' AND title LIKE ?';
    params.push(`%${filters.search}%`);
  }

  // ✅ SAFE LIMIT OFFSET FIX
  const safeLimit = Number.isInteger(limit) ? limit : 20;
  const safeOffset = Number.isInteger(offset) ? offset : 0;

  sql += ` LIMIT ${safeLimit} OFFSET ${safeOffset}`;

  return await query(sql, params);
},

  /**
   * Create problem
   */
  create: async (problemData) => {
    const { title, description, difficulty, topic, tags, time_limit, memory_limit, author_id } = problemData;
    const result = await query(
      `INSERT INTO problems (title, description, difficulty, topic, tags, time_limit, memory_limit, author_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, difficulty, topic, JSON.stringify(tags), time_limit, memory_limit, author_id]
    );
    return result.insertId;
  },

  /**
   * Update problem statistics
   */
  updateStats: async (id, { accepted, submitted }) => {
    await query(
      'UPDATE problems SET accepted_count = accepted_count + ?, submission_count = submission_count + ? WHERE id = ?',
      [accepted ? 1 : 0, submitted ? 1 : 0, id]
    );
  },
};

/**
 * Submission Model
 */
export const Submission = {
  /**
   * Create submission
   */
  create: async (submissionData) => {
    const {
      user_id, problem_id, code, language, status, execution_time, memory_used,
      code_size, compression_score, test_cases_passed, test_cases_total, output, error_message
    } = submissionData;

    const result = await query(
      `INSERT INTO submissions 
       (user_id, problem_id, code, language, status, execution_time, memory_used, code_size, 
        compression_score, test_cases_passed, test_cases_total, output, error_message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id, problem_id, code, language, status, execution_time, memory_used,
        code_size, compression_score, test_cases_passed, test_cases_total, output, error_message
      ]
    );
    return result.insertId;
  },

  /**
   * Find submission by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM submissions WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Get user submissions for a problem
   */
  getUserSubmissions: async (userId, problemId, limit = 10) => {
    return await query(
      `SELECT id, status, execution_time, memory_used, code_size, compression_score, created_at
       FROM submissions 
       WHERE user_id = ? AND problem_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, problemId, limit]
    );
  },

  /**
   * Get best submissions for a problem (for comparison)
   */
  getBestSubmissions: async (problemId, limit = 3) => {
    return await query(
      `SELECT 
        s.id, s.user_id, s.code, s.language, s.execution_time, s.memory_used, s.code_size,
        u.username
       FROM submissions s
       JOIN users u ON s.user_id = u.id
       WHERE s.problem_id = ? AND s.status = 'ACCEPTED'
       ORDER BY 
         s.execution_time ASC,
         s.memory_used ASC,
         s.code_size ASC
       LIMIT ?`,
      [problemId, limit]
    );
  },

  /**
   * Update submission (after execution)
   */
  update: async (id, updateData) => {
    const fields = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updateData);
    await query(`UPDATE submissions SET ${fields}, updated_at = NOW() WHERE id = ?`, [...values, id]);
    return Submission.findById(id);
  },
};

/**
 * TestCase Model
 */
export const TestCase = {
  /**
   * Get all test cases for a problem
   */
  getByProblemId: async (problemId, hideHidden = true) => {
    let sql = 'SELECT id, input_data, expected_output, is_hidden FROM test_cases WHERE problem_id = ?';
    const params = [problemId];

    if (hideHidden) {
      sql += ' AND is_hidden = FALSE';
    }

    sql += ' ORDER BY display_order ASC';
    return await query(sql, params);
  },

  /**
   * Get test case by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM test_cases WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Create test case
   */
  create: async (testCaseData) => {
    const { problem_id, input_data, expected_output, is_hidden, display_order } = testCaseData;
    const result = await query(
      'INSERT INTO test_cases (problem_id, input_data, expected_output, is_hidden, display_order) VALUES (?, ?, ?, ?, ?)',
      [problem_id, input_data, expected_output, is_hidden || false, display_order]
    );
    return result.insertId;
  },
};

export default { User, Problem, Submission, TestCase };
