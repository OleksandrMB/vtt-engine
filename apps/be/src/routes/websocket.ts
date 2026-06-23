import { FastifyInstance } from 'fastify';

export default async function wsRoutes(fastify: FastifyInstance) {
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
}
