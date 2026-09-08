import type { FastifyInstance } from 'fastify';
import { and, db, eq, gameMembers, scenes as scenesDb, tokens } from '@vtt/db';
import {
  joinRoom,
  leaveRoom,
  leaveAllRooms,
  broadcastToRoom,
  type ConnectedClient,
} from './rooms.js';

interface JoinMessage {
  type: 'scene';
  action: 'join';
  sceneId: string;
}

interface LeaveMessage {
  type: 'scene';
  action: 'leave';
  sceneId: string;
}

interface TokenMoveMessage {
  type: 'token';
  action: 'move';
  sceneId: string;
  tokenId: string;
  x: number;
  y: number;
}

interface PingMessage {
  type: 'ping';
  payload?: unknown;
}

type IncomingMessage = JoinMessage | LeaveMessage | TokenMoveMessage | PingMessage;

async function resolveMembershipRole(sceneId: string, userId: string): Promise<string | null> {
  const [scene] = await db
    .select({ gameId: scenesDb.gameId })
    .from(scenesDb)
    .where(eq(scenesDb.id, sceneId))
    .limit(1);
  if (!scene) return null;

  const [membership] = await db
    .select({ role: gameMembers.role })
    .from(gameMembers)
    .where(and(eq(gameMembers.gameId, scene.gameId), eq(gameMembers.userId, userId)))
    .limit(1);

  return membership?.role ?? null;
}

const OWNERSHIP_TTL_MS = 5_000;

async function resolveTokenOwner(sceneId: string, tokenId: string): Promise<string | null> {
  const [token] = await db
    .select({ controlledBy: tokens.controlledBy })
    .from(tokens)
    .where(and(eq(tokens.id, tokenId), eq(tokens.sceneId, sceneId)))
    .limit(1);

  return token?.controlledBy ?? null;
}

export default async function sceneSocketRoutes(fastify: FastifyInstance) {
  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('preHandler', fastify.authenticate);

    protectedRoutes.get('/api/ws/scene', { websocket: true }, (socket, request) => {
      if (!request.user) {
        socket.close(4401, 'Unauthorized');
        return;
      }

      const userId = request.user.id;
      const client: ConnectedClient = { socket, userId };
      let currentSceneId: string | null = null;
      let currentRole: string | null = null;
      const ownershipCache = new Map<string, { owner: string | null; at: number }>();

      socket.on('message', async (raw: Buffer) => {
        let message: IncomingMessage;
        try {
          message = JSON.parse(raw.toString());
        } catch {
          fastify.log.warn({ userId }, 'received non-JSON WS message');
          return;
        }

        if (message.type === 'scene' && message.action === 'join') {
          const { sceneId } = message;

          // A socket must not be able to subscribe to a scene the user is not a
          // member of — the HTTP routes enforce this, so the WS must too.
          const role = await resolveMembershipRole(sceneId, userId);
          if (!role) {
            fastify.log.warn({ userId, sceneId }, 'rejected scene join: not a member');
            return;
          }

          if (socket.readyState !== socket.OPEN) return;

          if (currentSceneId) {
            leaveAllRooms(client);
          }
          currentSceneId = sceneId;
          currentRole = role;
          ownershipCache.clear();
          joinRoom(sceneId, client);
          fastify.log.info({ userId, sceneId, role }, 'joined scene room');
          return;
        }

        if (message.type === 'scene' && message.action === 'leave') {
          if (currentSceneId === message.sceneId) {
            leaveRoom(message.sceneId, client);
            currentSceneId = null;
            currentRole = null;
            ownershipCache.clear();
            fastify.log.info({ userId, sceneId: message.sceneId }, 'left scene room');
          }
          return;
        }

        if (message.type === 'token' && message.action === 'move') {
          if (!currentSceneId) {
            fastify.log.warn({ userId }, 'token:move received before joining a scene');
            return;
          }

          // Pin the room for this message: the ownership lookup below awaits, and
          // a 'leave' arriving meanwhile must not redirect this broadcast.
          const sceneId = currentSceneId;

          // Mirror the PATCH route's rule: GMs move anything, players only the
          // tokens they control. Without this any member could drag any token.
          if (currentRole !== 'GM') {
            const { tokenId } = message;
            const cached = ownershipCache.get(tokenId);
            let owner: string | null;

            if (cached && Date.now() - cached.at < OWNERSHIP_TTL_MS) {
              owner = cached.owner;
            } else {
              owner = await resolveTokenOwner(sceneId, tokenId);
              ownershipCache.set(tokenId, { owner, at: Date.now() });
            }

            if (owner !== userId) {
              fastify.log.warn({ userId, tokenId }, 'rejected token:move: not controlled by user');
              return;
            }
          }

          broadcastToRoom(
            sceneId,
            {
              type: 'token',
              action: 'move',
              sceneId,
              tokenId: message.tokenId,
              x: message.x,
              y: message.y,
              senderId: userId,
              ts: Date.now(),
            },
            client
          );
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
