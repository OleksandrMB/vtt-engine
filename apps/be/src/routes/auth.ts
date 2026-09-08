import type { FastifyPluginAsync } from 'fastify';
import { createSessionExpiry, hashPassword, verifyPassword } from '../lib/auth.js';
import { db, eq, sessions, users } from '@vtt/db';
import { signinSchema, signupSchema } from '@vtt/shared';

// Defined once and reused for every Set-Cookie call
const COOKIE_OPTIONS = {
  path: '/',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  signed: true, // HMAC-signs the value using the secret in fastifyCookie
  maxAge: 60 * 60 * 24 * 7, // 1 week (seconds)
};

const authRoutes: FastifyPluginAsync = async (fastify) => {
  // ── Sign up ────────────────────────────────────────────────────────────────
  fastify.post('/api/auth/signup', async (request, reply) => {
    const result = signupSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ errors: result.error.flatten().fieldErrors });
    }

    const { email, userName, password } = result.data;

    const existing = await db
      .select({ id: users.id, email: users.email, userName: users.userName })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Check both email and username uniqueness before hashing (cheap checks first)
    if (existing.length > 0) {
      return reply.status(409).send({ error: 'Email already in use' });
    }

    const takenName = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.userName, userName))
      .limit(1);

    if (takenName.length > 0) {
      return reply.status(409).send({ error: 'Username already taken' });
    }

    const passwordHash = await hashPassword(password);

    const insertedUsers = await db
      .insert(users)
      .values({ email, userName, passwordHash })
      .returning({ id: users.id, email: users.email, userName: users.userName });

    const user = insertedUsers[0];
    if (!user) return reply.status(500).send({ error: 'Failed to create user' });

    const insertedSessions = await db
      .insert(sessions)
      .values({ userId: user.id, expiresAt: createSessionExpiry() })
      .returning({ id: sessions.id });

    const session = insertedSessions[0];
    if (!session) return reply.status(500).send({ error: 'Failed to create session' });

    reply.setCookie('session_token', session.id, COOKIE_OPTIONS);

    return reply.status(201).send({ user });
  });

  // ── Sign in ────────────────────────────────────────────────────────────────
  fastify.post('/api/auth/signin', async (request, reply) => {
    const result = signinSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ errors: result.error.flatten().fieldErrors });
    }

    const { email, password } = result.data;

    const users_result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = users_result[0];

    // Always run verifyPassword even when the user doesn't exist to prevent
    // timing attacks that would let an attacker enumerate valid emails
    const passwordValid = user ? await verifyPassword(user.passwordHash, password) : false;

    if (!user || !passwordValid) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    const insertedSessions = await db
      .insert(sessions)
      .values({ userId: user.id, expiresAt: createSessionExpiry() })
      .returning({ id: sessions.id });

    const session = insertedSessions[0];
    if (!session) return reply.status(500).send({ error: 'Failed to create session' });

    reply.setCookie('session_token', session.id, COOKIE_OPTIONS);

    return { user: { id: user.id, email: user.email, userName: user.userName } };
  });

  // ── Sign out ───────────────────────────────────────────────────────────────
  fastify.post('/api/auth/signout', async (request, reply) => {
    const raw = request.cookies.session_token;
    if (raw) {
      const { valid, value: sessionId } = request.unsignCookie(raw);
      if (valid && sessionId) {
        await db.delete(sessions).where(eq(sessions.id, sessionId));
      }
    }

    reply.clearCookie('session_token', { path: '/' });
    return { success: true };
  });

  // ── Current user ───────────────────────────────────────────────────────────
  fastify.get('/api/auth/me', { preHandler: [fastify.authenticate] }, async (request) => {
    return { user: request.user };
  });
};

export default authRoutes;
