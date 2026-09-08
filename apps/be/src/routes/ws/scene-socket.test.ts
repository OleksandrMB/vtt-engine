import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import { WebSocket } from 'ws';

const GM_ID = 'gm-user';
const OWNER_ID = 'owner-user';
const STRANGER_ID = 'stranger-user';
const SCENE_ID = 'scene-1';
const TOKEN_ID = 'token-1';

// vi.mock is hoisted above the imports, so the fixture state it reads has to be
// hoisted with it.
const h = vi.hoisted(() => ({
  rows: {
    scene: [] as unknown[],
    gameMembers: [] as unknown[],
    tokens: [] as unknown[],
  },
}));

vi.mock('@vtt/db', () => {
  type Key = keyof typeof h.rows;
  const makeChain = () => {
    let table: Key | undefined;
    const chain = {
      from(t: { __table?: Key }) {
        table = t?.__table;
        return chain;
      },
      where() {
        return chain;
      },
      limit() {
        return Promise.resolve(table ? h.rows[table] : []);
      },
    };
    return chain;
  };

  return {
    db: { select: () => makeChain() },
    and: (...args: unknown[]) => args,
    eq: (...args: unknown[]) => args,
    scenes: { __table: 'scene', id: 'id', gameId: 'game_id' },
    gameMembers: { __table: 'gameMembers', role: 'role', gameId: 'game_id', userId: 'user_id' },
    tokens: { __table: 'tokens', id: 'id', sceneId: 'scene_id', controlledBy: 'controlled_by' },
  };
});

// imported after the mock is registered
const { default: sceneSocketRoutes } = await import('./scene-socket.js');

let app: FastifyInstance;
let baseUrl: string;
const sockets: WebSocket[] = [];

beforeEach(async () => {
  h.rows.scene = [{ gameId: 'game-1' }];
  h.rows.gameMembers = [];
  h.rows.tokens = [{ controlledBy: OWNER_ID }];

  app = Fastify();
  await app.register(fastifyWebsocket);

  // stand in for the real session-cookie plugin: identity comes from ?userId=
  app.decorate('authenticate', async (request: FastifyRequest) => {
    const { userId } = request.query as { userId?: string };
    (request as FastifyRequest & { user: unknown }).user = userId
      ? { id: userId, email: `${userId}@test`, userName: userId }
      : undefined;
  });

  await app.register(sceneSocketRoutes);
  await app.listen({ port: 0 });

  const address = app.server.address();
  if (!address || typeof address === 'string') throw new Error('no port');
  baseUrl = `ws://127.0.0.1:${address.port}/api/ws/scene`;
});

afterEach(async () => {
  for (const socket of sockets) socket.close();
  sockets.length = 0;
  await app.close();
  vi.clearAllMocks();
});

/** Membership lookup is global in these fixtures, so set it before connecting. */
const setRole = (role: string | null) => {
  h.rows.gameMembers = role ? [{ role }] : [];
};

async function connect(userId: string): Promise<WebSocket> {
  const socket = new WebSocket(`${baseUrl}?userId=${userId}`);
  sockets.push(socket);
  await new Promise<void>((resolve, reject) => {
    socket.once('open', () => resolve());
    socket.once('error', reject);
  });
  return socket;
}

const collect = (socket: WebSocket) => {
  const received: Record<string, unknown>[] = [];
  socket.on('message', (raw) => received.push(JSON.parse(raw.toString())));
  return received;
};

/** Give the server time to finish its async join / ownership lookups. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 60));

const join = async (socket: WebSocket) => {
  socket.send(JSON.stringify({ type: 'scene', action: 'join', sceneId: SCENE_ID }));
  await settle();
};

const move = async (socket: WebSocket, x = 10, y = 20) => {
  socket.send(
    JSON.stringify({ type: 'token', action: 'move', sceneId: SCENE_ID, tokenId: TOKEN_ID, x, y })
  );
  await settle();
};

describe('scene:join authorization', () => {
  it('lets a game member join and receive peer moves', async () => {
    setRole('GM');
    const watcher = await connect(GM_ID);
    const mover = await connect(OWNER_ID);
    await join(watcher);
    await join(mover);

    const received = collect(watcher);
    await move(mover);

    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ type: 'token', action: 'move', tokenId: TOKEN_ID });
  });

  it('refuses a join from someone who is not a member of the game', async () => {
    setRole('GM');
    const member = await connect(GM_ID);
    await join(member);

    // the stranger's membership lookup comes back empty
    setRole(null);
    const stranger = await connect(STRANGER_ID);
    await join(stranger);

    const received = collect(member);
    // never entered the room, so this must not reach anyone
    await move(stranger);

    expect(received).toHaveLength(0);
  });

  it('does not deliver a scene to a client that never joined it', async () => {
    setRole('GM');
    const joined = await connect(GM_ID);
    await join(joined);

    const lurker = await connect(OWNER_ID);
    const received = collect(lurker);

    await move(joined);

    expect(received).toHaveLength(0);
  });
});

describe('token:move authorization', () => {
  it('lets a player move a token they control', async () => {
    setRole('PLAYER');
    const watcher = await connect(GM_ID);
    const owner = await connect(OWNER_ID);
    await join(watcher);
    await join(owner);

    const received = collect(watcher);
    await move(owner, 42, 43);

    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ x: 42, y: 43, senderId: OWNER_ID });
  });

  it('refuses a player moving a token controlled by someone else', async () => {
    setRole('PLAYER');
    const watcher = await connect(GM_ID);
    const stranger = await connect(STRANGER_ID);
    await join(watcher);
    await join(stranger);

    const received = collect(watcher);
    // the token is controlled by OWNER_ID, not the sender
    await move(stranger);

    expect(received).toHaveLength(0);
  });

  it('lets a GM move a token controlled by someone else', async () => {
    setRole('GM');
    const watcher = await connect(OWNER_ID);
    const gm = await connect(GM_ID);
    await join(watcher);
    await join(gm);

    const received = collect(watcher);
    await move(gm);

    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ senderId: GM_ID });
  });

  it('never echoes a move back to the client that sent it', async () => {
    setRole('GM');
    const mover = await connect(GM_ID);
    await join(mover);

    const received = collect(mover);
    await move(mover);

    expect(received).toHaveLength(0);
  });

  it('ignores a move sent before joining a scene', async () => {
    setRole('GM');
    const watcher = await connect(GM_ID);
    await join(watcher);

    const early = await connect(OWNER_ID);
    const received = collect(watcher);
    await move(early); // never sent scene:join

    expect(received).toHaveLength(0);
  });
});

describe('scene:leave', () => {
  it('stops delivering moves once a client leaves', async () => {
    setRole('GM');
    const leaver = await connect(GM_ID);
    const mover = await connect(OWNER_ID);
    await join(leaver);
    await join(mover);

    leaver.send(JSON.stringify({ type: 'scene', action: 'leave', sceneId: SCENE_ID }));
    await settle();

    const received = collect(leaver);
    await move(mover);

    expect(received).toHaveLength(0);
  });
});

describe('malformed input', () => {
  it('survives a non-JSON frame without dropping the connection', async () => {
    setRole('GM');
    const socket = await connect(GM_ID);
    await join(socket);

    socket.send('not json at all');
    await settle();

    expect(socket.readyState).toBe(WebSocket.OPEN);
  });
});
