import { query } from '../config/database.js';

/**
 * Advanced Features Models
 */

export const ReplaySession = {
  /**
   * Create replay session
   */
  create: async (sessionData) => {
    const { submission_id, user_id, problem_id, language, total_steps, execution_time } = sessionData;
    const result = await query(
      `INSERT INTO replay_sessions (submission_id, user_id, problem_id, language, total_steps, execution_time)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [submission_id, user_id, problem_id, language, total_steps, execution_time]
    );
    return result.insertId;
  },

  /**
   * Find by submission ID
   */
  findBySubmissionId: async (submissionId) => {
    const results = await query('SELECT * FROM replay_sessions WHERE submission_id = ?', [submissionId]);
    return results[0] || null;
  },

  /**
   * Get all steps for a replay session
   */
  getSteps: async (sessionId) => {
    return await query(
      'SELECT step_number, line_number, variables, output FROM replay_steps WHERE replay_session_id = ? ORDER BY step_number ASC',
      [sessionId]
    );
  },
};

export const ReplayStep = {
  /**
   * Create replay step
   */
  create: async (stepData) => {
    const { replay_session_id, step_number, line_number, variables, output, state_dump } = stepData;
    const result = await query(
      `INSERT INTO replay_steps (replay_session_id, step_number, line_number, variables, output, state_dump)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [replay_session_id, step_number, line_number, JSON.stringify(variables), output, JSON.stringify(state_dump)]
    );
    return result.insertId;
  },

  /**
   * Bulk insert steps (for performance)
   */
  bulkCreate: async (steps) => {
    if (steps.length === 0) return [];

    const placeholders = steps.map(() => '(?, ?, ?, ?, ?, ?)').join(',');
    const values = steps.flatMap(s => [
      s.replay_session_id, s.step_number, s.line_number,
      JSON.stringify(s.variables), s.output, JSON.stringify(s.state_dump)
    ]);

    const result = await query(
      `INSERT INTO replay_steps (replay_session_id, step_number, line_number, variables, output, state_dump)
       VALUES ${placeholders}`,
      values
    );
    return result.insertId;
  },
};

export const Battle = {
  /**
   * Create battle
   */
  create: async (battleData) => {
    const { problem_id, duration } = battleData;
    const result = await query(
      'INSERT INTO battles (problem_id, duration, status) VALUES (?, ?, ?)',
      [problem_id, duration || 300, 'WAITING']
    );
    return result.insertId;
  },

  /**
   * Find battle by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM battles WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Update battle status
   */
  updateStatus: async (id, status, winnerId = null) => {
    const updateData = { status, ended_at: new Date() };
    if (winnerId) {
      updateData.winner_id = winnerId;
    }

    const fields = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updateData);
    await query(`UPDATE battles SET ${fields} WHERE id = ?`, [...values, id]);
  },
};

export const BattleParticipant = {
  /**
   * Add participant to battle
   */
  addParticipant: async (participantData) => {
    const { battle_id, user_id } = participantData;
    const result = await query(
      'INSERT INTO battle_participants (battle_id, user_id) VALUES (?, ?)',
      [battle_id, user_id]
    );
    return result.insertId;
  },

  /**
   * Get battle participants
   */
  getByBattleId: async (battleId) => {
    return await query(
      'SELECT * FROM battle_participants WHERE battle_id = ?',
      [battleId]
    );
  },

  /**
   * Update participant status
   */
  updateStatus: async (battleId, userId, status, submissionId = null) => {
    const updateData = { status };
    if (submissionId) {
      updateData.submission_id = submissionId;
      updateData.submission_time = new Date();
    }

    const fields = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updateData);
    await query(
      `UPDATE battle_participants SET ${fields} WHERE battle_id = ? AND user_id = ?`,
      [...values, battleId, userId]
    );
  },
};

export const Team = {
  /**
   * Create team
   */
  create: async (teamData) => {
    const { name, owner_id, description, logo_url } = teamData;
    const result = await query(
      'INSERT INTO teams (name, owner_id, description, logo_url) VALUES (?, ?, ?, ?)',
      [name, owner_id, description, logo_url]
    );
    return result.insertId;
  },

  /**
   * Find team by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM teams WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Get all teams with members
   */
  getAll: async (limit = 20, offset = 0) => {
    return await query(
      'SELECT * FROM teams ORDER BY score DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
  },

  /**
   * Update team score
   */
  updateScore: async (id, scoreIncrement) => {
    await query(
      'UPDATE teams SET score = score + ? WHERE id = ?',
      [scoreIncrement, id]
    );
  },
};

export const TeamMember = {
  /**
   * Add member to team
   */
  addMember: async (teamId, userId, role = 'MEMBER') => {
    const result = await query(
      'INSERT INTO team_members (team_id, user_id, role) VALUES (?, ?, ?)',
      [teamId, userId, role]
    );

    // Increment team member count
    await query('UPDATE teams SET member_count = member_count + 1 WHERE id = ?', [teamId]);

    return result.insertId;
  },

  /**
   * Get team members
   */
  getByTeamId: async (teamId) => {
    return await query(
      `SELECT u.id, u.username, u.display_name, u.avatar_url, tm.role, tm.joined_at
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = ?`,
      [teamId]
    );
  },

  /**
   * Check if user is member
   */
  isMember: async (teamId, userId) => {
    const results = await query(
      'SELECT id FROM team_members WHERE team_id = ? AND user_id = ?',
      [teamId, userId]
    );
    return results.length > 0;
  },
};

export const InterviewSession = {
  /**
   * Create interview session
   */
  create: async (sessionData) => {
    const { user_id, duration, problems_assigned } = sessionData;
    const result = await query(
      `INSERT INTO interview_sessions (user_id, duration, problems_assigned, status)
       VALUES (?, ?, ?, ?)`,
      [user_id, duration || 1800, JSON.stringify(problems_assigned), 'ACTIVE']
    );
    return result.insertId;
  },

  /**
   * Find by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM interview_sessions WHERE id = ?', [id]);
    return results[0] || null;
  },

  /**
   * Update session status
   */
  updateStatus: async (id, status) => {
    await query(
      'UPDATE interview_sessions SET status = ?, end_time = NOW() WHERE id = ?',
      [status, id]
    );
  },
};

export const InterviewReport = {
  /**
   * Create interview report
   */
  create: async (reportData) => {
    const {
      interview_session_id, user_id, total_problems, problems_solved,
      total_time, average_time_per_problem, accuracy, performance_summary
    } = reportData;

    const result = await query(
      `INSERT INTO interview_reports 
       (interview_session_id, user_id, total_problems, problems_solved, total_time, 
        average_time_per_problem, accuracy, performance_summary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        interview_session_id, user_id, total_problems, problems_solved,
        total_time, average_time_per_problem, accuracy, JSON.stringify(performance_summary)
      ]
    );
    return result.insertId;
  },

  /**
   * Get report by ID
   */
  findById: async (id) => {
    const results = await query('SELECT * FROM interview_reports WHERE id = ?', [id]);
    return results[0] || null;
  },
};

export default {
  ReplaySession,
  ReplayStep,
  Battle,
  BattleParticipant,
  Team,
  TeamMember,
  InterviewSession,
  InterviewReport,
};
