import { CreateSceneSchema } from '@vtt/shared';
import z from 'zod';
import { FastifyInstance } from 'fastify';
import { and, count, db, eq, gameMembers, scenes, scenes as scenesDb, tokens } from '@vtt/db';

export default async function scenesRoutes(fastify: FastifyInstance) {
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
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const [scene] = await db
          .select({
            id: scenesDb.id,
            gameId: scenesDb.gameId,
            name: scenesDb.name,
            backgroundUrl: scenesDb.backgroundUrl,
            dimensions: scenesDb.dimensions,
            gridSize: scenesDb.gridSize,
            gridOffset: scenesDb.gridOffset,
          })
          .from(scenesDb)
          .where(and(eq(scenesDb.gameId, gameId), eq(scenesDb.id, sceneId)))
          .limit(1);

        if (!scene) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scene not found.' });
        }

        const isGM = membership.role === 'GM';
        const tokenRows = await db.select().from(tokens).where(eq(tokens.sceneId, sceneId));

        const visibleTokens = isGM ? tokenRows : tokenRows.filter((t) => t.layer !== 'gm');

        return {
          success: true,
          data: {
            scene: { ...scene, tokens: visibleTokens },
            isGM,
          },
        };
      } catch (dbError) {
        request.log.error(dbError);
        return reply.status(500).send({ error: 'Failed to fetch scene' });
      }
    });

    protectedRoutes.post('/api/scenes', async (request, reply) => {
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
