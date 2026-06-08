import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import cors from '@fastify/cors';
import {
  type Scene,
  type Token,
  CreateGameSchema,
  CreateSceneSchema,
  CreateTokenPayloadSchema,
  Game,
  SceneSummary,
} from '@vtt/shared';
import z from 'zod';

const gameStore = new Map<string, Game>([
  ['game-1', { id: 'game-1', imageUrl: '', name: '', sceneIds: ['scene-tavern', 'scene-cave'] }],
]);

const tokensStore = new Map<string, Token>([
  ['token-1', { id: 'token-1', imageUrl: '', name: 'Goblin', position: { x: 100, y: 100 } }],
  ['token-2', { id: 'token-2', imageUrl: '', name: 'Hero', position: { x: 300, y: 200 } }],
]);

const scenesStore = new Map<string, Scene>([
  [
    'scene-tavern',
    {
      id: 'scene-tavern',
      gameId: 'game-1',
      name: 'The Prancing Pony',
      backgroundUrl: '/assets/scenes-banner.png',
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

const fastify = Fastify({
  logger: true,
});

await fastify.register(fastifyWebsocket);

await fastify.register(cors, {
  origin: '*', // In production, you will change this to 'http://localhost:5173'
});

fastify.get('/', async function handler(request, reply) {
  return { hello: 'world' };
});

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

  const game = gameStore.get(gameId);
  if (!game) {
    return reply.status(404).send({ error: 'Game not found' });
  }

  const fullScenes = game.sceneIds
    .map((sceneId) => scenesStore.get(sceneId))
    .filter((scene): scene is Scene => scene !== undefined);

  const scenes: SceneSummary[] = fullScenes.map((scene) => ({
    id: scene.id,
    gameId: scene.gameId,
    name: scene.name,
    backgroundUrl: scene.backgroundUrl,
    gridSize: scene.gridSize,
    dimensions: scene.dimensions,
    tokenCount: scene.tokenIds.length,
  }));

  return { success: true, scenes };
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

fastify.post('/api/token', async (request, reply) => {
  const { data, error, success } = CreateTokenPayloadSchema.safeParse(request.body);

  if (!success) {
    return reply.status(400).send({ error: 'Invalid Token Data', details: error });
  }

  const { sceneId, token: tokenData } = data;

  const scene = scenesStore.get(sceneId);

  if (!scene) {
    return reply.status(404).send({ error: 'Scene not found' });
  }
  const newToken: Token = {
    ...tokenData,
    id: crypto.randomUUID(),
  };

  tokensStore.set(newToken.id, newToken);

  scene.tokenIds.push(newToken.id);

  console.log(`[HTTP] Token created: ${newToken.name} in scene: ${scene.name}`);

  fastify.websocketServer.clients.forEach((client) => {
    client.send(
      JSON.stringify({
        type: 'TOKEN_CREATED',
        payload: { sceneId, token: newToken },
      })
    );
  });

  return { success: true, sceneId: sceneId };
});

fastify.get('/ws', { websocket: true }, async (connection, req) => {
  // 1. Fires immediately when a frontend client connects
  console.log('Client connected!');

  // 2. Fires every time the frontend sends a message
  connection.on('message', (message) => {
    console.log(`Received: ${message}`);
  });

  // 3. Fires when the user closes their browser tab or disconnects
  connection.on('close', () => {
    console.log('Client disconnected');
  });
});

// Run the server!
try {
  await fastify.listen({ port: 3000 });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
