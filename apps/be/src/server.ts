import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import fastifyCookie from '@fastify/cookie';
import cors from '@fastify/cors';
import fastifyAutoload from '@fastify/autoload';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import authenticatePlugin from './plugins/authenticate.js';
import fastifyMultipart from '@fastify/multipart';

export const fastify = Fastify({ logger: true });

await fastify.register(fastifyCookie, {
  secret: process.env.COOKIE_SECRET ?? 'change-me-in-production',
  hook: 'onRequest',
});

await fastify.register(fastifyWebsocket);

await fastify.register(cors, {
  origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
});

await fastify.register(authenticatePlugin);

fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 1,
  },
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
