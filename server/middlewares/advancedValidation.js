/**
 * Validation Middleware for Advanced Features
 * 
 * Validates input for:
 * - Replay operations
 * - Battle creation/joining
 * - Team management
 * - Interview sessions
 * - Offline sync
 */

export const validateReplayInput = (req, res, next) => {
  const { submissionId, problemId, code, language } = req.body;

  const errors = [];

  if (!submissionId || typeof submissionId !== 'number') {
    errors.push('Valid submissionId (number) is required');
  }

  if (!problemId || typeof problemId !== 'number') {
    errors.push('Valid problemId (number) is required');
  }

  if (!code || typeof code !== 'string' || code.trim().length === 0) {
    errors.push('Valid code (string) is required');
  }

  if (!language || !['python', 'javascript', 'java', 'cpp', 'c'].includes(language)) {
    errors.push('Valid language is required (python, javascript, java, cpp, c)');
  }

  if (code && code.length > 1048576) {
    errors.push('Code size exceeds maximum (1MB)');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateBattleInput = (req, res, next) => {
  const { problemId, duration } = req.body;

  const errors = [];

  if (!problemId || typeof problemId !== 'number') {
    errors.push('Valid problemId (number) is required');
  }

  if (duration && (typeof duration !== 'number' || duration < 60 || duration > 3600)) {
    errors.push('Duration must be between 60 and 3600 seconds');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateBattleSubmission = (req, res, next) => {
  const { submissionId } = req.body;

  if (!submissionId || typeof submissionId !== 'number') {
    return res.status(400).json({
      success: false,
      message: 'Valid submissionId (number) is required',
    });
  }

  next();
};

export const validateTeamInput = (req, res, next) => {
  const { name, description, isPublic } = req.body;

  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Team name is required');
  }

  if (name && name.length > 100) {
    errors.push('Team name cannot exceed 100 characters');
  }

  if (description && description.length > 500) {
    errors.push('Description cannot exceed 500 characters');
  }

  if (typeof isPublic !== 'undefined' && typeof isPublic !== 'boolean') {
    errors.push('isPublic must be boolean');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateContestInput = (req, res, next) => {
  const { name, description, problems, startTime, endTime, duration } = req.body;

  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Contest name is required');
  }

  if (name && name.length > 150) {
    errors.push('Contest name cannot exceed 150 characters');
  }

  if (!Array.isArray(problems) || problems.length === 0) {
    errors.push('At least one problem is required');
  }

  if (problems && !problems.every(p => typeof p === 'number')) {
    errors.push('All problem IDs must be numbers');
  }

  if (startTime && !isValidDate(startTime)) {
    errors.push('Invalid startTime');
  }

  if (endTime && !isValidDate(endTime)) {
    errors.push('Invalid endTime');
  }

  if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
    errors.push('endTime must be after startTime');
  }

  if (duration && (typeof duration !== 'number' || duration < 300 || duration > 2592000)) {
    errors.push('Duration must be between 300 and 2592000 seconds');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateInterviewInput = (req, res, next) => {
  const { problemIds, duration } = req.body;

  const errors = [];

  if (!Array.isArray(problemIds) || problemIds.length === 0) {
    errors.push('At least one problem ID is required');
  }

  if (problemIds && !problemIds.every(p => typeof p === 'number')) {
    errors.push('All problem IDs must be numbers');
  }

  if (problemIds && problemIds.length > 10) {
    errors.push('Maximum 10 problems per interview');
  }

  if (duration && (typeof duration !== 'number' || duration < 300 || duration > 7200)) {
    errors.push('Duration must be between 300 and 7200 seconds');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateInterviewSubmission = (req, res, next) => {
  const { problemIndex, submissionId } = req.body;

  const errors = [];

  if (typeof problemIndex !== 'number' || problemIndex < 0) {
    errors.push('Valid problemIndex (non-negative number) is required');
  }

  if (!submissionId || typeof submissionId !== 'number') {
    errors.push('Valid submissionId (number) is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateExplainInput = (req, res, next) => {
  const { code, language } = req.body;

  const errors = [];

  if (!code || typeof code !== 'string' || code.trim().length === 0) {
    errors.push('Valid code (string) is required');
  }

  if (code && code.length > 10000) {
    errors.push('Code size cannot exceed 10KB for explanation');
  }

  if (!language || !['python', 'javascript', 'java', 'cpp', 'c'].includes(language)) {
    errors.push('Valid language is required (python, javascript, java, cpp, c)');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateSyncInput = (req, res, next) => {
  const { submissions } = req.body;

  const errors = [];

  if (!Array.isArray(submissions)) {
    errors.push('submissions must be an array');
  }

  if (submissions && submissions.length > 100) {
    errors.push('Maximum 100 submissions per sync');
  }

  if (submissions) {
    submissions.forEach((sub, idx) => {
      if (!sub.problemId || typeof sub.problemId !== 'number') {
        errors.push(`Submission ${idx}: Valid problemId is required`);
      }
      if (!sub.code || typeof sub.code !== 'string') {
        errors.push(`Submission ${idx}: Valid code is required`);
      }
      if (!sub.language) {
        errors.push(`Submission ${idx}: language is required`);
      }
      if (!sub.createdAt || !isValidDate(sub.createdAt)) {
        errors.push(`Submission ${idx}: Valid createdAt timestamp is required`);
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

export const validateCompressionInput = (req, res, next) => {
  const { submissionId, code, language } = req.body;

  const errors = [];

  if (!submissionId || typeof submissionId !== 'number') {
    errors.push('Valid submissionId (number) is required');
  }

  if (!code || typeof code !== 'string' || code.trim().length === 0) {
    errors.push('Valid code (string) is required');
  }

  if (!language) {
    errors.push('language is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

/**
 * Helper function to validate date
 */
function isValidDate(dateString) {
  try {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  } catch {
    return false;
  }
}

/**
 * Sanitization helper
 */
export const sanitizeCode = (req, res, next) => {
  if (req.body.code && typeof req.body.code === 'string') {
    req.body.code = req.body.code
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
      .trim();
  }

  next();
};

export default {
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
};
