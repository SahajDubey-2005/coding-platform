import { verifyToken } from '../config/jwt.js';
import { Submission, User, Problem } from '../models/index.js';
import { Battle, BattleParticipant } from '../models/advanced.js';
import { executeCode, compareOutput } from '../utils/codeRunner.js';
import { calculateCompressionScore } from '../utils/helpers.js';

/**
 * Socket.IO Event Handlers
 * Manages real-time features: Battle Mode, Team Contests, Live Coding
 */

export const setupSocketHandlers = (io) => {
  // Battle matching pool
  const battleQueue = [];
  const activeBattles = new Map();
  const userSockets = new Map(); // userId -> socketId mapping

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Store socket mapping
    socket.on('authenticate', (token) => {
      try {
        const decoded = verifyToken(token);
        socket.userId = decoded.id;
        userSockets.set(decoded.id, socket.id);
        socket.emit('authenticated', { success: true });
      } catch (error) {
        socket.emit('authentication_error', { message: 'Invalid token' });
      }
    });

    /**
     * Battle Mode Events
     */

    // Search for opponent
    socket.on('search_battle', async (data) => {
      try {
        if (!socket.userId) {
          return socket.emit('error', { message: 'Not authenticated' });
        }

        const user = await User.findById(socket.userId);
        const problemId = data.problemId;

        // Add user to queue
        battleQueue.push({
          userId: socket.userId,
          socketId: socket.id,
          problemId,
          username: user.username,
          rating: user.rating,
          joinedAt: Date.now(),
        });

        socket.emit('battle_searching', { message: 'Searching for opponent...' });

        // Check if we have a match (simplified: any two users)
        if (battleQueue.length >= 2) {
          const player1 = battleQueue.shift();
          const player2 = battleQueue.shift();

          // Create battle in database
          const battle = await Battle.create({
            problem_id: problemId,
            duration: 300,
          });

          // Add participants
          await BattleParticipant.addParticipant({
            battle_id: battle.id,
            user_id: player1.userId,
          });

          await BattleParticipant.addParticipant({
            battle_id: battle.id,
            user_id: player2.userId,
          });

          // Notify both players
          const socket1 = io.sockets.sockets.get(player1.socketId);
          const socket2 = io.sockets.sockets.get(player2.socketId);

          const matchData = {
            battleId: battle.id,
            opponent: {
              userId: player2.userId,
              username: player2.username,
              rating: player2.rating,
            },
            problemId,
          };

          if (socket1) {
            socket1.emit('battle_matched', {
              ...matchData,
              opponent: {
                userId: player1.userId,
                username: player1.username,
                rating: player1.rating,
              },
            });

            socket1.join(`battle_${battle.id}`);
          }

          if (socket2) {
            socket2.emit('battle_matched', {
              ...matchData,
              opponent: {
                userId: player2.userId,
                username: player2.username,
                rating: player2.rating,
              },
            });

            socket2.join(`battle_${battle.id}`);
          }

          activeBattles.set(battle.id, {
            player1: player1.userId,
            player2: player2.userId,
            startTime: Date.now(),
            duration: 300000,
          });

          // Auto-end battle after duration
          setTimeout(() => {
            io.to(`battle_${battle.id}`).emit('battle_timeout');
            activeBattles.delete(battle.id);
          }, 300000);
        }
      } catch (error) {
        console.error('Battle search error:', error);
        socket.emit('error', { message: 'Failed to search battle' });
      }
    });

    // Update code during battle
    socket.on('code_update', async (data) => {
      try {
        const { battleId, code } = data;
        const battle = activeBattles.get(battleId);

        if (battle && (socket.userId === battle.player1 || socket.userId === battle.player2)) {
          // Broadcast code to opponent
          socket.to(`battle_${battleId}`).emit('opponent_code_update', {
            code,
            userId: socket.userId,
          });
        }
      } catch (error) {
        console.error('Code update error:', error);
      }
    });

    // Submit code in battle
    socket.on('battle_submit', async (data) => {
      try {
        const { battleId, code, language, problemId } = data;
        const battle = activeBattles.get(battleId);

        if (!battle || (socket.userId !== battle.player1 && socket.userId !== battle.player2)) {
          return socket.emit('error', { message: 'Invalid battle' });
        }

        // Execute code
        const problem = await Problem.findById(problemId);
        const testCases = await TestCase.getByProblemId(problemId);

        let passedCount = 0;
        let totalTime = 0;

        for (const testCase of testCases) {
          const result = await executeCode(code, language, testCase.input_data);

          if (result.success) {
            const comparison = compareOutput(result.output, testCase.expected_output);
            if (comparison.match) {
              passedCount++;
            }
          }

          totalTime += result.executionTime || 0;
        }

        const isAccepted = passedCount === testCases.length;

        // Create submission
        const submissionId = await Submission.create({
          user_id: socket.userId,
          problem_id: problemId,
          code,
          language,
          status: isAccepted ? 'ACCEPTED' : 'WRONG_ANSWER',
          execution_time: Math.round(totalTime / Math.max(1, passedCount)),
          test_cases_passed: passedCount,
          test_cases_total: testCases.length,
          compression_score: calculateCompressionScore(code.length, code.split('\n').length, totalTime, 0),
        });

        // Update battle participant
        await BattleParticipant.updateStatus(battleId, socket.userId, 'SUBMITTED', submissionId);

        // Notify both players
        io.to(`battle_${battleId}`).emit('opponent_submitted', {
          userId: socket.userId,
          status: isAccepted ? 'ACCEPTED' : 'WRONG_ANSWER',
          timeSpent: Date.now() - battle.startTime,
        });

        // Check if both players submitted
        const participants = await BattleParticipant.getByBattleId(battleId);
        if (participants.every(p => p.status === 'SUBMITTED')) {
          const winner = participants.find(p => p.submission_id);
          await Battle.updateStatus(battleId, 'COMPLETED', winner.user_id);

          io.to(`battle_${battleId}`).emit('battle_end', {
            winnerId: winner.user_id,
            message: 'Battle Ended',
          });

          activeBattles.delete(battleId);
        }
      } catch (error) {
        console.error('Battle submit error:', error);
        socket.emit('error', { message: 'Submission failed' });
      }
    });

    /**
     * Typing Indicator (for live coding sessions)
     */

    socket.on('typing', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('user_typing', { userId: socket.userId });
    });

    socket.on('stop_typing', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('user_stop_typing', { userId: socket.userId });
    });

    /**
     * Chat in rooms
     */

    socket.on('send_message', (data) => {
      const { roomId, message } = data;
      io.to(roomId).emit('receive_message', {
        userId: socket.userId,
        message,
        timestamp: new Date(),
      });
    });

    /**
     * Disconnect handler
     */

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);

      // Remove from battle queue
      const queueIndex = battleQueue.findIndex(b => b.socketId === socket.id);
      if (queueIndex >= 0) {
        battleQueue.splice(queueIndex, 1);
      }

      // Clean up user socket mapping
      if (socket.userId) {
        userSockets.delete(socket.userId);
      }
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });
};

export default setupSocketHandlers;
