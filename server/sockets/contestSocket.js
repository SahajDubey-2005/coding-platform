import { TestCase } from '../models/index.js';

/**
 * Socket.IO Contest Handler
 * Real-time team contest updates
 */

export const setupContestSocket = (io) => {
  io.on('connection', (socket) => {
    /**
     * Join contest room
     */
    socket.on('join_contest', (data) => {
      const { contestId, teamId } = data;
      const roomId = `contest_${contestId}_team_${teamId}`;

      socket.join(roomId);

      // Notify team members
      socket.to(roomId).emit('team_member_joined', {
        userId: socket.userId,
        timestamp: new Date(),
      });
    });

    /**
     * Update contest standings
     */
    socket.on('submission_result', (data) => {
      const { contestId, teamId, problemId, status, executionTime, memoryUsed } = data;
      const roomId = `contest_${contestId}`;

      io.to(roomId).emit('standings_update', {
        teamId,
        problemId,
        status,
        executionTime,
        memoryUsed,
        timestamp: new Date(),
      });
    });

    /**
     * Problem announcement
     */
    socket.on('announce_problem', (data) => {
      const { contestId, problemId, problemTitle } = data;
      const roomId = `contest_${contestId}`;

      io.to(roomId).emit('problem_announced', {
        problemId,
        problemTitle,
        timestamp: new Date(),
      });
    });

    /**
     * Contest chat
     */
    socket.on('contest_chat', (data) => {
      const { contestId, message } = data;
      const roomId = `contest_${contestId}`;

      io.to(roomId).emit('contest_message', {
        userId: socket.userId,
        message,
        timestamp: new Date(),
      });
    });
  });
};

export default setupContestSocket;
