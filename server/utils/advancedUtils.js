/**
 * Advanced Utilities for CP Platform
 * 
 * Utilities for:
 * - Code execution with replay capture
 * - AI code explanation
 * - Code analysis and metrics
 * - Battle randomization
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import config from '../config/config.js';

/**
 * ==========================================
 * CODE EXECUTION WITH REPLAY CAPTURE
 * ==========================================
 */

export const ExecutionWithReplay = {
  /**
   * Execute code with step-by-step replay capture
   * Simulates line-by-line execution and captures variable states
   */
  async executeWithSteps(code, language, testInputs) {
    try {
      const tempDir = path.join(process.cwd(), 'temp', `exec_${Date.now()}`);
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const extension = this.getExtension(language);
      const filePath = path.join(tempDir, `main.${extension}`);

      // Write code to file
      fs.writeFileSync(filePath, code);

      // Execute with timeout
      const result = await this.runProcess(filePath, language, testInputs);

      // Clean up
      fs.rmSync(tempDir, { recursive: true, force: true });

      return result;
    } catch (error) {
      console.error('Error executing code with replay:', error);
      throw error;
    }
  },

  /**
   * Run process and capture output
   */
  async runProcess(filePath, language, inputs) {
    return new Promise((resolve, reject) => {
      let command, args;

      const languageConfigs = {
        python: { cmd: 'python3', args: [filePath] },
        javascript: { cmd: 'node', args: [filePath] },
        java: { cmd: 'java', args: [filePath] },
        cpp: { cmd: './a.out', args: [] },
        c: { cmd: './a.out', args: [] },
      };

      const config = languageConfigs[language];
      if (!config) {
        return reject(new Error(`Unsupported language: ${language}`));
      }

      command = config.cmd;
      args = config.args;

      const process = spawn(command, args, {
        timeout: global.codeConfig?.timeout || 5000,
        maxBuffer: 10 * 1024 * 1024,
      });

      let stdout = '';
      let stderr = '';
      const startTime = Date.now();

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        const executionTime = Date.now() - startTime;

        if (code === 0 || code === null) {
          resolve({
            status: 'ACCEPTED',
            output: stdout,
            executionTime,
            memoryUsed: 0, // Would need to use /proc/[pid]/status in Linux
          });
        } else {
          resolve({
            status: 'RUNTIME_ERROR',
            output: stdout,
            error: stderr,
            executionTime,
          });
        }
      });

      process.on('error', (error) => {
        reject(error);
      });

      // Send input if provided
      if (inputs && typeof inputs === 'string') {
        process.stdin.write(inputs);
        process.stdin.end();
      }
    });
  },

  /**
   * Simulate step-by-step execution for replay
   * Parses code and tracks variable changes
   */
  captureExecutionSteps(code, language, executionOutput) {
    const steps = [];
    const lines = code.split('\n');
    const variables = {};

    // This is a simplified implementation
    // Real implementation would need proper AST parsing per language
    lines.forEach((line, index) => {
      if (line.trim() === '' || line.trim().startsWith('//')) {
        return;
      }

      // Extract variable assignments
      const assignmentMatch = line.match(/(\w+)\s*=\s*(.+)/);
      if (assignmentMatch) {
        const varName = assignmentMatch[1].trim();
        variables[varName] = assignmentMatch[2].trim();
      }

      // Create step
      steps.push({
        stepNumber: index + 1,
        lineNumber: index + 1,
        line: line.trim(),
        variables: { ...variables },
        output: '',
      });
    });

    return steps;
  },

  getExtension(language) {
    const extensions = {
      python: 'py',
      javascript: 'js',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
    };
    return extensions[language] || 'txt';
  },
};

/**
 * ==========================================
 * AI CODE EXPLANATION
 * ==========================================
 */

export const AIExplainer = {
  /**
   * Get AI-powered code explanation
   */
  async explainCode(code, language, focusArea = null) {
    try {
      if (!config.aiService.apiKey) {
        throw new Error('AI service not configured');
      }

      const prompt = this.buildPrompt(code, language, focusArea);

      const response = await axios.post(config.aiService.url, {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert code explanation assistant. Explain code clearly and concisely.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }, {
        headers: {
          'Authorization': `Bearer ${config.aiService.apiKey}`,
        },
      });

      return {
        explanation: response.data.choices[0].message.content,
        language,
        codeLength: code.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error getting AI explanation:', error);
      throw error;
    }
  },

  buildPrompt(code, language, focusArea) {
    let prompt = `Explain the following ${language} code:\n\n${code}\n\n`;

    if (focusArea) {
      prompt += `Focus on: ${focusArea}\n\n`;
    }

    prompt += 'Provide a clear, structured explanation including:\n';
    prompt += '1. Overall purpose\n';
    prompt += '2. Key functions/algorithms\n';
    prompt += '3. Time and space complexity\n';
    prompt += '4. Edge cases handled';

    return prompt;
  },

  /**
   * Explain specific function or section
   */
  async explainFunction(code, functionName, language) {
    try {
      const functionRegex = new RegExp(
        `(?:function|def|public|private).*${functionName}\\s*\\([^)]*\\)\\s*{?`,
        'i'
      );

      const match = code.match(functionRegex);
      if (!match) {
        throw new Error(`Function ${functionName} not found`);
      }

      const startIndex = match.index;
      const functionCode = code.substring(startIndex, startIndex + 500); // Get first 500 chars

      return await this.explainCode(functionCode, language, `Focus on the ${functionName} function`);
    } catch (error) {
      console.error('Error explaining function:', error);
      throw error;
    }
  },
};

/**
 * ==========================================
 * CODE ANALYSIS & METRICS
 * ==========================================
 */

export const CodeAnalyzer = {
  /**
   * Analyze code and extract metrics
   */
  analyzeCode(code, language) {
    return {
      metrics: {
        totalLines: code.split('\n').length,
        nonEmptyLines: code.split('\n').filter(l => l.trim() !== '').length,
        codeLines: code.split('\n').filter(l => !l.trim().startsWith('//')).length,
        commentLines: code.split('\n').filter(l => l.trim().startsWith('//')).length,
        characterCount: code.length,
        wordCount: code.split(/\s+/).length,
      },
      complexity: this.estimateComplexity(code, language),
      patterns: this.detectPatterns(code),
      quality: this.assessQuality(code),
    };
  },

  /**
   * Estimate algorithmic complexity
   */
  estimateComplexity(code, language) {
    const hasNestedLoops = (code.match(/for|while/g) || []).length > 1;
    const hasRecursion = code.includes('return') && code.match(/\w+\s*\([^)]*\w+\([^)]*\)/);
    const hasDivideConquer = code.includes('split') || code.includes('merge');

    let timeComplexity = 'O(n)';
    let spaceComplexity = 'O(1)';

    if (hasNestedLoops) {
      timeComplexity = 'O(n²)';
    }
    if (hasRecursion) {
      timeComplexity = hasNestedLoops ? 'O(n² log n)' : 'O(n log n)';
    }
    if (hasDivideConquer) {
      timeComplexity = 'O(n log n)';
    }

    return {
      estimated: timeComplexity,
      space: spaceComplexity,
      hasRecursion: !!hasRecursion,
      hasNestedLoops,
    };
  },

  /**
   * Detect design patterns in code
   */
  detectPatterns(code) {
    const patterns = [];

    if (code.includes('class') && code.match(/\s+extends\s+/)) {
      patterns.push('Inheritance');
    }
    if (code.includes('interface') || code.match(/implements\s+\w+/)) {
      patterns.push('Interface Pattern');
    }
    if (code.match(/static\s+.*\(/) || code.includes('singleton')) {
      patterns.push('Singleton');
    }
    if (code.includes('factory') || code.match(/\w+Factory/i)) {
      patterns.push('Factory Pattern');
    }

    return patterns;
  },

  /**
   * Assess code quality
   */
  assessQuality(code) {
    const lineCount = code.split('\n').length;
    const avgLineLength = code.length / lineCount;

    const hasGoodNaming = (code.match(/[a-z_][a-z0-9_]{2,}/gi) || []).length > 10;
    const hasComments = code.includes('//') || code.includes('/*');
    const isFormatted = avgLineLength < 120;

    const score = (hasGoodNaming ? 30 : 0) + (hasComments ? 30 : 0) + (isFormatted ? 40 : 0);

    return {
      score: Math.round(score),
      grade: score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D',
      feedback: [
        !hasGoodNaming && 'Improve variable naming',
        !hasComments && 'Add more comments',
        !isFormatted && 'Fix code formatting',
      ].filter(Boolean),
    };
  },
};

/**
 * ==========================================
 * BATTLE UTILITIES
 * ==========================================
 */

export const BattleUtils = {
  /**
   * Find random matching opponent
   * Uses ELO-like rating system
   */
  async findOpponent(userId, userRating, difficultyLevel = 'MEDIUM') {
    try {
      // In real implementation, would query from waiting players
      // For now, return mock data
      const ratingRange = 100;

      const opponents = []; // Would query database

      return opponents.find(o => 
        Math.abs(o.rating - userRating) <= ratingRange
      ) || null;
    } catch (error) {
      console.error('Error finding opponent:', error);
      throw error;
    }
  },

  /**
   * Calculate ELO rating change
   */
  calculateRatingChange(winner_rating, loser_rating, K = 32) {
    const R1 = Math.pow(10, winner_rating / 400);
    const R2 = Math.pow(10, loser_rating / 400);
    const E1 = R1 / (R1 + R2);
    const E2 = R2 / (R1 + R2);

    const winnerNewRating = Math.round(winner_rating + K * (1 - E1));
    const loserNewRating = Math.round(loser_rating + K * (0 - E2));

    return {
      winnerNewRating,
      loserNewRating,
      ratingChange: winnerNewRating - winner_rating,
    };
  },

  /**
   * Generate battle room code
   */
  generateBattleCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  },
};

/**
 * ==========================================
 * PERFORMANCE CALCULATION
 * ==========================================
 */

export const PerformanceCalc = {
  /**
   * Calculate interview performance score
   */
  calculateInterviewScore(sessionsData) {
    const {
      totalProblems,
      solvedProblems,
      totalTime,
      averageTimePerProblem,
      submissionCount,
    } = sessionsData;

    // Components of score
    const accuracyScore = (solvedProblems / totalProblems) * 100;
    const efficiencyScore = Math.max(0, 100 - (averageTimePerProblem / 300) * 100);
    const attemptPenalty = Math.max(0, 100 - (submissionCount / 10) * 10);

    // Weighted final score
    const finalScore = Math.round(
      (accuracyScore * 0.5) + (efficiencyScore * 0.3) + (attemptPenalty * 0.2)
    );

    return {
      accuracy: Math.round(accuracyScore),
      efficiency: Math.round(efficiencyScore),
      finalScore: Math.min(100, Math.max(0, finalScore)),
      level: finalScore >= 80 ? 'EXPERT' : finalScore >= 60 ? 'ADVANCED' : 'BEGINNER',
    };
  },

  /**
   * Calculate team contest ranking
   */
  calculateTeamRanking(teamScores) {
    return teamScores
      .sort((a, b) => {
        // Primary: total score
        if (b.total_score !== a.total_score) {
          return b.total_score - a.total_score;
        }
        // Secondary: last submission time (earlier is better)
        return new Date(a.last_submission_time) - new Date(b.last_submission_time);
      })
      .map((team, index) => ({
        ...team,
        rank: index + 1,
      }));
  },
};

/**
 * ==========================================
 * VALIDATION HELPERS
 * ==========================================
 */

export const ValidationHelpers = {
  /**
   * Validate battle room join request
   */
  validateBattleJoin(battle, participantCount) {
    const errors = [];

    if (battle.status !== 'WAITING') {
      errors.push('Battle already started or completed');
    }
    if (participantCount >= 2) {
      errors.push('Battle room is full');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Validate team contest participation
   */
  validateContestParticipation(contest, userTeamStatus) {
    const errors = [];
    const now = new Date();

    if (new Date(contest.end_time) < now) {
      errors.push('Contest has ended');
    }
    if (!userTeamStatus) {
      errors.push('User is not part of a team');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Validate interview session
   */
  validateInterviewSession(session) {
    const errors = [];
    const now = new Date();

    if (session.status === 'COMPLETED') {
      errors.push('Interview already completed');
    }
    if (session.end_time && new Date(session.end_time) < now) {
      errors.push('Interview time limit exceeded');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },
};

export default {
  ExecutionWithReplay,
  AIExplainer,
  CodeAnalyzer,
  BattleUtils,
  PerformanceCalc,
  ValidationHelpers,
};
