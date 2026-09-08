import { afterEach, describe, expect, it, vi } from 'vitest';
import { broadcastToRoom, joinRoom, leaveAllRooms, leaveRoom } from './rooms.js';
import type { ConnectedClient } from './rooms.js';

const SCENE_A = 'scene-a';
const SCENE_B = 'scene-b';

const OPEN = 1;
const CLOSED = 3;

function makeClient(userId: string, readyState: number = OPEN): ConnectedClient {
  return {
    userId,
    socket: {
      OPEN,
      readyState,
      send: vi.fn(),
    },
  } as unknown as ConnectedClient;
}

const sentTo = (client: ConnectedClient) => (client.socket.send as unknown as ReturnType<typeof vi.fn>).mock.calls;

// rooms.ts keeps module-level state, so every client created in a test has to
// be evicted or it bleeds into the next one.
const created: ConnectedClient[] = [];
const track = (client: ConnectedClient) => {
  created.push(client);
  return client;
};

afterEach(() => {
  for (const client of created) leaveAllRooms(client);
  created.length = 0;
  vi.clearAllMocks();
});

describe('broadcastToRoom', () => {
  it('delivers to every client in the room', () => {
    const alice = track(makeClient('alice'));
    const bob = track(makeClient('bob'));
    joinRoom(SCENE_A, alice);
    joinRoom(SCENE_A, bob);

    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(alice)).toHaveLength(1);
    expect(sentTo(bob)).toHaveLength(1);
    expect(sentTo(alice)[0]![0]).toBe(JSON.stringify({ type: 'ping' }));
  });

  it('excludes the sender when asked', () => {
    const sender = track(makeClient('sender'));
    const peer = track(makeClient('peer'));
    joinRoom(SCENE_A, sender);
    joinRoom(SCENE_A, peer);

    broadcastToRoom(SCENE_A, { type: 'token', action: 'move' }, sender);

    expect(sentTo(sender)).toHaveLength(0);
    expect(sentTo(peer)).toHaveLength(1);
  });

  it('does not leak a scene to clients in a different room', () => {
    const inA = track(makeClient('in-a'));
    const inB = track(makeClient('in-b'));
    joinRoom(SCENE_A, inA);
    joinRoom(SCENE_B, inB);

    broadcastToRoom(SCENE_A, { secret: 'positions' });

    expect(sentTo(inA)).toHaveLength(1);
    expect(sentTo(inB)).toHaveLength(0);
  });

  it('skips sockets that are no longer open', () => {
    const live = track(makeClient('live'));
    const dead = track(makeClient('dead', CLOSED));
    joinRoom(SCENE_A, live);
    joinRoom(SCENE_A, dead);

    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(live)).toHaveLength(1);
    expect(sentTo(dead)).toHaveLength(0);
  });

  it('is a no-op for a room nobody has joined', () => {
    expect(() => broadcastToRoom('never-joined', { type: 'ping' })).not.toThrow();
  });
});

describe('joinRoom', () => {
  it('is idempotent for the same client', () => {
    const alice = track(makeClient('alice'));
    joinRoom(SCENE_A, alice);
    joinRoom(SCENE_A, alice);

    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(alice)).toHaveLength(1);
  });
});

describe('leaveRoom', () => {
  it('stops delivery to the client that left', () => {
    const leaver = track(makeClient('leaver'));
    const stayer = track(makeClient('stayer'));
    joinRoom(SCENE_A, leaver);
    joinRoom(SCENE_A, stayer);

    leaveRoom(SCENE_A, leaver);
    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(leaver)).toHaveLength(0);
    expect(sentTo(stayer)).toHaveLength(1);
  });

  it('does not throw for a room that does not exist', () => {
    const alice = track(makeClient('alice'));
    expect(() => leaveRoom('never-joined', alice)).not.toThrow();
  });

  it('leaves the room empty and inert once the last client goes', () => {
    const only = track(makeClient('only'));
    joinRoom(SCENE_A, only);
    leaveRoom(SCENE_A, only);

    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(only)).toHaveLength(0);
  });
});

describe('leaveAllRooms', () => {
  it('evicts a client from every room it is in', () => {
    // the disconnect path: we may not know which room(s) the socket was in
    const wanderer = track(makeClient('wanderer'));
    const inA = track(makeClient('in-a'));
    const inB = track(makeClient('in-b'));
    joinRoom(SCENE_A, wanderer);
    joinRoom(SCENE_B, wanderer);
    joinRoom(SCENE_A, inA);
    joinRoom(SCENE_B, inB);

    leaveAllRooms(wanderer);

    broadcastToRoom(SCENE_A, { type: 'ping' });
    broadcastToRoom(SCENE_B, { type: 'ping' });

    expect(sentTo(wanderer)).toHaveLength(0);
    expect(sentTo(inA)).toHaveLength(1);
    expect(sentTo(inB)).toHaveLength(1);
  });

  it('does not disturb other members of the room', () => {
    const gone = track(makeClient('gone'));
    const kept = track(makeClient('kept'));
    joinRoom(SCENE_A, gone);
    joinRoom(SCENE_A, kept);

    leaveAllRooms(gone);
    broadcastToRoom(SCENE_A, { type: 'ping' });

    expect(sentTo(kept)).toHaveLength(1);
  });
});
