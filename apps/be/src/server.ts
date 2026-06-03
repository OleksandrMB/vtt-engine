import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';

type Position = { x: number; y: number };

type Token = {
  id: string;
  name: string;
  position: Position;
};

type Player = {
  id: string;
  name: string;
  roomId: string;
};

type Room = {
  id: string;
  players: string[];
  tokenIds: string[];
  capacity: number;
  isPrivate: boolean;
  password: string | null;
};

const tokensStore = new Map<string, Token>([
  ['token-1', { id: 'token-1', name: 'Goblin', position: { x: 100, y: 100 } }],
  ['token-2', { id: 'token-2', name: 'Hero', position: { x: 300, y: 200 } }],
]);

const fastify = Fastify({
  logger: true,
});

await fastify.register(fastifyWebsocket);

// Declare a route
fastify.get('/', async function handler(request, reply) {
  return { hello: 'world' };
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
