import Fastify from 'fastify';
import fastifyCookie from '@fastify/cookie';
import cors from '@fastify/cors';
import fastifyAutoload from '@fastify/autoload';
import fastifyWebsocket from '@fastify/websocket';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authenticatePlugin from './plugins/authenticate.js';
import fastifyMultipart from '@fastify/multipart';
import sceneSocketRoutes from './routes/ws/scene-socket.js';

export const fastify = Fastify({ logger: true });

await fastify.register(fastifyCookie, {
  secret: process.env.COOKIE_SECRET ?? 'change-me-in-production',
  hook: 'onRequest',
});

await fastify.register(cors, {
  origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
});

await fastify.register(fastifyWebsocket);
await fastify.register(authenticatePlugin);
await fastify.register(sceneSocketRoutes);

fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 1,
  },
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
await fastify.register(fastifyAutoload, {
  dir: join(__dirname, 'routes'),
  ignorePattern: /ws\/.*/,
});

try {
  await fastify.listen({ port: 3000 });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
