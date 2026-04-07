import { Problem, TestCase, Submission } from '../models/index.js';
import { executeCode, compareOutput } from '../utils/codeRunner.js';
import { calculateCompressionScore, getCompressionBreakdown, getImprovementTips } from '../utils/helpers.js';
import { ReplaySession, ReplayStep } from '../models/advanced.js';

/**
 * Mock Problems Data - for when database is unavailable
 */
const MOCK_PROBLEMS = [
  {
    id: 1,
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.',
    difficulty: 'Easy',
    time_limit: 2000,
    memory_limit: 256,
    tags: JSON.stringify(['array', 'hashmap']),
    accepted: 1250,
    submitted: 5000,
    created_at: new Date(),
  },
  {
    id: 2,
    title: 'Binary Tree Inorder',
    description: 'Given the root of a binary tree, return the inorder traversal of its nodes values.',
    difficulty: 'Medium',
    time_limit: 3000,
    memory_limit: 512,
    tags: JSON.stringify(['tree', 'dfs']),
    accepted: 890,
    submitted: 2100,
    created_at: new Date(),
  },
  {
    id: 3,
    title: 'Shortest Path',
    description: 'Find the shortest path between two nodes in a graph using Dijkstra algorithm.',
    difficulty: 'Hard',
    time_limit: 5000,
    memory_limit: 512,
    tags: JSON.stringify(['graph', 'dijkstra']),
    accepted: 340,
    submitted: 1200,
    created_at: new Date(),
  },
  {
    id: 4,
    title: 'Longest Palindromic Substring',
    description: 'Given a string s, return the longest palindromic substring in s.',
    difficulty: 'Medium',
    time_limit: 3000,
    memory_limit: 256,
    tags: JSON.stringify(['string', 'dp']),
    accepted: 560,
    submitted: 1800,
    created_at: new Date(),
  },
  {
    id: 5,
    title: 'Merge Intervals',
    description: 'Given an array of intervals, merge all overlapping intervals.',
    difficulty: 'Easy',
    time_limit: 2000,
    memory_limit: 256,
    tags: JSON.stringify(['intervals', 'sorting']),
    accepted: 2100,
    submitted: 4200,
    created_at: new Date(),
  },
  {
    id: 6,
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid.',
    difficulty: 'Easy',
    time_limit: 2000,
    memory_limit: 256,
    tags: JSON.stringify(['stack', 'string']),
    accepted: 3400,
    submitted: 6200,
    created_at: new Date(),
  },
  {
    id: 7,
    title: 'Reverse Integer',
    description: 'Given a signed 32-bit integer x, return x with its digits reversed.',
    difficulty: 'Easy',
    time_limit: 2000,
    memory_limit: 256,
    tags: JSON.stringify(['math', 'string']),
    accepted: 2800,
    submitted: 5100,
    created_at: new Date(),
  },
  {
    id: 8,
    title: 'Container With Most Water',
    description: 'You are given an integer array height of length n. There are n vertical lines drawn at position i.',
    difficulty: 'Medium',
    time_limit: 3000,
    memory_limit: 256,
    tags: JSON.stringify(['array', 'twopointer']),
    accepted: 1120,
    submitted: 2340,
    created_at: new Date(),
  },
  {
    id: 9,
    title: 'Median of Two Sorted Arrays',
    description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.',
    difficulty: 'Hard',
    time_limit: 5000,
    memory_limit: 512,
    tags: JSON.stringify(['array', 'binarysearch']),
    accepted: 420,
    submitted: 1800,
    created_at: new Date(),
  },
  {
    id: 10,
    title: 'Longest Substring Without Repeating',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    difficulty: 'Medium',
    time_limit: 3000,
    memory_limit: 256,
    tags: JSON.stringify(['string', 'slidingwindow']),
    accepted: 1650,
    submitted: 3200,
    created_at: new Date(),
  },
  {
    id: 11,
    title: 'Regular Expression Matching',
    description: 'Given an input string s and a pattern p, implement regular expression matching with support for . and *.',
    difficulty: 'Hard',
    time_limit: 5000,
    memory_limit: 512,
    tags: JSON.stringify(['dynamicprogramming', 'regex']),
    accepted: 380,
    submitted: 1500,
    created_at: new Date(),
  },
  {
    id: 12,
    title: 'Trapping Rain Water',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    difficulty: 'Hard',
    time_limit: 5000,
    memory_limit: 512,
    tags: JSON.stringify(['array', 'dynamicprogramming']),
    accepted: 510,
    submitted: 1900,
    created_at: new Date(),
  },
];

/**
 * Problem Controller
 * Handles problem retrieval and submission
 */

export const getAllProblems = async (req, res) => {
  try {
    const { difficulty, topic, search } = req.query;

    // ✅ SAFE parsing (NO NaN issue)
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = Math.min(parseInt(req.query.offset) || 0, 10000);

    try {
      const problems = await Problem.getAll(
        limit,
        offset,
        { difficulty, topic, search }
      );

      return res.json({
        success: true,
        data: problems,
      });

    } catch (dbError) {
      console.log('Database unavailable, using mock data:', dbError.message);

      let problems = MOCK_PROBLEMS;

      // ✅ Filters
      if (difficulty) {
        problems = problems.filter(
          (p) => p.difficulty.toLowerCase() === difficulty.toLowerCase()
        );
      }

      if (topic) {
        problems = problems.filter(
          (p) => p.topic?.toLowerCase().includes(topic.toLowerCase())
        );
      }

      if (search) {
        const q = search.toLowerCase();
        problems = problems.filter(
          (p) => p.title.toLowerCase().includes(q)
        );
      }

      // ✅ SAFE slicing
      return res.json({
        success: true,
        data: problems.slice(offset, offset + limit),
        _note: 'Using mock data - database connection failed',
      });
    }

  } catch (error) {
    console.error('Get problems error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch problems',
      error: error.message,
    });
  }
};

/**
 * Get single problem with test cases
 */
export const getProblemById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try database first
    try {
      const problem = await Problem.findById(id);
      if (!problem) {
        return res.status(404).json({
          success: false,
          message: 'Problem not found',
        });
      }

      // Get public test cases only
      const testCases = await TestCase.getByProblemId(id, true);

      return res.json({
        success: true,
        data: {
          ...problem,
          tags: JSON.parse(problem.tags || '[]'),
          testCasesCount: testCases.length,
        },
      });
    } catch (dbError) {
      // If database fails, use mock data
      console.log('Database unavailable, using mock data:', dbError.message);
      const mockProblem = MOCK_PROBLEMS.find(p => p.id === parseInt(id));
      
      if (!mockProblem) {
        return res.status(404).json({
          success: false,
          message: 'Problem not found',
        });
      }

      return res.json({
        success: true,
        data: {
          ...mockProblem,
          tags: JSON.parse(mockProblem.tags),
          testCasesCount: 5,
          _note: 'Using mock data - database connection failed',
        },
      });
    }
  } catch (error) {
    console.error('Get problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch problem',
      error: error.message,
    });
  }
};

/**
 * Get test cases for a problem (admin only)
 */
export const getTestCases = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Verify ownership or admin status
    const problem = await Problem.findById(id);
    if (!problem || problem.author_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access',
      });
    }

    const testCases = await TestCase.getByProblemId(id, false);

    res.json({
      success: true,
      data: testCases,
    });
  } catch (error) {
    console.error('Get test cases error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test cases',
      error: error.message,
    });
  }
};

/**
 * Create problem (admin only)
 */
export const createProblem = async (req, res) => {
  try {
    const userId = req.userId;
    const { title, description, difficulty, topic, tags, timeLimit, memoryLimit, testCases } = req.body;

    // TODO: Add admin check

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required',
      });
    }

    const problemId = await Problem.create({
      title,
      description,
      difficulty: difficulty || 'MEDIUM',
      topic,
      tags: tags || [],
      time_limit: timeLimit || 1000,
      memory_limit: memoryLimit || 256,
      author_id: userId,
    });

    // Add test cases
    if (testCases && Array.isArray(testCases)) {
      for (let i = 0; i < testCases.length; i++) {
        await TestCase.create({
          problem_id: problemId,
          input_data: testCases[i].input,
          expected_output: testCases[i].output,
          display_order: i + 1,
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Problem created successfully',
      data: { id: problemId },
    });
  } catch (error) {
    console.error('Create problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create problem',
      error: error.message,
    });
  }
};

/**
 * Submit code for a problem
 */
export const submitCode = async (req, res) => {
  try {
    const userId = req.userId;
    const { problemId, code, language } = req.body;

    if (!problemId || !code || !language) {
      return res.status(400).json({
        success: false,
        message: 'Problem ID, code, and language are required',
      });
    }

    if (code.length > 1048576) {
      return res.status(400).json({
        success: false,
        message: 'Code size exceeds maximum limit',
      });
    }

    // Get problem and test cases
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found',
      });
    }

    const testCases = await TestCase.getByProblemId(problemId, true);
    if (testCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No test cases found for this problem',
      });
    }

    // Create submission record
    const submissionId = await Submission.create({
      user_id: userId,
      problem_id: problemId,
      code,
      language,
      status: 'PENDING',
      code_size: code.length,
    });

    // Execute code against all test cases
    let passedCount = 0;
    let failureReason = null;
    let firstFailureOutput = null;
    let totalExecutionTime = 0;
    let replayData = [];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];

      // Execute code
      const result = await executeCode(code, language, testCase.input_data, {
        timeout: problem.time_limit,
      });

      totalExecutionTime += result.executionTime || 0;

      if (!result.success) {
        failureReason = 'COMPILATION_ERROR';
        if (result.error.includes('timeout')) {
          failureReason = 'TIME_LIMIT_EXCEEDED';
        }
        firstFailureOutput = result.error;
        break;
      }

      // Compare output
      const comparison = compareOutput(result.output, testCase.expected_output, language);
      if (!comparison.match) {
        failureReason = 'WRONG_ANSWER';
        firstFailureOutput = `Test case ${i + 1}: ${comparison.message}`;
        break;
      }

      passedCount++;
      replayData.push({
        testCaseIndex: i,
        output: result.output,
        executionTime: result.executionTime,
      });
    }

    // Calculate compression score
    const compressionScore = calculateCompressionScore(
      code.length,
      code.split('\n').length,
      totalExecutionTime,
      0 // Memory tracking would need child_process stats
    );

    // Determine status
    const isAccepted = passedCount === testCases.length;
    const status = isAccepted ? 'ACCEPTED' : failureReason;

    // Update submission
    const updatedSubmission = await Submission.update(submissionId, {
      status,
      verdict: failureReason,
      execution_time: Math.round(totalExecutionTime / Math.max(1, passedCount)),
      compression_score: compressionScore,
      test_cases_passed: passedCount,
      test_cases_total: testCases.length,
      output: firstFailureOutput || (isAccepted ? 'All tests passed' : 'See verdict'),
    });

    // Save replay data if accepted
    if (isAccepted) {
      const replaySessionId = await ReplaySession.create({
        submission_id: submissionId,
        user_id: userId,
        problem_id: problemId,
        language,
        total_steps: replayData.length,
        execution_time: totalExecutionTime,
      });

      // Save replay steps
      const steps = replayData.map((data, index) => ({
        replay_session_id: replaySessionId,
        step_number: index,
        line_number: null,
        variables: { output: data.output },
        output: data.output,
        state_dump: data,
      }));

      if (steps.length > 0) {
        await ReplayStep.bulkCreate(steps);
      }
    }

    // Update user and problem statistics
    if (isAccepted) {
      const userStats = await Submission.getUserSubmissions(userId, problemId, 1);
      if (userStats.length === 1) {
        // First accepted submission
        await Problem.updateStats(problemId, { accepted: true, submitted: false });
      }
    }

    res.json({
      success: true,
      message: isAccepted ? 'Solution accepted!' : 'Solution failed',
      data: {
        submissionId,
        status,
        verdict: updatedSubmission.verdict,
        executionTime: updatedSubmission.execution_time,
        compressionScore: updatedSubmission.compression_score,
        testCasesPassed: updatedSubmission.test_cases_passed,
        testCasesTotal: updatedSubmission.test_cases_total,
        output: updatedSubmission.output,
      },
    });
  } catch (error) {
    console.error('Submit code error:', error);
    res.status(500).json({
      success: false,
      message: 'Code submission failed',
      error: error.message,
    });
  }
};

/**
 * Get user's submissions for a problem
 */
export const getUserSubmissions = async (req, res) => {
  try {
    const userId = req.userId;
    const { problemId, limit = 10 } = req.query;

    const submissions = await Submission.getUserSubmissions(userId, problemId, limit);

    res.json({
      success: true,
      data: submissions,
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
      error: error.message,
    });
  }
};

