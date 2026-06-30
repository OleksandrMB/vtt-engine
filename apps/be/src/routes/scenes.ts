import { CreateSceneSchema, Scene, SceneSummary } from '@vtt/shared';

import z from 'zod';
import { FastifyInstance } from 'fastify';

export const scenesStore = new Map<string, Scene>([
  [
    'scene-tavern',
    {
      id: 'scene-tavern',
      gameId: 'game-1',
      name: 'The Prancing Pony',
      backgroundUrl: '/assets/FhJllIs.jpg',
      dimensions: { width: 1200, height: 800 },
      gridSize: 70,
      gridOffset: { x: 0, y: 0 },
      tokenIds: ['token-2'],
    },
  ],
  [
    'scene-cave',
    {
      id: 'scene-cave',
      gameId: 'game-1',
      name: 'Goblin Ambush',
      backgroundUrl: '/assets/scenes-banner.png',
      dimensions: { width: 2000, height: 2000 },
      gridSize: 50,
      gridOffset: { x: -12, y: 5 },
      tokenIds: ['token-1'],
    },
  ],
]);

export default async function sceneRoutes(fastify: FastifyInstance) {
  fastify.get('/api/games/:gameId/scenes', async (request, reply) => {
    const { data, error, success } = z
      .object({
        gameId: z.string().min(1, 'Game ID is required'),
      })
      .safeParse(request.params);

    if (!success) {
      return reply.status(400).send({ error: 'Invalid URL Parameters', details: error });
    }

    const { gameId } = data;

    // const game = gameStore.get(gameId);
    // if (!game) {
    //   return reply.status(404).send({ error: 'Game not found' });
    // }

    // const fullScenes = game.sceneIds
    //   .map((sceneId) => scenesStore.get(sceneId))
    //   .filter((scene): scene is Scene => scene !== undefined);

    // const scenes: SceneSummary[] = fullScenes.map((scene) => ({
    //   id: scene.id,
    //   gameId: scene.gameId,
    //   name: scene.name,
    //   backgroundUrl: scene.backgroundUrl,
    //   gridSize: scene.gridSize,
    //   dimensions: scene.dimensions,
    //   tokenCount: scene.tokenIds.length,
    // }));

    // return { success: true, scenes };
  });

  fastify.post('/api/scene', async (request, reply) => {
    const { data, error, success } = CreateSceneSchema.safeParse(request.body);
    if (!success) {
      return reply.status(400).send({ error: 'Invalid Scene Data', details: error });
    }

    const newScene: Scene = {
      ...data,
      id: crypto.randomUUID(),
      tokenIds: [],
    };

    scenesStore.set(newScene.id, newScene);

    console.log(`[HTTP] Scene created: ${newScene?.name}`);

    return { success: true, sceneId: newScene.id };
  });
}
