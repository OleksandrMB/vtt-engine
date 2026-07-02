import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { db, sessions, users, and, eq, gt } from '@vtt/db';

// Extend Fastify's types so request.user and fastify.authenticate are typed everywhere
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    user: { id: string; email: string; userName: string };
  }
}

const authenticatePlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const raw = request.cookies.session_token;
    if (!raw) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    // Verify the HMAC signature applied by @fastify/cookie
    const { valid, value: sessionId } = request.unsignCookie(raw);
    if (!valid || !sessionId) {
      return reply.status(401).send({ error: 'Invalid session' });
    }

    const rows = await db
      .select({
        userId: users.id,
        email: users.email,
        userName: users.userName,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.id, sessionId),
          gt(sessions.expiresAt, new Date()) // reject expired sessions
        )
      )
      .limit(1);

    if (rows.length === 0) {
      return reply.status(401).send({ error: 'Session not found or expired' });
    }

    const row = rows[0];
    if (!row) {
      return reply.status(401).send({ error: 'Session not found or expired' });
    }

    request.user = { id: row.userId, email: row.email, userName: row.userName };
  });
};

export default fp(authenticatePlugin);
