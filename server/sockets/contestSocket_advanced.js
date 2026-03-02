/**
 * Team Contests WebSocket Handler
 * 
 * Real-time team contest management:
 * - Live leaderboard updates
 * - Submission notifications
 * - Team chat
 * - Contest status updates
 */

import { TeamModel } from '../models/advancedModels.js';

const activeConnections = new Map(); // userId -> socket
const contestRooms = new Map(); // contestId -> Set of user IDs

/**
 * Initialize contest socket handlers
 */
export function setupContestSocketHandlers(io) {
  const contestNamespace = io.of('/contest');

  contestNamespace.on('connection', (socket) => {
    console.log(`[Contest] User connected: ${socket.id}`);

    const userId = socket.handshake.auth.userId;
    if (userId) {
      activeConnections.set(userId, socket);
    }

    /**
     * Join contest event
     * User joins live contest room
     */
    socket.on('join-contest', async (data) => {
      try {
        const { contestId, teamId, userId } = data;

        // Add to room
        socket.join(`contest-${contestId}`);

        if (!contestRooms.has(contestId)) {
          contestRooms.set(contestId, new Set());
        }
        contestRooms.get(contestId).add(userId);

        // Send current leaderboard
        const leaderboard = await TeamModel.getContestLeaderboard(contestId);

        socket.emit('leaderboard-update', {
          contestId,
          leaderboard: leaderboard.map((entry, idx) => ({
            rank: idx + 1,
            teamId: entry.team_id,
            teamName: entry.team_name,
            score: entry.total_score,
            problemsSolved: entry.problems_solved,
          })),
          timestamp: new Date(),
        });

        // Notify others in contest
        io.of('/contest').to(`contest-${contestId}`).emit('user-joined-contest', {
          userId,
          teamId,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error joining contest:', error);
        socket.emit('error', {
          message: 'Failed to join contest',
          error: error.message,
        });
      }
    });

    /**
     * Submit contest problem
     * Emitted when team member submits a solution
     */
    socket.on('contest-submission', async (data) => {
      try {
        const { contestId, teamId, problemId, submissionId, isAccepted } = data;

        // Record submission
        await TeamModel.recordTeamSubmission(contestId, teamId, problemId, isAccepted);

        // Update leaderboard
        const leaderboard = await TeamModel.getContestLeaderboard(contestId);

        // Notify all in contest
        io.of('/contest').to(`contest-${contestId}`).emit('leaderboard-update', {
          contestId,
          leaderboard: leaderboard.map((entry, idx) => ({
            rank: idx + 1,
            teamId: entry.team_id,
            teamName: entry.team_name,
            score: entry.total_score,
            problemsSolved: entry.problems_solved,
            lastSubmissionTime: entry.last_submission_time,
          })),
          timestamp: new Date(),
        });

        // Notify specific team
        io.of('/contest').to(`team-${teamId}`).emit('submission-recorded', {
          contestId,
          problemId,
          submissionId,
          isAccepted,
          message: isAccepted ? 'Accepted! +100 points' : 'Wrong Answer',
        });
      } catch (error) {
        console.error('[Contest] Error recording submission:', error);
        socket.emit('error', {
          message: 'Failed to record submission',
          error: error.message,
        });
      }
    });

    /**
     * Team chat message
     */
    socket.on('team-message', (data) => {
      try {
        const { teamId, userId, message, userName } = data;

        // Broadcast to team
        io.of('/contest').to(`team-${teamId}`).emit('team-message-received', {
          teamId,
          userId,
          userName,
          message,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error sending team message:', error);
      }
    });

    /**
     * Contest announcement/broadcast
     * Admin sends announcement to all in contest
     */
    socket.on('contest-announcement', (data) => {
      try {
        const { contestId, message, senderRole } = data;

        if (senderRole !== 'ADMIN' && senderRole !== 'OWNER') {
          return socket.emit('error', {
            message: 'Unauthorized to send announcements',
          });
        }

        io.of('/contest').to(`contest-${contestId}`).emit('announcement', {
          contestId,
          message,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error sending announcement:', error);
      }
    });

    /**
     * Request current standings
     */
    socket.on('request-leaderboard', async (data) => {
      try {
        const { contestId } = data;

        const leaderboard = await TeamModel.getContestLeaderboard(contestId);

        socket.emit('leaderboard-response', {
          contestId,
          leaderboard: leaderboard.map((entry, idx) => ({
            rank: idx + 1,
            teamId: entry.team_id,
            teamName: entry.team_name,
            score: entry.total_score,
            problemsSolved: entry.problems_solved,
          })),
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error fetching leaderboard:', error);
        socket.emit('error', {
          message: 'Failed to fetch leaderboard',
          error: error.message,
        });
      }
    });

    /**
     * Contest status update
     * When contest starts/ends
     */
    socket.on('contest-status', (data) => {
      try {
        const { contestId, status, message } = data;

        io.of('/contest').to(`contest-${contestId}`).emit('contest-status-update', {
          contestId,
          status, // 'UPCOMING', 'ACTIVE', 'ENDED'
          message,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error updating status:', error);
      }
    });

    /**
     * Leave contest
     */
    socket.on('leave-contest', (data) => {
      try {
        const { contestId, userId } = data;

        socket.leave(`contest-${contestId}`);

        const participants = contestRooms.get(contestId);
        if (participants) {
          participants.delete(userId);
          if (participants.size === 0) {
            contestRooms.delete(contestId);
          }
        }

        io.of('/contest').to(`contest-${contestId}`).emit('user-left-contest', {
          userId,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Contest] Error leaving contest:', error);
      }
    });

    /**
     * Disconnect handler
     */
    socket.on('disconnect', () => {
      console.log(`[Contest] User disconnected: ${socket.id}`);
      if (userId) {
        activeConnections.delete(userId);
      }
    });
  });

  return contestNamespace;
}

export default setupContestSocketHandlers;
