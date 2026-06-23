import { CreateTokenPayloadSchema, Token } from '@vtt/shared';
import { scenesStore } from './scenes.js';
import { FastifyInstance } from 'fastify';

const tokensStore = new Map<string, Token>([
  ['token-1', { id: 'token-1', imageUrl: '', name: 'Goblin', position: { x: 100, y: 100 } }],
  ['token-2', { id: 'token-2', imageUrl: '', name: 'Hero', position: { x: 300, y: 200 } }],
]);

export default async function tokenRoutes(fastify: FastifyInstance) {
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
}
