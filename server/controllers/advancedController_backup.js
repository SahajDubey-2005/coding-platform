import { Submission, Problem } from '../models/index.js';
import { ReplaySession, ReplayStep, Battle, BattleParticipant, Team, TeamMember, InterviewSession, InterviewReport } from '../models/advanced.js';
import { getRandomProblems, calculateInterviewMetrics, getCompressionBreakdown, getImprovementTips } from '../utils/helpers.js';

/**
 * Code Replay Controller
 */

export const getReplayData = async (req, res) => {
  try {
    const userId = req.userId;
    const { submissionId } = req.params;

    // Verify ownership
    const submission = await Submission.findById(submissionId);
    if (!submission || submission.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access',
      });
    }

    if (submission.status !== 'ACCEPTED') {
      return res.status(400).json({
        success: false,
        message: 'Replay data only available for accepted submissions',
      });
    }

    // Get replay session
    const replaySession = await ReplaySession.findBySubmissionId(submissionId);
    if (!replaySession) {
      return res.status(404).json({
        success: false,
        message: 'Replay data not found',
      });
    }

    // Get replay steps
    const steps = await ReplaySession.getSteps(replaySession.id);

    res.json({
      success: true,
      data: {
        sessionId: replaySession.id,
        code: submission.code,
        language: submission.language,
        totalSteps: replaySession.total_steps,
        executionTime: replaySession.execution_time,
        steps: steps.map(step => ({
          stepNumber: step.step_number,
          lineNumber: step.line_number,
          variables: JSON.parse(step.variables || '{}'),
          output: step.output,
        })),
      },
    });
  } catch (error) {
    console.error('Get replay error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch replay data',
      error: error.message,
    });
  }
};

/**
 * Code Comparison Controller
 * Get best submissions for a problem for comparison
 */

export const getBestSubmissions = async (req, res) => {
  try {
    const { problemId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 3, 10);

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found',
      });
    }

    const bestSubmissions = await Submission.getBestSubmissions(problemId, limit);

    res.json({
      success: true,
      data: bestSubmissions.map(sub => ({
        userId: sub.user_id,
        username: sub.username,
        code: sub.code,
        language: sub.language,
        executionTime: sub.execution_time,
        memoryUsed: sub.memory_used,
        codeSize: sub.code_size,
        compressionScore: sub.compression_score,
      })),
    });
  } catch (error) {
    console.error('Get best submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch best submissions',
      error: error.message,
    });
  }
};

/**
 * Code Compression Score Controller
 */

export const getCompressionScore = async (req, res) => {
  try {
    const userId = req.userId;
    const { submissionId } = req.params;

    const submission = await Submission.findById(submissionId);
    if (!submission || submission.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access',
      });
    }

    const breakdown = getCompressionBreakdown(submission.compression_score);
    const tips = getImprovementTips(submission.compression_score, breakdown);

    res.json({
      success: true,
      data: {
        score: submission.compression_score,
        breakdown,
        tips,
        metrics: {
          codeSize: submission.code_size,
          executionTime: submission.execution_time,
          lineCount: submission.code.split('\n').length,
        },
      },
    });
  } catch (error) {
    console.error('Get compression score error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch compression score',
      error: error.message,
    });
  }
};

/**
 * Battle Mode Controllers
 */

export const createBattle = async (req, res) => {
  try {
    const userId = req.userId;
    const { problemId } = req.body;

    if (!problemId) {
      return res.status(400).json({
        success: false,
        message: 'Problem ID is required',
      });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found',
      });
    }

    // Create battle room
    const battleId = await Battle.create({
      problem_id: problemId,
      duration: 300,
    });

    // Add first participant
    await BattleParticipant.addParticipant({
      battle_id: battleId,
      user_id: userId,
    });

    res.status(201).json({
      success: true,
      message: 'Battle created, waiting for opponent',
      data: {
        battleId,
        problemId,
        status: 'WAITING',
      },
    });
  } catch (error) {
    console.error('Create battle error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create battle',
      error: error.message,
    });
  }
};

export const getBattle = async (req, res) => {
  try {
    const { battleId } = req.params;

    const battle = await Battle.findById(battleId);
    if (!battle) {
      return res.status(404).json({
        success: false,
        message: 'Battle not found',
      });
    }

    const participants = await BattleParticipant.getByBattleId(battleId);
    const problem = await Problem.findById(battle.problem_id);

    res.json({
      success: true,
      data: {
        battleId: battle.id,
        problem: {
          id: problem.id,
          title: problem.title,
          difficulty: problem.difficulty,
        },
        participants: participants.map(p => ({
          userId: p.user_id,
          status: p.status,
          submissionId: p.submission_id,
          isWinner: p.is_winner,
        })),
        status: battle.status,
        winnerId: battle.winner_id,
        createdAt: battle.created_at,
      },
    });
  } catch (error) {
    console.error('Get battle error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch battle',
      error: error.message,
    });
  }
};

/**
 * Team Contests Controllers
 */

export const createTeam = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, description } = req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Team name must be at least 3 characters',
      });
    }

    const teamId = await Team.create({
      name,
      owner_id: userId,
      description,
    });

    // Add owner as member
    await TeamMember.addMember(teamId, userId, 'OWNER');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { teamId, name },
    });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create team',
      error: error.message,
    });
  }
};

export const getTeam = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    const members = await TeamMember.getByTeamId(teamId);

    res.json({
      success: true,
      data: {
        id: team.id,
        name: team.name,
        description: team.description,
        ownerId: team.owner_id,
        score: team.score,
        memberCount: team.member_count,
        members: members.map(m => ({
          userId: m.id,
          username: m.username,
          displayName: m.display_name,
          role: m.role,
          joinedAt: m.joined_at,
        })),
      },
    });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team',
      error: error.message,
    });
  }
};

export const joinTeam = async (req, res) => {
  try {
    const userId = req.userId;
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    const isMember = await TeamMember.isMember(teamId, userId);
    if (isMember) {
      return res.status(409).json({
        success: false,
        message: 'Already a member of this team',
      });
    }

    await TeamMember.addMember(teamId, userId, 'MEMBER');

    res.json({
      success: true,
      message: 'Joined team successfully',
      data: { teamId },
    });
  } catch (error) {
    console.error('Join team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join team',
      error: error.message,
    });
  }
};

/**
 * Interview Mode Controllers
 */

export const startInterview = async (req, res) => {
  try {
    const userId = req.userId;
    const { duration = 1800, problemCount = 3 } = req.body;

    // Get random problems from database
    // In production, you'd fetch actual problems
    const allProblems = await Problem.getAll(100, 0);
    const selectedProblems = getRandomProblems(problemCount, allProblems);

    const sessionId = await InterviewSession.create({
      user_id: userId,
      duration,
      problems_assigned: selectedProblems.map(p => p.id),
    });

    res.status(201).json({
      success: true,
      message: 'Interview session started',
      data: {
        sessionId,
        problems: selectedProblems.map(p => ({
          id: p.id,
          title: p.title,
          difficulty: p.difficulty,
        })),
        duration,
      },
    });
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start interview',
      error: error.message,
    });
  }
};

export const submitInterview = async (req, res) => {
  try {
    const userId = req.userId;
    const { sessionId } = req.params;

    const session = await InterviewSession.findById(sessionId);
    if (!session || session.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access',
      });
    }

    // End session
    await InterviewSession.updateStatus(sessionId, 'COMPLETED');

    // Calculate metrics (in production, aggregate from submissions)
    const metrics = calculateInterviewMetrics(
      JSON.parse(session.problems_assigned),
      [],
      session.duration
    );

    // Create report
    const reportId = await InterviewReport.create({
      interview_session_id: sessionId,
      user_id: userId,
      total_problems: metrics.totalAttempts,
      problems_solved: metrics.problemsSolved,
      total_time: metrics.totalTime,
      average_time_per_problem: Math.round(metrics.avgTimePerProblem),
      accuracy: metrics.accuracy,
      performance_summary: metrics,
    });

    res.json({
      success: true,
      message: 'Interview completed',
      data: {
        reportId,
        metrics,
      },
    });
  } catch (error) {
    console.error('Submit interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit interview',
      error: error.message,
    });
  }
};

export const getInterviewReport = async (req, res) => {
  try {
    const userId = req.userId;
    const { reportId } = req.params;

    const report = await InterviewReport.findById(reportId);
    if (!report || report.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access',
      });
    }

    res.json({
      success: true,
      data: {
        reportId: report.id,
        totalProblems: report.total_problems,
        problemsSolved: report.problems_solved,
        totalTime: report.total_time,
        averageTimePerProblem: report.average_time_per_problem,
        accuracy: report.accuracy,
        performanceSummary: JSON.parse(report.performance_summary || '{}'),
        createdAt: report.created_at,
      },
    });
  } catch (error) {
    console.error('Get interview report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch interview report',
      error: error.message,
    });
  }
};

/**
 * AI Explain Code Controller
 */

export const explainCode = async (req, res) => {
  try {
    const userId = req.userId;
    const { code, language } = req.body;

    if (!code || code.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Code is required',
      });
    }

    // TODO: Implement AI API call to external service
    // For now, return placeholder response

    const explanation = `
    This ${language} code demonstrates:
    1. Input processing
    2. Algorithm implementation
    3. Output formatting

    The solution uses a systematic approach to solve the problem efficiently.
    `;

    res.json({
      success: true,
      data: {
        explanation: explanation.trim(),
        language,
        codeLength: code.length,
      },
    });
  } catch (error) {
    console.error('Explain code error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to explain code',
      error: error.message,
    });
  }
};

/**
 * Offline Sync Controller
 */

export const syncSubmissions = async (req, res) => {
  try {
    const userId = req.userId;
    const { submissions } = req.body;

    if (!Array.isArray(submissions)) {
      return res.status(400).json({
        success: false,
        message: 'Submissions must be an array',
      });
    }

    // Process each submission
    const syncResults = [];

    for (const submission of submissions) {
      try {
        const localTimestamp = new Date(submission.timestamp);
        
        // Check for conflicts
        const existingSubmission = await Submission.findById(submission.id);
        
        if (existingSubmission && existingSubmission.updated_at > localTimestamp) {
          syncResults.push({
            submissionId: submission.id,
            status: 'CONFLICT',
            message: 'Server version is newer',
          });
        } else {
          // Save or update submission
          await Submission.update(submission.id, {
            ...submission,
            updated_at: new Date(),
          });

          syncResults.push({
            submissionId: submission.id,
            status: 'SYNCED',
          });
        }
      } catch (error) {
        syncResults.push({
          submissionId: submission.id,
          status: 'ERROR',
          message: error.message,
        });
      }
    }

    res.json({
      success: true,
      message: 'Offline sync completed',
      data: { results: syncResults },
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({
      success: false,
      message: 'Sync failed',
      error: error.message,
    });
  }
};


