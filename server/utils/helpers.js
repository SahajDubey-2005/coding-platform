/**
 * Utility Helpers
 * Various helper functions for the backend
 */

/**
 * Calculate compression score based on code metrics
 * @param {number} charCount - Character count
 * @param {number} lineCount - Line count
 * @param {number} executionTime - Execution time (ms)
 * @param {number} memoryUsed - Memory usage (MB)
 * @returns {number} Score (0-100)
 */
export const calculateCompressionScore = (charCount, lineCount, executionTime, memoryUsed) => {
  // Normalize metrics
  const charScore = Math.max(0, 100 - (charCount / 10)); // Fewer characters = better
  const lineScore = Math.max(0, 100 - (lineCount / 5)); // Fewer lines = better
  const timeScore = Math.max(0, 100 - (executionTime / 50)); // Faster = better
  const memoryScore = Math.max(0, 100 - (memoryUsed / 2)); // Less memory = better

  // Weighted average
  const weights = {
    charScore: 0.25,
    lineScore: 0.25,
    timeScore: 0.25,
    memoryScore: 0.25,
  };

  const score = (
    charScore * weights.charScore +
    lineScore * weights.lineScore +
    timeScore * weights.timeScore +
    memoryScore * weights.memoryScore
  );

  return Math.min(100, Math.max(0, Math.round(score)));
};

/**
 * Calculate submission metrics breakdown
 */
export const getCompressionBreakdown = (score) => {
  const breakdown = {
    simplicity: Math.min(30, (score / 100) * 30),
    efficiency: Math.min(30, ((score - 30) / 70) * 30),
    readability: Math.min(40, ((score - 60) / 40) * 40),
    testCoverage: Math.min(20, 20), // Bonus for test coverage
  };

  return breakdown;
};

/**
 * Get improvement suggestions based on compression score
 */
export const getImprovementTips = (score, breakdown) => {
  const tips = [];

  if (breakdown.simplicity < 20) {
    tips.push('Consider refactoring your code for better simplicity and readability.');
  }

  if (breakdown.efficiency < 20) {
    tips.push('Your code has room for optimization. Check for redundant operations.');
  }

  if (breakdown.readability < 30) {
    tips.push('Improve variable naming and code structure for better readability.');
  }

  if (score < 50) {
    tips.push('Take time to review best practices and optimal solutions for this problem.');
  }

  return tips.length > 0 ? tips : ['Great job! Your solution is well-optimized.'];
};

/**
 * Generate random problem for interview mode
 */
export const getRandomProblems = (count = 3, allProblems = []) => {
  const shuffled = [...allProblems].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

/**
 * Calculate interview performance metrics
 */
export const calculateInterviewMetrics = (problems, attempts, timeSpent) => {
  const totalTime = timeSpent || 0;
  const avgTimePerProblem = problems.length > 0 ? totalTime / problems.length : 0;
  const accuracy = attempts.length > 0
    ? (attempts.filter(a => a.status === 'ACCEPTED').length / attempts.length) * 100
    : 0;

  return {
    totalTime,
    avgTimePerProblem,
    accuracy: Math.round(accuracy * 100) / 100,
    problemsSolved: attempts.filter(a => a.status === 'ACCEPTED').length,
    totalAttempts: attempts.length,
  };
};

/**
 * Format execution time
 */
export const formatExecutionTime = (ms) => {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Format memory usage
 */
export const formatMemory = (bytes) => {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
};

/**
 * Truncate string with ellipsis
 */
export const truncateString = (str, maxLength = 100) => {
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
};

/**
 * Generate unique submission ID
 */
export const generateSubmissionId = () => {
  return `SUB_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
};

/**
 * Validate test case input/output format
 */
export const validateTestCase = (input, output) => {
  if (!input || typeof input !== 'string') {
    throw new Error('Test case input must be a non-empty string');
  }

  if (!output || typeof output !== 'string') {
    throw new Error('Test case output must be a non-empty string');
  }

  if (input.length > 100000) {
    throw new Error('Test case input is too large');
  }

  if (output.length > 100000) {
    throw new Error('Test case output is too large');
  }

  return true;
};

/**
 * Sanitize HTML/code for display
 */
export const sanitizeOutput = (output, maxLength = 10000) => {
  let sanitized = output
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .substring(0, maxLength);

  return sanitized;
};

/**
 * Convert verdict to user-friendly message
 */
export const getVerdictMessage = (status) => {
  const messages = {
    ACCEPTED: '✓ Accepted',
    WRONG_ANSWER: '✗ Wrong Answer',
    RUNTIME_ERROR: '✗ Runtime Error',
    TIME_LIMIT_EXCEEDED: '✗ Time Limit Exceeded',
    COMPILATION_ERROR: '✗ Compilation Error',
    MEMORY_LIMIT_EXCEEDED: '✗ Memory Limit Exceeded',
    PENDING: 'Pending',
  };

  return messages[status] || 'Unknown';
};

export default {
  calculateCompressionScore,
  getCompressionBreakdown,
  getImprovementTips,
  getRandomProblems,
  calculateInterviewMetrics,
  formatExecutionTime,
  formatMemory,
  truncateString,
  generateSubmissionId,
  validateTestCase,
  sanitizeOutput,
  getVerdictMessage,
};
