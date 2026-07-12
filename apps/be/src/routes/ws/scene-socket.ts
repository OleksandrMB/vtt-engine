import type { FastifyInstance } from 'fastify';
import { joinRoom, leaveAllRooms, broadcastToRoom, type ConnectedClient } from './rooms.js';

//  Swap this for the full ClientToServer/ServerToClient union
interface JoinMessage {
  type: 'scene';
  action: 'join';
  sceneId: string;
}

interface PingMessage {
  type: 'ping';
  payload?: unknown;
}

type IncomingMessage = JoinMessage | PingMessage;

export default async function sceneSocketRoutes(fastify: FastifyInstance) {
  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('preHandler', fastify.authenticate);

    protectedRoutes.get('/api/ws/scene', { websocket: true }, (socket, request) => {
      console.log('socket keys:', Object.keys(socket));
      console.log('socket constructor:', socket?.constructor?.name);
      console.log('typeof close:', typeof socket?.close);
      console.log('typeof send:', typeof socket?.send);

      if (!request.user) {
        socket.close(4401, 'Unauthorized');
        return;
      }

      const userId = request.user.id;
      const client: ConnectedClient = { socket, userId };
      let currentSceneId: string | null = null;

      socket.on('message', (raw: Buffer) => {
        let message: IncomingMessage;
        try {
          message = JSON.parse(raw.toString());
        } catch {
          fastify.log.warn({ userId }, 'received non-JSON WS message');
          return;
        }

        if (message.type === 'scene' && message.action === 'join') {
          if (currentSceneId) {
            leaveAllRooms(client);
          }
          currentSceneId = message.sceneId;
          joinRoom(message.sceneId, client);
          fastify.log.info({ userId, sceneId: message.sceneId }, 'joined scene room');
          return;
        }

        if (message.type === 'ping') {
          if (!currentSceneId) {
            fastify.log.warn({ userId }, 'ping received before joining a scene');
            return;
          }

          broadcastToRoom(
            currentSceneId,
            { type: 'ping', payload: message.payload, senderId: userId },
            client
          );
          return;
        }
      });

      socket.on('close', () => {
        leaveAllRooms(client);
        fastify.log.info({ userId }, 'ws disconnected');
      });
    });
  });
}
