/**
 * Battle WebSocket Handler
 * 
 * Real-time battle management:
 * - Battle creation and joining
 * - Code submission status
 * - Winner determination
 * - Live updates to participants
 */

import { BattleModel } from '../models/advancedModels.js';
import { BattleUtils, ValidationHelpers } from '../utils/advancedUtils.js';

const activeConnections = new Map(); // userId -> socket
const battleRooms = new Map(); // battleId -> Set of user IDs

/**
 * Initialize battle socket handlers
 */
export function setupBattleSocketHandlers(io) {
  const battleNamespace = io.of('/battle');

  battleNamespace.on('connection', (socket) => {
    console.log(`[Battle] User connected: ${socket.id}`);

    // Store connection
    const userId = socket.handshake.auth.userId;
    if (userId) {
      activeConnections.set(userId, socket);
    }

    /**
     * Join battle event
     * Emitted by: Client when joining a battle
     */
    socket.on('join-battle', async (data) => {
      try {
        const { battleId, userId } = data;

        // Get battle details
        const battle = await BattleModel.getBattle(battleId);

        if (!battle) {
          return socket.emit('error', {
            message: 'Battle not found',
          });
        }

        // Validate join
        const validation = ValidationHelpers.validateBattleJoin(
          battle,
          battle.participants.length
        );

        if (!validation.isValid) {
          return socket.emit('error', {
            message: validation.errors[0],
          });
        }

        // Add user to battle
        await BattleModel.joinBattle(battleId, userId);

        // Join socket room
        socket.join(`battle-${battleId}`);

        // Add to battle tracking
        if (!battleRooms.has(battleId)) {
          battleRooms.set(battleId, new Set());
        }
        battleRooms.get(battleId).add(userId);

        // Update battle room
        const updatedBattle = await BattleModel.getBattle(battleId);

        // Notify all in room
        io.of('/battle').to(`battle-${battleId}`).emit('battle-status-update', {
          battleId,
          status: updatedBattle.status,
          participants: updatedBattle.participants,
          message: `${updatedBattle.participants.length} players in battle`,
        });

        // Start battle if 2 players joined
        if (updatedBattle.participants.length === 2) {
          io.of('/battle').to(`battle-${battleId}`).emit('battle-started', {
            battleId,
            startedAt: new Date(),
            duration: updatedBattle.duration,
            participants: updatedBattle.participants,
          });
        }

        socket.emit('join-success', {
          battleId,
          participants: updatedBattle.participants,
        });
      } catch (error) {
        console.error('[Battle] Error joining battle:', error);
        socket.emit('error', {
          message: 'Failed to join battle',
          error: error.message,
        });
      }
    });

    /**
     * Submit code event
     * Emitted by: Client when submitting solution in battle
     */
    socket.on('submit-code', async (data) => {
      try {
        const { battleId, userId, submissionId, status } = data;

        // Update submission status in battle
        await BattleModel.submitBattleCode(battleId, userId, submissionId);

        // Notify room
        io.of('/battle').to(`battle-${battleId}`).emit('submission-update', {
          battleId,
          userId,
          submissionId,
          status: status || 'PENDING',
          timestamp: new Date(),
        });

        // Check if battle is completed
        const battle = await BattleModel.getBattle(battleId);

        if (battle.status === 'COMPLETED') {
          io.of('/battle').to(`battle-${battleId}`).emit('battle-completed', {
            battleId,
            winnerId: battle.winner_id,
            participants: battle.participants,
            endedAt: new Date(),
          });

          // Clean up
          battleRooms.delete(battleId);
        }
      } catch (error) {
        console.error('[Battle] Error submitting code:', error);
        socket.emit('error', {
          message: 'Failed to submit code',
          error: error.message,
        });
      }
    });

    /**
     * Send message to battle room
     * For in-battle chat or notifications
     */
    socket.on('battle-message', (data) => {
      try {
        const { battleId, userId, message } = data;

        io.of('/battle').to(`battle-${battleId}`).emit('message-received', {
          battleId,
          userId,
          message,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('[Battle] Error sending message:', error);
      }
    });

    /**
     * Leave battle
     */
    socket.on('leave-battle', async (data) => {
      try {
        const { battleId, userId } = data;

        socket.leave(`battle-${battleId}`);

        // Remove from tracking
        const participants = battleRooms.get(battleId);
        if (participants) {
          participants.delete(userId);
          if (participants.size === 0) {
            battleRooms.delete(battleId);
          }
        }

        // Notify room
        io.of('/battle').to(`battle-${battleId}`).emit('participant-left', {
          battleId,
          userId,
          message: 'Opponent left the battle',
        });
      } catch (error) {
        console.error('[Battle] Error leaving battle:', error);
      }
    });

    /**
     * Disconnect handler
     */
    socket.on('disconnect', () => {
      console.log(`[Battle] User disconnected: ${socket.id}`);
      if (userId) {
        activeConnections.delete(userId);
      }
    });
  });

  return battleNamespace;
}

export default setupBattleSocketHandlers;
