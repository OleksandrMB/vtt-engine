import { CreateGameSchema, Game } from '@vtt/shared';
import { FastifyInstance } from 'fastify';

export const gameStore = new Map<string, Game>([
  ['game-1', { id: 'game-1', imageUrl: '', name: '', sceneIds: ['scene-tavern', 'scene-cave'] }],
]);

export default async function gameRoutes(fastify: FastifyInstance) {
  fastify.post('/api/game', async (request, reply) => {
    const { data, error, success } = CreateGameSchema.safeParse(request.body);
    if (!success) {
      return reply.status(400).send({ error: 'Invalid Game Data', details: error });
    }

    const newGame: Game = {
      ...data,
      id: crypto.randomUUID(),
      sceneIds: [],
    };
    gameStore.set(newGame.id, newGame);

    return { success: true, gameId: newGame.id };
  });

  fastify.get('/api/games', async () => {
    return { success: true, games: Array.from(gameStore.values()) };
  });
}
