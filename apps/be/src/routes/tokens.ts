import { FastifyInstance } from 'fastify';
import z from 'zod';
import { and, db, eq, gameMembers, scenes as scenesDb, tokens } from '@vtt/db';
import { CreateTokenSchema, UpdateTokenSchema } from '@vtt/shared';
import { broadcastToRoom } from './ws/rooms.js';

export default async function tokenRoutes(fastify: FastifyInstance) {
  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('preHandler', fastify.authenticate);

    protectedRoutes.post('/api/scenes/:sceneId/tokens', async (request, reply) => {
      const paramsResult = z.object({ sceneId: z.string().min(1) }).safeParse(request.params);
      if (!paramsResult.success) {
        return reply.status(400).send({ error: 'Invalid URL Parameters' });
      }

      const bodyResult = CreateTokenSchema.safeParse(request.body);
      if (!bodyResult.success) {
        return reply.status(400).send({ error: 'Invalid Token Data', details: bodyResult.error });
      }

      const { sceneId } = paramsResult.data;
      const userId = request.user.id;

      try {
        const [scene] = await db
          .select({ gameId: scenesDb.gameId })
          .from(scenesDb)
          .where(eq(scenesDb.id, sceneId))
          .limit(1);
        if (!scene) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, scene.gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership || membership.role !== 'GM') {
          return reply
            .status(403)
            .send({ error: 'Forbidden', message: 'Only the GM can create tokens.' });
        }

        const [newToken] = await db
          .insert(tokens)
          .values({ ...bodyResult.data, sceneId })
          .returning();

        return { success: true, token: newToken };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to create token' });
      }
    });

    protectedRoutes.patch('/api/scenes/:sceneId/tokens/:tokenId', async (request, reply) => {
      const paramsResult = z
        .object({ sceneId: z.string().min(1), tokenId: z.string().min(1) })
        .safeParse(request.params);
      if (!paramsResult.success) {
        return reply.status(400).send({ error: 'Invalid URL Parameters' });
      }

      const bodyResult = UpdateTokenSchema.safeParse(request.body);
      if (!bodyResult.success) {
        return reply.status(400).send({ error: 'Invalid Update Data', details: bodyResult.error });
      }
      if (Object.keys(bodyResult.data).length === 0) {
        return reply.status(400).send({ error: 'No fields to update' });
      }

      const { sceneId, tokenId } = paramsResult.data;
      const userId = request.user.id;

      try {
        const [scene] = await db
          .select({ gameId: scenesDb.gameId })
          .from(scenesDb)
          .where(eq(scenesDb.id, sceneId))
          .limit(1);
        if (!scene) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, scene.gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const [token] = await db
          .select()
          .from(tokens)
          .where(and(eq(tokens.id, tokenId), eq(tokens.sceneId, sceneId)))
          .limit(1);
        if (!token) {
          return reply.status(404).send({ error: 'Not Found', message: 'Token not found.' });
        }

        const canEdit = membership.role === 'GM' || token.controlledBy === userId;
        if (!canEdit) {
          return reply
            .status(403)
            .send({ error: 'Forbidden', message: 'You do not control this token.' });
        }

        const [updated] = await db
          .update(tokens)
          .set({ ...bodyResult.data, updatedAt: new Date() })
          .where(eq(tokens.id, tokenId))
          .returning();

        broadcastToRoom(sceneId, {
          type: 'token',
          action: 'updated',
          sceneId,
          token: updated,
          ts: Date.now(),
        });

        return { success: true, token: updated };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to update token' });
      }
    });

    protectedRoutes.delete('/api/scenes/:sceneId/tokens/:tokenId', async (request, reply) => {
      const paramsResult = z
        .object({ sceneId: z.string().min(1), tokenId: z.string().min(1) })
        .safeParse(request.params);
      if (!paramsResult.success) {
        return reply.status(400).send({ error: 'Invalid URL Parameters' });
      }

      const { sceneId, tokenId } = paramsResult.data;
      const userId = request.user.id;

      try {
        const [scene] = await db
          .select({ gameId: scenesDb.gameId })
          .from(scenesDb)
          .where(eq(scenesDb.id, sceneId))
          .limit(1);
        if (!scene) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, scene.gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership || membership.role !== 'GM') {
          return reply
            .status(403)
            .send({ error: 'Forbidden', message: 'Only the GM can delete tokens.' });
        }

        const [deleted] = await db
          .delete(tokens)
          .where(and(eq(tokens.id, tokenId), eq(tokens.sceneId, sceneId)))
          .returning();

        if (!deleted) {
          return reply.status(404).send({ error: 'Not Found', message: 'Token not found.' });
        }

        return { success: true, tokenId };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to delete token' });
      }
    });
  });
}
