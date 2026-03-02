/**
 * Advanced Controller for CP Platform
 * 
 * Handles:
 * - Code Replay Mode
 * - Code Comparison
 * - Compression Scoring
 * - Battle Mode
 * - Team Contests
 * - Interview Mode
 * - AI Code Explanation
 * - Offline Sync
 */

import {
  ReplayModel,
  ComparisonModel,
  CompressionModel,
  BattleModel,
  TeamModel,
  InterviewModel,
  OfflineSyncModel,
} from '../models/advancedModels.js';
import {
  ExecutionWithReplay,
  AIExplainer,
  CodeAnalyzer,
  BattleUtils,
  PerformanceCalc,
  ValidationHelpers,
} from '../utils/advancedUtils.js';

/**
 * ==========================================
 * CODE REPLAY CONTROLLER
 * ==========================================
 */

/**
 * Save code replay after successful execution
 * POST /api/replay/save
 */
export async function saveReplay(req, res) {
  try {
    const { submissionId, problemId, code, language, executionOutput } = req.body;
    const userId = req.user.id;

    // Execute code with step capture
    const execution = await ExecutionWithReplay.executeWithSteps(code, language, '');
    const steps = ExecutionWithReplay.captureExecutionSteps(code, language, executionOutput);

    // Create replay session
    const replaySessionId = await ReplayModel.createReplaySession({
      submissionId,
      userId,
      problemId,
      language,
      totalSteps: steps.length,
      executionTime: execution.executionTime,
    });

    // Save each step
    for (const step of steps) {
      await ReplayModel.saveReplayStep({
        replaySessionId,
        ...step,
        stateDump: {
          executionTime: execution.executionTime,
          timestamp: Date.now(),
        },
      });
    }

    res.json({
      success: true,
      replaySessionId,
      totalSteps: steps.length,
      executionTime: execution.executionTime,
    });
  } catch (error) {
    console.error('Error saving replay:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save replay',
      error: error.message,
    });
  }
}

/**
 * Fetch replay data for a submission
 * GET /api/replay/:submissionId
 */
export async function getReplayData(req, res) {
  try {
    const { submissionId } = req.params;
    const userId = req.user.id;

    const replay = await ReplayModel.getReplaySession(submissionId);

    if (!replay) {
      return res.status(404).json({
        success: false,
        message: 'Replay not found',
      });
    }

    // Verify ownership
    if (replay.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.json({
      success: true,
      replay: {
        id: replay.id,
        submissionId: replay.submission_id,
        code: replay.code,
        language: replay.language,
        problemTitle: replay.problem_title,
        totalSteps: replay.total_steps,
        executionTime: replay.execution_time,
        steps: replay.steps,
        createdAt: replay.created_at,
      },
    });
  } catch (error) {
    console.error('Error fetching replay:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch replay',
      error: error.message,
    });
  }
}

/**
 * Get user's replay history
 * GET /api/replay/history?limit=10&offset=0
 */
export async function getReplayHistory(req, res) {
  try {
    const userId = req.user.id;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const offset = parseInt(req.query.offset) || 0;

    const replays = await ReplayModel.getUserReplays(userId, limit, offset);

    res.json({
      success: true,
      data: replays,
      pagination: {
        limit,
        offset,
        total: replays.length,
      },
    });
  } catch (error) {
    console.error('Error fetching replay history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch replay history',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * CODE COMPARISON CONTROLLER
 * ==========================================
 */

/**
 * Get best submissions for a problem
 * GET /api/submissions/best/:problemId?metric=time&limit=5
 */
export async function getBestSubmissions(req, res) {
  try {
    const { problemId } = req.params;
    const metric = req.query.metric || 'time'; // time, memory, size
    const limit = Math.min(parseInt(req.query.limit) || 5, 10);

    const bestSubs = await ComparisonModel.getBestSubmissions(problemId, limit, metric);

    res.json({
      success: true,
      data: bestSubs.map(sub => ({
        id: sub.id,
        username: sub.username,
        language: sub.language,
        executionTime: sub.execution_time,
        memoryUsed: sub.memory_used,
        codeSize: sub.code_size,
        compressionScore: sub.compression_score,
        userAcceptedCount: sub.user_accepted_count,
        submittedAt: sub.created_at,
      })),
      metric,
      count: bestSubs.length,
    });
  } catch (error) {
    console.error('Error fetching best submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch best submissions',
      error: error.message,
    });
  }
}

/**
 * Get comparison stats for a specific submission
 * GET /api/submissions/:submissionId/compare
 */
export async function compareSubmission(req, res) {
  try {
    const { submissionId } = req.params;
    const userId = req.user.id;

    // Verify ownership
    // In real app, check if submission belongs to user

    const stats = await ComparisonModel.getComparisonStats(submissionId);

    if (!stats) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
      });
    }

    res.json({
      success: true,
      comparison: {
        yourStats: {
          executionTime: stats.submission.execution_time,
          memoryUsed: stats.submission.memory_used,
          codeSize: stats.submission.code_size,
        },
        benchmarks: {
          avgTime: Math.round(stats.benchmarks.avg_time),
          bestTime: stats.benchmarks.min_time,
          avgMemory: Math.round(stats.benchmarks.avg_memory),
          bestMemory: stats.benchmarks.min_memory,
          avgSize: Math.round(stats.benchmarks.avg_size),
          bestSize: stats.benchmarks.min_size,
          totalAccepted: stats.benchmarks.total_accepted,
        },
        percentiles: {
          time: stats.timePercentile,
          memory: stats.memoryPercentile,
          size: stats.sizePercentile,
        },
      },
    });
  } catch (error) {
    console.error('Error comparing submission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to compare submission',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * COMPRESSION SCORE CONTROLLER
 * ==========================================
 */

/**
 * Calculate and save compression score
 * POST /api/compression/calculate
 */
export async function calculateCompressionScore(req, res) {
  try {
    const { submissionId, code, language } = req.body;

    const score = await CompressionModel.calculateAndSaveScore(
      submissionId,
      code,
      language
    );

    res.json({
      success: true,
      compressionScore: score,
      message: `Compression score: ${score}/100`,
    });
  } catch (error) {
    console.error('Error calculating compression score:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate compression score',
      error: error.message,
    });
  }
}

/**
 * Get compression stats for a problem
 * GET /api/compression/stats/:problemId
 */
export async function getCompressionStats(req, res) {
  try {
    const { problemId } = req.params;

    const stats = await CompressionModel.getCompressionStats(problemId);

    if (!stats || stats.length === 0) {
      return res.json({
        success: true,
        stats: {
          avgScore: 0,
          bestScore: 0,
          worstScore: 0,
          totalSubmissions: 0,
        },
      });
    }

    res.json({
      success: true,
      stats: stats[0],
    });
  } catch (error) {
    console.error('Error fetching compression stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch compression stats',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * BATTLE MODE CONTROLLER
 * ==========================================
 */

/**
 * Create a new battle room
 * POST /api/battle/create
 */
export async function createBattle(req, res) {
  try {
    const { problemId, duration } = req.body;
    const userId = req.user.id;

    if (!problemId) {
      return res.status(400).json({
        success: false,
        message: 'Problem ID is required',
      });
    }

    const battleId = await BattleModel.createBattle(problemId, duration || 300);

    // Add creator as first participant
    await BattleModel.joinBattle(battleId, userId);

    const battle = await BattleModel.getBattle(battleId);

    res.json({
      success: true,
      battle: {
        id: battle.id,
        problemId: battle.problem_id,
        status: battle.status,
        duration: battle.duration,
        battleCode: BattleUtils.generateBattleCode(),
        participants: battle.participants,
      },
    });
  } catch (error) {
    console.error('Error creating battle:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create battle',
      error: error.message,
    });
  }
}

/**
 * Join existing battle
 * POST /api/battle/:battleId/join
 */
export async function joinBattle(req, res) {
  try {
    const { battleId } = req.params;
    const userId = req.user.id;

    const battle = await BattleModel.getBattle(battleId);

    if (!battle) {
      return res.status(404).json({
        success: false,
        message: 'Battle not found',
      });
    }

    const validation = ValidationHelpers.validateBattleJoin(
      battle,
      battle.participants.length
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    await BattleModel.joinBattle(battleId, userId);

    const updatedBattle = await BattleModel.getBattle(battleId);

    res.json({
      success: true,
      battle: {
        id: updatedBattle.id,
        status: updatedBattle.status,
        participants: updatedBattle.participants,
      },
    });
  } catch (error) {
    console.error('Error joining battle:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join battle',
      error: error.message,
    });
  }
}

/**
 * Get battle details
 * GET /api/battle/:battleId
 */
export async function getBattle(req, res) {
  try {
    const { battleId } = req.params;

    const battle = await BattleModel.getBattle(battleId);

    if (!battle) {
      return res.status(404).json({
        success: false,
        message: 'Battle not found',
      });
    }

    res.json({
      success: true,
      battle: {
        id: battle.id,
        problemId: battle.problem_id,
        status: battle.status,
        duration: battle.duration,
        winnerId: battle.winner_id,
        startedAt: battle.started_at,
        endedAt: battle.ended_at,
        participants: battle.participants,
      },
    });
  } catch (error) {
    console.error('Error fetching battle:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch battle',
      error: error.message,
    });
  }
}

/**
 * Submit solution in battle
 * POST /api/battle/:battleId/submit
 */
export async function submitBattleCode(req, res) {
  try {
    const { battleId } = req.params;
    const { submissionId } = req.body;
    const userId = req.user.id;

    await BattleModel.submitBattleCode(battleId, userId, submissionId);

    const battle = await BattleModel.getBattle(battleId);

    res.json({
      success: true,
      message: 'Code submitted',
      battle: {
        status: battle.status,
        participants: battle.participants,
        winnerId: battle.winner_id,
      },
    });
  } catch (error) {
    console.error('Error submitting battle code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit battle code',
      error: error.message,
    });
  }
}

/**
 * Get user's battle history
 * GET /api/battle/history?limit=10
 */
export async function getBattleHistory(req, res) {
  try {
    const userId = req.user.id;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const battles = await BattleModel.getUserBattles(userId, limit);

    const stats = {
      totalBattles: battles.length,
      wins: battles.filter(b => b.is_winner).length,
      winRate: battles.length > 0 
        ? Math.round((battles.filter(b => b.is_winner).length / battles.length) * 100)
        : 0,
    };

    res.json({
      success: true,
      data: battles,
      stats,
    });
  } catch (error) {
    console.error('Error fetching battle history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch battle history',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * TEAM CONTESTS CONTROLLER
 * ==========================================
 */

/**
 * Create a team
 * POST /api/teams
 */
export async function createTeam(req, res) {
  try {
    const { name, description, isPublic } = req.body;
    const userId = req.user.id;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Team name is required',
      });
    }

    const teamId = await TeamModel.createTeam({
      name,
      description: description || '',
      ownerId: userId,
      isPublic,
    });

    res.json({
      success: true,
      teamId,
      message: 'Team created successfully',
    });
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create team',
      error: error.message,
    });
  }
}

/**
 * Get team details
 * GET /api/teams/:teamId
 */
export async function getTeam(req, res) {
  try {
    const { teamId } = req.params;

    const team = await TeamModel.getTeam(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    res.json({
      success: true,
      team: {
        id: team.id,
        name: team.name,
        description: team.description,
        ownerId: team.owner_id,
        memberCount: team.member_count,
        members: team.members,
      },
    });
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team',
      error: error.message,
    });
  }
}

/**
 * Join team
 * POST /api/teams/:teamId/join
 */
export async function joinTeam(req, res) {
  try {
    const { teamId } = req.params;
    const userId = req.user.id;

    const team = await TeamModel.getTeam(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Check if already member
    if (team.members.some(m => m.id === userId)) {
      return res.status(400).json({
        success: false,
        message: 'Already a team member',
      });
    }

    await TeamModel.addTeamMember(teamId, userId);

    res.json({
      success: true,
      message: 'Joined team successfully',
    });
  } catch (error) {
    console.error('Error joining team:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join team',
      error: error.message,
    });
  }
}

/**
 * Create team contest
 * POST /api/team-contests
 */
export async function createTeamContest(req, res) {
  try {
    const { name, description, problems, startTime, endTime, duration } = req.body;
    const userId = req.user.id;

    const contestId = await TeamModel.createContest({
      name,
      description,
      problems,
      status: 'UPCOMING',
      startTime,
      endTime,
      duration,
      createdBy: userId,
    });

    res.json({
      success: true,
      contestId,
      message: 'Contest created successfully',
    });
  } catch (error) {
    console.error('Error creating contest:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create contest',
      error: error.message,
    });
  }
}

/**
 * Get team contest leaderboard
 * GET /api/team-contests/:contestId/leaderboard
 */
export async function getContestLeaderboard(req, res) {
  try {
    const { contestId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const leaderboard = await TeamModel.getContestLeaderboard(contestId, limit);

    res.json({
      success: true,
      leaderboard: leaderboard.map((entry, index) => ({
        rank: index + 1,
        teamId: entry.team_id,
        teamName: entry.team_name,
        score: entry.total_score,
        problemsSolved: entry.problems_solved,
        memberCount: entry.member_count,
        lastSubmissionTime: entry.last_submission_time,
      })),
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * INTERVIEW MODE CONTROLLER
 * ==========================================
 */

/**
 * Start interview session
 * POST /api/interview/start
 */
export async function startInterview(req, res) {
  try {
    const { problemIds, duration } = req.body;
    const userId = req.user.id;

    if (!problemIds || !Array.isArray(problemIds) || problemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Problem IDs are required',
      });
    }

    const sessionId = await InterviewModel.startSession(
      userId,
      problemIds,
      duration || 1800
    );

    res.json({
      success: true,
      sessionId,
      problemCount: problemIds.length,
      duration: duration || 1800,
      message: 'Interview session started',
    });
  } catch (error) {
    console.error('Error starting interview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start interview',
      error: error.message,
    });
  }
}

/**
 * Submit interview solution
 * POST /api/interview/:sessionId/submit
 */
export async function submitInterview(req, res) {
  try {
    const { sessionId } = req.params;
    const { problemIndex, submissionId } = req.body;
    const userId = req.user.id;

    const session = await InterviewModel.getSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (session.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const validation = ValidationHelpers.validateInterviewSession(session);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
      });
    }

    await InterviewModel.submitSolution(sessionId, problemIndex, submissionId);

    const updatedSession = await InterviewModel.getSession(sessionId);

    res.json({
      success: true,
      sessionStatus: updatedSession.status,
      currentProblemIndex: updatedSession.current_problem_index,
      message: updatedSession.status === 'COMPLETED' 
        ? 'Interview completed'
        : 'Solution submitted',
    });
  } catch (error) {
    console.error('Error submitting interview solution:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit solution',
      error: error.message,
    });
  }
}

/**
 * Get interview report
 * GET /api/interview/report/:reportId
 */
export async function getInterviewReport(req, res) {
  try {
    const { reportId } = req.params;
    const userId = req.user.id;

    const report = await InterviewModel.getReport(reportId);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    if (report.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const performanceCalc = PerformanceCalc.calculateInterviewScore({
      totalProblems: report.total_problems,
      solvedProblems: report.problems_solved,
      totalTime: report.total_time,
      averageTimePerProblem: report.average_time_per_problem,
    });

    res.json({
      success: true,
      report: {
        id: report.id,
        totalProblems: report.total_problems,
        problemsSolved: report.problems_solved,
        accuracy: Math.round((report.problems_solved / report.total_problems) * 100),
        totalTime: report.total_time,
        avgTimePerProblem: report.average_time_per_problem,
        performanceSummary: report.performance_summary,
        score: performanceCalc,
        createdAt: report.created_at,
      },
    });
  } catch (error) {
    console.error('Error fetching interview report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch interview report',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * AI CODE EXPLANATION CONTROLLER
 * ==========================================
 */

/**
 * Explain code using AI
 * POST /api/ai/explain
 */
export async function explainCode(req, res) {
  try {
    const { code, language, focusArea } = req.body;

    if (!code || code.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Code is required',
      });
    }

    const explanation = await AIExplainer.explainCode(code, language, focusArea);

    // Also provide code analysis
    const analysis = CodeAnalyzer.analyzeCode(code, language);

    res.json({
      success: true,
      explanation: explanation.explanation,
      analysis,
      metadata: {
        language: explanation.language,
        codeLength: explanation.codeLength,
        timestamp: explanation.timestamp,
      },
    });
  } catch (error) {
    console.error('Error explaining code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to explain code',
      error: error.message,
    });
  }
}

/**
 * ==========================================
 * OFFLINE SYNC CONTROLLER
 * ==========================================
 */

/**
 * Sync offline submissions
 * POST /api/sync/submissions
 */
export async function syncSubmissions(req, res) {
  try {
    const { submissions } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(submissions)) {
      return res.status(400).json({
        success: false,
        message: 'Submissions must be an array',
      });
    }

    const syncResult = await OfflineSyncModel.syncSubmissions(userId, submissions);

    res.json({
      success: true,
      syncResult: {
        syncedCount: syncResult.syncedCount,
        conflictCount: syncResult.conflictCount,
        total: syncResult.results.length + syncResult.conflicts.length,
      },
      conflicts: syncResult.conflicts,
    });
  } catch (error) {
    console.error('Error syncing submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync submissions',
      error: error.message,
    });
  }
}

/**
 * Resolve sync conflict
 * POST /api/sync/conflicts/:logId/resolve
 */
export async function resolveConflict(req, res) {
  try {
    const { logId } = req.params;
    const { resolution } = req.body;

    if (!['KEEP_LOCAL', 'KEEP_SERVER', 'MERGE'].includes(resolution)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resolution type',
      });
    }

    await OfflineSyncModel.resolveConflict(logId, resolution);

    res.json({
      success: true,
      message: 'Conflict resolved',
    });
  } catch (error) {
    console.error('Error resolving conflict:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve conflict',
      error: error.message,
    });
  }
}

/**
 * Get sync history
 * GET /api/sync/history?limit=50
 */
export async function getSyncHistory(req, res) {
  try {
    const userId = req.user.id;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const history = await OfflineSyncModel.getSyncHistory(userId, limit);

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Error fetching sync history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sync history',
      error: error.message,
    });
  }
}


