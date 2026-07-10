import { CreateSceneSchema } from '@vtt/shared';

import z from 'zod';
import { FastifyInstance } from 'fastify';
import { and, count, db, eq, gameMembers, scenes, scenes as scenesDb, tokens } from '@vtt/db';

export default async function sceneRoutes(fastify: FastifyInstance) {
  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('preHandler', fastify.authenticate);

    protectedRoutes.get('/api/games/:gameId/scenes', async (request, reply) => {
      const { data, error, success } = z
        .object({
          gameId: z.string().min(1, 'Game ID is required'),
        })
        .safeParse(request.params);

      if (!success) {
        return reply.status(400).send({ error: 'Invalid URL Parameters', details: error });
      }

      const { gameId } = data;
      const userId = request.user.id;

      try {
        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Campaign not found.',
          });
        }

        if (membership.role !== 'GM') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only the Game Master can view the scene list.',
          });
        }

        const rawScenes = await db
          .select({
            id: scenesDb.id,
            gameId: scenesDb.gameId,
            name: scenesDb.name,
            backgroundUrl: scenesDb.backgroundUrl,
            dimensions: scenesDb.dimensions,
            gridSize: scenesDb.gridSize,
            gridOffset: scenesDb.gridOffset,
            tokenCount: count(tokens.id),
          })
          .from(scenesDb)
          .leftJoin(tokens, eq(scenesDb.id, tokens.sceneId))
          .where(eq(scenesDb.gameId, gameId))
          .groupBy(scenesDb.id);

        return { success: true, scenes: rawScenes };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to fetch scenes' });
      }
    });

    protectedRoutes.get('/api/games/:gameId/scenes/:sceneId', async (request, reply) => {
      const { data, error, success } = z
        .object({
          gameId: z.string().min(1, 'Game ID is required'),
          sceneId: z.string().min(1, 'Scene ID is required'),
        })
        .safeParse(request.params);

      if (!success) {
        return reply.status(400).send({ error: 'Invalid URL Parameters', details: error });
      }

      const { gameId, sceneId } = data;
      const userId = request.user.id;

      try {
        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Scene not found.',
          });
        }

        // if (membership.role !== 'GM') {
        //   return reply.status(403).send({
        //     error: 'Forbidden',
        //     message: 'Only the Game Master can view the scene list.',
        //   });
        // }

        const rawScene = await db
          .select({
            id: scenesDb.id,
            gameId: scenesDb.gameId,
            name: scenesDb.name,
            backgroundUrl: scenesDb.backgroundUrl,
            dimensions: scenesDb.dimensions,
            gridSize: scenesDb.gridSize,
            gridOffset: scenesDb.gridOffset,
            tokenCount: count(tokens.id),
          })
          .from(scenesDb)
          .leftJoin(tokens, eq(scenesDb.id, tokens.sceneId))
          .where(and(eq(scenesDb.gameId, gameId), eq(scenesDb.id, sceneId)))
          .groupBy(scenesDb.id);

        if (!rawScene.length) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Scene not found.',
          });
        }

        return { success: true, scene: rawScene[0] };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to fetch scene' });
      }
    });

    protectedRoutes.post('/api/scene', async (request, reply) => {
      const { data: scene, error, success } = CreateSceneSchema.safeParse(request.body);
      if (!success) {
        return reply.status(400).send({ error: 'Invalid Scene Data', details: error });
      }

      const userId = request.user.id;
      try {
        const [membership] = await db
          .select({ role: gameMembers.role })
          .from(gameMembers)
          .where(and(eq(gameMembers.gameId, scene.gameId), eq(gameMembers.userId, userId)))
          .limit(1);

        if (!membership || membership.role !== 'GM') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only the Game Master can create scenes for this campaign.',
          });
        }

        const result = await db.transaction(async (tx) => {
          const [newScene] = await tx.insert(scenes).values(scene).returning();

          if (!newScene) {
            throw new Error('Scene creation failed');
          }

          return newScene;
        });

        return { success: true, sceneId: result.id };
      } catch (dbError) {
        request.log.error(dbError);
        return reply
          .status(500)
          .send({ error: 'Internal Server Error', message: 'Failed to create scene.' });
      }
    });
  });
}
