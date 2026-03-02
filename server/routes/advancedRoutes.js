/**
 * Advanced Routes for CP Platform
 * 
 * Comprehensive API routes for all advanced features:
 * - Code Replay
 * - Code Comparison
 * - Compression Scoring
 * - Battle Mode
 * - Team Contests
 * - Interview Mode
 * - AI Explanation
 * - Offline Sync
 */

import express from 'express';
import * as advancedController from '../controllers/advancedController.js';
import { authenticateToken } from '../middlewares/auth.js';
import { aiLimiter, submitLimiter, battleLimiter } from '../middlewares/rateLimit.js';
import {
  validateReplayInput,
  validateBattleInput,
  validateBattleSubmission,
  validateTeamInput,
  validateContestInput,
  validateInterviewInput,
  validateInterviewSubmission,
  validateExplainInput,
  validateSyncInput,
  validateCompressionInput,
  sanitizeCode,
} from '../middlewares/advancedValidation.js';

const router = express.Router();

/**
 * ==========================================
 * CODE REPLAY ROUTES
 * ==========================================
 */

/**
 * Save replay data after successful execution
 * POST /api/replay/save
 */
router.post(
  '/replay/save',
  authenticateToken,
  sanitizeCode,
  validateReplayInput,
  advancedController.saveReplay
);

/**
 * Fetch complete replay for a submission
 * GET /api/replay/:submissionId
 */
router.get(
  '/replay/:submissionId',
  authenticateToken,
  advancedController.getReplayData
);

/**
 * Get user's replay history
 * GET /api/replay/history?limit=10&offset=0
 */
router.get(
  '/replay/history',
  authenticateToken,
  advancedController.getReplayHistory
);

/**
 * ==========================================
 * CODE COMPARISON ROUTES
 * ==========================================
 */

/**
 * Get best submissions for a problem
 * GET /api/submissions/best/:problemId?metric=time&limit=5
 */
router.get(
  '/submissions/best/:problemId',
  authenticateToken,
  advancedController.getBestSubmissions
);

/**
 * Compare your submission with best submissions
 * GET /api/submissions/:submissionId/compare
 */
router.get(
  '/submissions/:submissionId/compare',
  authenticateToken,
  advancedController.compareSubmission
);

/**
 * ==========================================
 * COMPRESSION SCORE ROUTES
 * ==========================================
 */

/**
 * Calculate compression score for a submission
 * POST /api/compression/calculate
 */
router.post(
  '/compression/calculate',
  authenticateToken,
  sanitizeCode,
  validateCompressionInput,
  advancedController.calculateCompressionScore
);

/**
 * Get compression stats for a problem
 * GET /api/compression/stats/:problemId
 */
router.get(
  '/compression/stats/:problemId',
  authenticateToken,
  advancedController.getCompressionStats
);

/**
 * ==========================================
 * BATTLE MODE ROUTES
 * ==========================================
 */

/**
 * Create a new battle room
 * POST /api/battle/create
 */
router.post(
  '/battle/create',
  authenticateToken,
  battleLimiter,
  validateBattleInput,
  advancedController.createBattle
);

/**
 * Join existing battle
 * POST /api/battle/:battleId/join
 */
router.post(
  '/battle/:battleId/join',
  authenticateToken,
  battleLimiter,
  advancedController.joinBattle
);

/**
 * Get battle details
 * GET /api/battle/:battleId
 */
router.get(
  '/battle/:battleId',
  authenticateToken,
  advancedController.getBattle
);

/**
 * Submit solution in battle
 * POST /api/battle/:battleId/submit
 */
router.post(
  '/battle/:battleId/submit',
  authenticateToken,
  submitLimiter,
  validateBattleSubmission,
  advancedController.submitBattleCode
);

/**
 * Get user's battle history
 * GET /api/battle/history?limit=10
 */
router.get(
  '/battle/history',
  authenticateToken,
  advancedController.getBattleHistory
);

/**
 * ==========================================
 * TEAM ROUTES
 * ==========================================
 */

/**
 * Create a team
 * POST /api/teams
 */
router.post(
  '/teams',
  authenticateToken,
  validateTeamInput,
  advancedController.createTeam
);

/**
 * Get team details
 * GET /api/teams/:teamId
 */
router.get(
  '/teams/:teamId',
  advancedController.getTeam
);

/**
 * Join a team
 * POST /api/teams/:teamId/join
 */
router.post(
  '/teams/:teamId/join',
  authenticateToken,
  advancedController.joinTeam
);

/**
 * ==========================================
 * TEAM CONTEST ROUTES
 * ==========================================
 */

/**
 * Create team contest
 * POST /api/team-contests
 */
router.post(
  '/team-contests',
  authenticateToken,
  validateContestInput,
  advancedController.createTeamContest
);

/**
 * Get team contest leaderboard
 * GET /api/team-contests/:contestId/leaderboard?limit=50
 */
router.get(
  '/team-contests/:contestId/leaderboard',
  advancedController.getContestLeaderboard
);

/**
 * ==========================================
 * INTERVIEW MODE ROUTES
 * ==========================================
 */

/**
 * Start interview session
 * POST /api/interview/start
 */
router.post(
  '/interview/start',
  authenticateToken,
  validateInterviewInput,
  advancedController.startInterview
);

/**
 * Submit interview solution
 * POST /api/interview/:sessionId/submit
 */
router.post(
  '/interview/:sessionId/submit',
  authenticateToken,
  submitLimiter,
  validateInterviewSubmission,
  advancedController.submitInterview
);

/**
 * Get interview report
 * GET /api/interview/report/:reportId
 */
router.get(
  '/interview/report/:reportId',
  authenticateToken,
  advancedController.getInterviewReport
);

/**
 * ==========================================
 * AI CODE EXPLANATION ROUTES
 * ==========================================
 */

/**
 * Explain code using AI
 * POST /api/ai/explain
 */
router.post(
  '/ai/explain',
  authenticateToken,
  aiLimiter,
  sanitizeCode,
  validateExplainInput,
  advancedController.explainCode
);

/**
 * ==========================================
 * OFFLINE SYNC ROUTES
 * ==========================================
 */

/**
 * Sync offline submissions
 * POST /api/sync/submissions
 */
router.post(
  '/sync/submissions',
  authenticateToken,
  validateSyncInput,
  advancedController.syncSubmissions
);

/**
 * Resolve sync conflict
 * POST /api/sync/conflicts/:logId/resolve
 */
router.post(
  '/sync/conflicts/:logId/resolve',
  authenticateToken,
  advancedController.resolveConflict
);

/**
 * Get sync history
 * GET /api/sync/history?limit=50
 */
router.get(
  '/sync/history',
  authenticateToken,
  advancedController.getSyncHistory
);

/**
 * ==========================================
 * HEALTH CHECK & STATUS
 * ==========================================
 */

/**
 * Advanced features status
 * GET /api/advanced/status
 */
router.get('/advanced/status', (req, res) => {
  res.json({
    success: true,
    status: 'OPERATIONAL',
    features: {
      'Code Replay': { status: 'ENABLED', version: '1.0.0' },
      'Code Comparison': { status: 'ENABLED', version: '1.0.0' },
      'Compression Score': { status: 'ENABLED', version: '1.0.0' },
      'Battle Mode': { status: 'ENABLED', version: '1.0.0' },
      'Team Contests': { status: 'ENABLED', version: '1.0.0' },
      'Interview Mode': { status: 'ENABLED', version: '1.0.0' },
      'AI Explanation': { status: 'ENABLED', version: '1.0.0' },
      'Offline Sync': { status: 'ENABLED', version: '1.0.0' },
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;
