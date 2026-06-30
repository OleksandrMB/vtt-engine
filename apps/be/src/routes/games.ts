import { CreateGameSchema } from '@vtt/shared';
import { FastifyInstance } from 'fastify';
import { db, games, eq, scenes, countDistinct, gameMembers } from '@vtt/db';

const MOCK_USER_ID = '7d695fca-5e64-4750-8d55-b2293830570a';

export default async function gameRoutes(fastify: FastifyInstance) {
  fastify.post('/api/game', async (request, reply) => {
    const { data, error, success } = CreateGameSchema.safeParse(request.body);
    if (!success) {
      return reply.status(400).send({ error: 'Invalid Game Data', details: error });
    }

    try {
      const result = await db.transaction(async (tx) => {
        const [newGame] = await tx
          .insert(games)
          .values({
            name: data.name,
            imageUrl: data.imageUrl || null,
            inviteCode: `CAMP-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          })
          .returning();

        if (!newGame) {
          throw new Error('Game creation failed');
        }

        await tx.insert(gameMembers).values({
          gameId: newGame.id,
          userId: MOCK_USER_ID,
          role: 'GM',
        });

        return newGame;
      });
      return { success: true, gameId: result.id };
    } catch (dbError) {
      fastify.log.error(dbError);
      return reply
        .status(500)
        .send({ error: 'Internal Server Error', message: 'Failed to build campaign room.' });
    }
  });

  fastify.get('/api/games', async (request, reply) => {
    try {
      const userCampaigns = await db
        .select({
          id: games.id,
          name: games.name,
          imageUrl: games.imageUrl,
          inviteCode: games.inviteCode,
          activeSceneId: games.activeSceneId,
          lastPlayed: games.lastPlayed,

          playerCount: countDistinct(gameMembers.userId),
          sceneCount: countDistinct(scenes.id),
        })
        .from(games)
        .innerJoin(gameMembers, eq(games.id, gameMembers.gameId))
        .leftJoin(scenes, eq(games.id, scenes.gameId))
        .where(eq(gameMembers.userId, MOCK_USER_ID))
        .groupBy(games.id);

      return { success: true, games: userCampaigns };
    } catch (dbError) {
      fastify.log.error(dbError);
      return reply.status(500).send({ error: 'Failed to fetch campaigns' });
    }
  });
}
