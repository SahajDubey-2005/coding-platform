import express from 'express';
import * as authController from '../controllers/authController.js';
import * as problemController from '../controllers/problemController.js';
import * as advancedController from '../controllers/advancedController.js';
import { authenticateToken, optionalAuth } from '../middlewares/auth.js';
import { authLimiter, submitLimiter, aiLimiter } from '../middlewares/rateLimit.js';
console.log("AuthController:", authController);
console.log("ProblemController:", problemController);
console.log("AdvancedController:", advancedController);
console.log("authenticateToken:", authenticateToken);

const router = express.Router();

/**
 * Authentication Routes
 */
router.post('/auth/signup', authLimiter, authController.signup);
router.post('/auth/verify-otp', authLimiter, authController.verifyOtp);
router.post('/auth/login', authLimiter, authController.login);
router.get('/auth/profile', authenticateToken, authController.getProfile);
router.put('/auth/profile', authenticateToken, authController.updateProfile);
router.get('/auth/leaderboard', authController.getLeaderboard);

/**
 * Problem Routes
 */
router.get('/problems', optionalAuth, problemController.getAllProblems);
router.get('/problems/:id', optionalAuth, problemController.getProblemById);
router.post('/problems', authenticateToken, problemController.createProblem);
router.get('/problems/:id/test-cases', authenticateToken, problemController.getTestCases);

/**
 * Submission Routes
 */
router.post('/submissions/submit', authenticateToken, submitLimiter, problemController.submitCode);
router.get('/submissions/:problemId', authenticateToken, problemController.getUserSubmissions);

/**
 * Code Replay Routes
 */
router.get('/replay/:submissionId', authenticateToken, advancedController.getReplayData);

/**
 * Code Comparison Routes
 */
router.get('/submissions/best/:problemId', authenticateToken, advancedController.getBestSubmissions);

/**
 * Code Compression Score Routes
 */
router.get('/compression/:submissionId', authenticateToken, advancedController.getCompressionStats);
//router.get('/compression/:submissionId', authenticateToken, advancedController.getCompressionScore);

/**
 * Battle Mode Routes
 */
router.post('/battle/create', authenticateToken, advancedController.createBattle);
router.get('/battle/:battleId', authenticateToken, advancedController.getBattle);

/**
 * Team Routes
 */
router.post('/teams', authenticateToken, advancedController.createTeam);
router.get('/teams/:teamId', advancedController.getTeam);
router.post('/teams/:teamId/join', authenticateToken, advancedController.joinTeam);

/**
 * Interview Mode Routes
 */
router.post('/interview/start', authenticateToken, advancedController.startInterview);
router.post('/interview/:sessionId/submit', authenticateToken, advancedController.submitInterview);
router.get('/interview/report/:reportId', authenticateToken, advancedController.getInterviewReport);

/**
 * AI Routes
 */
router.post('/ai/explain', authenticateToken, aiLimiter, advancedController.explainCode);

/**
 * Offline Sync Routes
 */
router.post('/sync/submissions', authenticateToken, advancedController.syncSubmissions);

export default router;
