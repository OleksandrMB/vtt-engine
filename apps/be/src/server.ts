import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import cors from '@fastify/cors';

import fastifyAutoload from '@fastify/autoload';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

export const fastify = Fastify({
  logger: true,
});

await fastify.register(fastifyWebsocket);

await fastify.register(cors, {
  origin: '*', // In production, you will change this to 'http://localhost:5173'
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

await fastify.register(fastifyAutoload, {
  dir: join(__dirname, 'routes'),
});

try {
  await fastify.listen({ port: 3000 });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
