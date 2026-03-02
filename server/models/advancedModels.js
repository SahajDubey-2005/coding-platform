/**
 * Advanced Models for CP Platform
 * 
 * Models for:
 * - Code Replay
 * - Code Comparison
 * - Compression Score
 * - Battle Mode
 * - Team Contests
 * - Interview Mode
 * - Offline Sync
 */

import db from '../config/database.js';
import { promisify } from 'util';

const query = promisify(db.query).bind(db);

/**
 * ==========================================
 * REPLAY MODE MODELS
 * ==========================================
 */

export const ReplayModel = {
  /**
   * Create a replay session after code execution
   * @param {Object} data - {submissionId, userId, problemId, language, totalSteps, executionTime}
   */
  async createReplaySession(data) {
    try {
      const sql = `
        INSERT INTO replay_sessions (submission_id, user_id, problem_id, language, total_steps, execution_time)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      const result = await query(sql, [
        data.submissionId,
        data.userId,
        data.problemId,
        data.language,
        data.totalSteps,
        data.executionTime,
      ]);
      return result.insertId;
    } catch (error) {
      console.error('Error creating replay session:', error);
      throw error;
    }
  },

  /**
   * Save individual execution step with variable state
   * @param {Object} step - {replaySessionId, stepNumber, lineNumber, variables, output, stateDump}
   */
  async saveReplayStep(step) {
    try {
      const sql = `
        INSERT INTO replay_steps (replay_session_id, step_number, line_number, variables, output, state_dump)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      const result = await query(sql, [
        step.replaySessionId,
        step.stepNumber,
        step.lineNumber,
        JSON.stringify(step.variables),
        step.output,
        JSON.stringify(step.stateDump),
      ]);
      return result.insertId;
    } catch (error) {
      console.error('Error saving replay step:', error);
      throw error;
    }
  },

  /**
   * Fetch complete replay data for a submission
   */
  async getReplaySession(submissionId) {
    try {
      const sessionSql = `
        SELECT rs.*, s.code, s.language, p.title as problem_title
        FROM replay_sessions rs
        JOIN submissions s ON rs.submission_id = s.id
        JOIN problems p ON rs.problem_id = p.id
        WHERE rs.submission_id = ?
      `;
      const sessions = await query(sessionSql, [submissionId]);
      
      if (!sessions || sessions.length === 0) {
        return null;
      }

      const replaySession = sessions[0];
      
      // Fetch all steps
      const stepsSql = `
        SELECT * FROM replay_steps
        WHERE replay_session_id = ?
        ORDER BY step_number ASC
      `;
      const steps = await query(stepsSql, [replaySession.id]);
      
      // Parse JSON fields
      replaySession.steps = steps.map(step => ({
        ...step,
        variables: JSON.parse(step.variables),
        stateDump: JSON.parse(step.state_dump),
      }));

      return replaySession;
    } catch (error) {
      console.error('Error fetching replay session:', error);
      throw error;
    }
  },

  /**
   * Get all replay sessions for a user
   */
  async getUserReplays(userId, limit = 10, offset = 0) {
    try {
      const sql = `
        SELECT rs.*, p.title, s.status
        FROM replay_sessions rs
        JOIN problems p ON rs.problem_id = p.id
        JOIN submissions s ON rs.submission_id = s.id
        WHERE rs.user_id = ?
        ORDER BY rs.created_at DESC
        LIMIT ? OFFSET ?
      `;
      return await query(sql, [userId, limit, offset]);
    } catch (error) {
      console.error('Error fetching user replays:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * CODE COMPARISON MODELS
 * ==========================================
 */

export const ComparisonModel = {
  /**
   * Get best accepted submissions for a problem
   * Ranked by: time, memory, code size
   */
  async getBestSubmissions(problemId, limit = 5, metric = 'time') {
    try {
      let orderBy;
      switch (metric) {
        case 'time':
          orderBy = 'execution_time ASC';
          break;
        case 'memory':
          orderBy = 'memory_used ASC';
          break;
        case 'size':
          orderBy = 'code_size ASC';
          break;
        default:
          orderBy = 'execution_time ASC';
      }

      const sql = `
        SELECT 
          s.id,
          s.user_id,
          u.username,
          s.code,
          s.language,
          s.execution_time,
          s.memory_used,
          s.code_size,
          s.compression_score,
          s.created_at,
          (SELECT COUNT(*) FROM submissions s2 
           WHERE s2.user_id = u.id AND s2.status = 'ACCEPTED') as user_accepted_count
        FROM submissions s
        JOIN users u ON s.user_id = u.id
        WHERE s.problem_id = ? AND s.status = 'ACCEPTED'
        ORDER BY ${orderBy}
        LIMIT ?
      `;

      return await query(sql, [problemId, limit]);
    } catch (error) {
      console.error('Error fetching best submissions:', error);
      throw error;
    }
  },

  /**
   * Get comparison stats for a submission
   */
  async getComparisonStats(submissionId, problemId) {
    try {
      const submission = await query(
        'SELECT * FROM submissions WHERE id = ?',
        [submissionId]
      );

      if (!submission || submission.length === 0) {
        return null;
      }

      const sub = submission[0];

      // Get stats relative to best submissions
      const stats = await query(`
        SELECT 
          AVG(execution_time) as avg_time,
          MIN(execution_time) as min_time,
          AVG(memory_used) as avg_memory,
          MIN(memory_used) as min_memory,
          AVG(code_size) as avg_size,
          MIN(code_size) as min_size,
          COUNT(*) as total_accepted
        FROM submissions
        WHERE problem_id = ? AND status = 'ACCEPTED'
      `, [problemId]);

      return {
        submission: sub,
        benchmarks: stats[0],
        timePercentile: this.calculatePercentile(sub.execution_time, stats[0].avg_time),
        memoryPercentile: this.calculatePercentile(sub.memory_used, stats[0].avg_memory),
        sizePercentile: this.calculatePercentile(sub.code_size, stats[0].avg_size),
      };
    } catch (error) {
      console.error('Error calculating comparison stats:', error);
      throw error;
    }
  },

  calculatePercentile(value, average) {
    if (!average) return 50;
    const percentile = Math.min(100, Math.round((value / average) * 100));
    return percentile;
  },
};

/**
 * ==========================================
 * COMPRESSION SCORE MODEL
 * ==========================================
 */

export const CompressionModel = {
  /**
   * Calculate compression score based on:
   * - Character count
   * - Line count
   * - Complexity estimation
   */
  async calculateAndSaveScore(submissionId, code, language) {
    try {
      const score = this.calculateScore(code, language);

      const sql = 'UPDATE submissions SET compression_score = ? WHERE id = ?';
      await query(sql, [score, submissionId]);

      return score;
    } catch (error) {
      console.error('Error calculating compression score:', error);
      throw error;
    }
  },

  calculateScore(code, language) {
    // Metrics
    const charCount = code.length;
    const lineCount = code.split('\n').length;
    const wordCount = code.split(/\s+/).length;

    // Language-specific complexity (rough estimation)
    const langComplexity = {
      python: 0.8,
      javascript: 1.0,
      java: 1.3,
      cpp: 1.2,
      c: 1.1,
    };

    const complexity = langComplexity[language?.toLowerCase()] || 1.0;

    // Score calculation (lower is better)
    // Base: characters + lines + words
    // Adjusted by language complexity
    const baseScore = charCount + lineCount * 10 + wordCount * 5;
    const adjustedScore = Math.round(baseScore / complexity);

    // Normalize to 0-100 scale
    // Assuming good compression is < 500 chars for simple problems
    const normalizedScore = Math.max(0, Math.min(100, 100 - (adjustedScore / 10)));

    return Math.round(normalizedScore);
  },

  /**
   * Get compression stats across problem submissions
   */
  async getCompressionStats(problemId) {
    try {
      const sql = `
        SELECT 
          AVG(compression_score) as avg_score,
          MAX(compression_score) as best_score,
          MIN(compression_score) as worst_score,
          COUNT(*) as total_submissions
        FROM submissions
        WHERE problem_id = ? AND status = 'ACCEPTED'
      `;
      return await query(sql, [problemId]);
    } catch (error) {
      console.error('Error fetching compression stats:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * BATTLE MODE MODELS
 * ==========================================
 */

export const BattleModel = {
  /**
   * Create a new battle room
   */
  async createBattle(problemId, duration = 300) {
    try {
      const sql = `
        INSERT INTO battles (problem_id, duration, status)
        VALUES (?, ?, 'WAITING')
      `;
      const result = await query(sql, [problemId, duration]);
      return result.insertId;
    } catch (error) {
      console.error('Error creating battle:', error);
      throw error;
    }
  },

  /**
   * Join battle as participant
   */
  async joinBattle(battleId, userId) {
    try {
      const sql = `
        INSERT INTO battle_participants (battle_id, user_id, status)
        VALUES (?, ?, 'WAITING')
      `;
      const result = await query(sql, [battleId, userId]);

      // Check if both participants are ready, if so start battle
      const participants = await query(
        'SELECT COUNT(*) as count FROM battle_participants WHERE battle_id = ?',
        [battleId]
      );

      if (participants[0].count === 2) {
        await query(
          'UPDATE battles SET status = ?, started_at = NOW() WHERE id = ?',
          ['IN_PROGRESS', battleId]
        );
      }

      return result.insertId;
    } catch (error) {
      console.error('Error joining battle:', error);
      throw error;
    }
  },

  /**
   * Submit code in battle
   */
  async submitBattleCode(battleId, userId, submissionId) {
    try {
      const sql = `
        UPDATE battle_participants 
        SET submission_id = ?, submission_time = ?, status = 'SUBMITTED'
        WHERE battle_id = ? AND user_id = ?
      `;
      await query(sql, [submissionId, Math.floor(Date.now() / 1000), battleId, userId]);

      // Check if both submitted, determine winner
      const participants = await query(
        `SELECT * FROM battle_participants WHERE battle_id = ? AND status = 'SUBMITTED'`,
        [battleId]
      );

      if (participants.length === 2) {
        const winner = this.determineWinner(participants);
        await this.completeBattle(battleId, winner);
      }

      return true;
    } catch (error) {
      console.error('Error submitting battle code:', error);
      throw error;
    }
  },

  /**
   * Determine winner based on submission time and status
   */
  determineWinner(participants) {
    // Winner is who submitted first with accepted status
    const accepted = participants.filter(p => {
      // Check if submission was accepted (would need submission check)
      return p.status === 'SUBMITTED';
    });

    if (accepted.length === 2) {
      return accepted.sort((a, b) => a.submission_time - b.submission_time)[0].user_id;
    }

    return accepted.length > 0 ? accepted[0].user_id : null;
  },

  /**
   * Complete battle and set winner
   */
  async completeBattle(battleId, winnerId) {
    try {
      const sql = `
        UPDATE battles 
        SET status = 'COMPLETED', winner_id = ?, ended_at = NOW()
        WHERE id = ?
      `;
      await query(sql, [winnerId, battleId]);

      if (winnerId) {
        await query(
          `UPDATE battle_participants SET is_winner = true, status = 'WON' 
           WHERE battle_id = ? AND user_id = ?`,
          [battleId, winnerId]
        );
        await query(
          `UPDATE battle_participants SET status = 'LOST' 
           WHERE battle_id = ? AND user_id != ?`,
          [battleId, winnerId]
        );
      }

      return true;
    } catch (error) {
      console.error('Error completing battle:', error);
      throw error;
    }
  },

  /**
   * Get battle details with participants
   */
  async getBattle(battleId) {
    try {
      const battle = await query(
        'SELECT * FROM battles WHERE id = ?',
        [battleId]
      );

      if (!battle || battle.length === 0) {
        return null;
      }

      const participants = await query(
        `SELECT bp.*, u.username, u.avatar_url, s.status as submission_status
         FROM battle_participants bp
         LEFT JOIN users u ON bp.user_id = u.id
         LEFT JOIN submissions s ON bp.submission_id = s.id
         WHERE bp.battle_id = ?`,
        [battleId]
      );

      return {
        ...battle[0],
        participants,
      };
    } catch (error) {
      console.error('Error fetching battle:', error);
      throw error;
    }
  },

  /**
   * Get user's battle history
   */
  async getUserBattles(userId, limit = 10) {
    try {
      const sql = `
        SELECT 
          b.*,
          p.title as problem_title,
          bp.is_winner,
          COUNT(CASE WHEN bp.is_winner = true THEN 1 END) OVER () as wins
        FROM battle_participants bp
        JOIN battles b ON bp.battle_id = b.id
        JOIN problems p ON b.problem_id = p.id
        WHERE bp.user_id = ? AND b.status = 'COMPLETED'
        ORDER BY b.ended_at DESC
        LIMIT ?
      `;
      return await query(sql, [userId, limit]);
    } catch (error) {
      console.error('Error fetching user battles:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * TEAM CONTESTS MODELS
 * ==========================================
 */

export const TeamModel = {
  /**
   * Create a team
   */
  async createTeam(data) {
    try {
      const sql = `
        INSERT INTO teams (name, description, owner_id, is_public)
        VALUES (?, ?, ?, ?)
      `;
      const result = await query(sql, [
        data.name,
        data.description,
        data.ownerId,
        data.isPublic || true,
      ]);

      // Add owner as team member
      await query(
        'INSERT INTO team_members (team_id, user_id, role) VALUES (?, ?, ?)',
        [result.insertId, data.ownerId, 'OWNER']
      );

      return result.insertId;
    } catch (error) {
      console.error('Error creating team:', error);
      throw error;
    }
  },

  /**
   * Add member to team
   */
  async addTeamMember(teamId, userId, role = 'MEMBER') {
    try {
      const sql = `
        INSERT INTO team_members (team_id, user_id, role)
        VALUES (?, ?, ?)
      `;
      await query(sql, [teamId, userId, role]);

      // Update member count
      await query(
        'UPDATE teams SET member_count = member_count + 1 WHERE id = ?',
        [teamId]
      );

      return true;
    } catch (error) {
      console.error('Error adding team member:', error);
      throw error;
    }
  },

  /**
   * Create team contest
   */
  async createContest(data) {
    try {
      const sql = `
        INSERT INTO team_contests (name, description, problems, status, start_time, end_time, duration, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const result = await query(sql, [
        data.name,
        data.description,
        JSON.stringify(data.problems),
        data.status || 'UPCOMING',
        data.startTime,
        data.endTime,
        data.duration,
        data.createdBy,
      ]);

      return result.insertId;
    } catch (error) {
      console.error('Error creating contest:', error);
      throw error;
    }
  },

  /**
   * Record team submission and update score
   */
  async recordTeamSubmission(contestId, teamId, problemId, isAccepted) {
    try {
      const points = isAccepted ? 100 : 0;

      const sql = `
        INSERT INTO team_scores (contest_id, team_id, total_score, problems_solved, last_submission_time)
        VALUES (?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE
          total_score = total_score + VALUES(total_score),
          problems_solved = problems_solved + VALUES(problems_solved),
          last_submission_time = NOW()
      `;

      await query(sql, [
        contestId,
        teamId,
        points,
        isAccepted ? 1 : 0,
      ]);

      return true;
    } catch (error) {
      console.error('Error recording team submission:', error);
      throw error;
    }
  },

  /**
   * Get team leaderboard for contest
   */
  async getContestLeaderboard(contestId, limit = 50) {
    try {
      const sql = `
        SELECT 
          ts.*,
          t.name as team_name,
          t.logo_url,
          COUNT(tm.user_id) as member_count,
          @rank := @rank + 1 as rank
        FROM team_scores ts
        JOIN teams t ON ts.team_id = t.id
        JOIN team_members tm ON t.id = tm.team_id
        WHERE ts.contest_id = ?
        GROUP BY ts.team_id
        ORDER BY ts.total_score DESC, ts.last_submission_time ASC
        LIMIT ?
      `;

      // Initialize rank variable
      await query('SET @rank = 0');

      const results = await query(sql, [contestId, limit]);
      return results;
    } catch (error) {
      console.error('Error fetching contest leaderboard:', error);
      throw error;
    }
  },

  /**
   * Get team details
   */
  async getTeam(teamId) {
    try {
      const team = await query(
        'SELECT * FROM teams WHERE id = ?',
        [teamId]
      );

      if (!team || team.length === 0) {
        return null;
      }

      const members = await query(
        `SELECT u.id, u.username, u.avatar_url, tm.role
         FROM team_members tm
         JOIN users u ON tm.user_id = u.id
         WHERE tm.team_id = ?`,
        [teamId]
      );

      return {
        ...team[0],
        members,
      };
    } catch (error) {
      console.error('Error fetching team:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * INTERVIEW MODE MODELS
 * ==========================================
 */

export const InterviewModel = {
  /**
   * Start interview session
   */
  async startSession(userId, problemIds, duration = 1800) {
    try {
      const sql = `
        INSERT INTO interview_sessions (user_id, problems_assigned, duration, status, start_time)
        VALUES (?, ?, ?, 'ACTIVE', NOW())
      `;
      const result = await query(sql, [
        userId,
        JSON.stringify(problemIds),
        duration,
      ]);

      return result.insertId;
    } catch (error) {
      console.error('Error starting interview session:', error);
      throw error;
    }
  },

  /**
   * Submit interview solution
   */
  async submitSolution(sessionId, problemIndex, submissionId) {
    try {
      const session = await query(
        'SELECT * FROM interview_sessions WHERE id = ?',
        [sessionId]
      );

      if (!session || session.length === 0) {
        throw new Error('Session not found');
      }

      const updatedSession = { ...session[0] };

      // Check if this is the last problem
      const problemIds = JSON.parse(updatedSession.problems_assigned);
      const isLastProblem = problemIndex === problemIds.length - 1;

      if (isLastProblem) {
        // End session and generate report
        await query(
          'UPDATE interview_sessions SET status = ?, end_time = NOW(), current_problem_index = ? WHERE id = ?',
          ['COMPLETED', problemIndex + 1, sessionId]
        );

        await this.generateReport(sessionId, updatedSession.user_id);
      } else {
        // Move to next problem
        await query(
          'UPDATE interview_sessions SET current_problem_index = ? WHERE id = ?',
          [problemIndex + 1, sessionId]
        );
      }

      return true;
    } catch (error) {
      console.error('Error submitting interview solution:', error);
      throw error;
    }
  },

  /**
   * Generate interview performance report
   */
  async generateReport(sessionId, userId) {
    try {
      const session = await query(
        'SELECT * FROM interview_sessions WHERE id = ?',
        [sessionId]
      );

      if (!session || session.length === 0) {
        throw new Error('Session not found');
      }

      const s = session[0];
      const problemIds = JSON.parse(s.problems_assigned);
      const totalTime = Math.floor((new Date(s.end_time) - new Date(s.start_time)) / 1000);

      // Calculate stats from submissions
      const submissions = await query(
        `SELECT COUNT(*) as total, SUM(CASE WHEN status = 'ACCEPTED' THEN 1 ELSE 0 END) as solved
         FROM submissions
         WHERE user_id = ? AND problem_id IN (?) AND created_at BETWEEN ? AND ?`,
        [userId, problemIds, s.start_time, s.end_time]
      );

      const stats = submissions[0];
      const accuracy = (stats.solved / stats.total) * 100 || 0;

      const reportSql = `
        INSERT INTO interview_reports 
        (interview_session_id, user_id, total_problems, problems_solved, total_time, average_time_per_problem, accuracy, performance_summary)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const summary = {
        totalProblems: problemIds.length,
        solvedProblems: stats.solved,
        accuracy: Math.round(accuracy),
        timePerProblem: Math.round(totalTime / problemIds.length),
        performanceLevel: accuracy >= 80 ? 'EXCELLENT' : accuracy >= 60 ? 'GOOD' : 'NEEDS_IMPROVEMENT',
      };

      await query(reportSql, [
        sessionId,
        userId,
        problemIds.length,
        stats.solved,
        totalTime,
        Math.round(totalTime / problemIds.length),
        accuracy,
        JSON.stringify(summary),
      ]);

      return summary;
    } catch (error) {
      console.error('Error generating interview report:', error);
      throw error;
    }
  },

  /**
   * Get interview session details
   */
  async getSession(sessionId) {
    try {
      const session = await query(
        'SELECT * FROM interview_sessions WHERE id = ?',
        [sessionId]
      );

      if (!session || session.length === 0) {
        return null;
      }

      const s = session[0];
      s.problems_assigned = JSON.parse(s.problems_assigned);

      return s;
    } catch (error) {
      console.error('Error fetching interview session:', error);
      throw error;
    }
  },

  /**
   * Get interview report
   */
  async getReport(reportId) {
    try {
      const report = await query(
        'SELECT * FROM interview_reports WHERE id = ?',
        [reportId]
      );

      if (!report || report.length === 0) {
        return null;
      }

      const r = report[0];
      r.performance_summary = JSON.parse(r.performance_summary);

      return r;
    } catch (error) {
      console.error('Error fetching interview report:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * OFFLINE SYNC MODELS
 * ==========================================
 */

export const OfflineSyncModel = {
  /**
   * Log offline submission for sync
   */
  async logOfflineSubmission(userId, submissionId, localTimestamp) {
    try {
      const sql = `
        INSERT INTO offline_sync_log (user_id, submission_id, action, local_timestamp, sync_status)
        VALUES (?, ?, 'SUBMIT', ?, 'PENDING')
      `;
      return await query(sql, [userId, submissionId, localTimestamp]);
    } catch (error) {
      console.error('Error logging offline submission:', error);
      throw error;
    }
  },

  /**
   * Sync offline submissions
   * Handles conflict resolution
   */
  async syncSubmissions(userId, submissions) {
    try {
      const syncResults = [];
      const conflicts = [];

      for (const sub of submissions) {
        // Check if submission already exists
        const existing = await query(
          'SELECT * FROM submissions WHERE user_id = ? AND problem_id = ? AND created_at = ?',
          [userId, sub.problemId, sub.createdAt]
        );

        if (existing && existing.length > 0) {
          // Check for conflict
          if (existing[0].code !== sub.code) {
            conflicts.push({
              submissionId: existing[0].id,
              localVersion: sub,
              serverVersion: existing[0],
            });

            // Mark as conflict
            await query(
              'UPDATE offline_sync_log SET sync_status = ? WHERE submission_id = ?',
              ['CONFLICT', existing[0].id]
            );
          } else {
            // Mark as synced
            await query(
              'UPDATE offline_sync_log SET sync_status = ? WHERE submission_id = ?',
              ['SYNCED', existing[0].id]
            );
            syncResults.push({ success: true, submissionId: existing[0].id });
          }
        } else {
          // New submission - insert it
          const result = await query(
            `INSERT INTO submissions (user_id, problem_id, code, language, status, created_at)
             VALUES (?, ?, ?, ?, 'PENDING', ?)`,
            [userId, sub.problemId, sub.code, sub.language, sub.createdAt]
          );

          await query(
            'UPDATE offline_sync_log SET submission_id = ?, sync_status = ? WHERE user_id = ? AND submission_id IS NULL',
            [result.insertId, 'SYNCED', userId]
          );

          syncResults.push({ success: true, submissionId: result.insertId });
        }
      }

      return {
        syncedCount: syncResults.length,
        conflictCount: conflicts.length,
        results: syncResults,
        conflicts,
      };
    } catch (error) {
      console.error('Error syncing submissions:', error);
      throw error;
    }
  },

  /**
   * Resolve sync conflict
   */
  async resolveConflict(logId, resolution) {
    try {
      // resolution: 'KEEP_LOCAL' | 'KEEP_SERVER' | 'MERGE'
      const log = await query(
        'SELECT * FROM offline_sync_log WHERE id = ?',
        [logId]
      );

      if (!log || log.length === 0) {
        throw new Error('Sync log not found');
      }

      await query(
        'UPDATE offline_sync_log SET sync_status = ?, conflict_data = ? WHERE id = ?',
        ['SYNCED', JSON.stringify({ resolution }), logId]
      );

      return true;
    } catch (error) {
      console.error('Error resolving conflict:', error);
      throw error;
    }
  },

  /**
   * Get sync history for user
   */
  async getSyncHistory(userId, limit = 50) {
    try {
      const sql = `
        SELECT * FROM offline_sync_log
        WHERE user_id = ?
        ORDER BY server_timestamp DESC
        LIMIT ?
      `;
      const logs = await query(sql, [userId, limit]);

      return logs.map(log => ({
        ...log,
        conflictData: log.conflict_data ? JSON.parse(log.conflict_data) : null,
      }));
    } catch (error) {
      console.error('Error fetching sync history:', error);
      throw error;
    }
  },
};

export default {
  ReplayModel,
  ComparisonModel,
  CompressionModel,
  BattleModel,
  TeamModel,
  InterviewModel,
  OfflineSyncModel,
};
