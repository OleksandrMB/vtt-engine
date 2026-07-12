import type { WebSocket } from '@fastify/websocket';

export interface ConnectedClient {
  socket: WebSocket;
  userId: string;
}

const rooms = new Map<string, Set<ConnectedClient>>();

export function joinRoom(sceneId: string, client: ConnectedClient) {
  if (!rooms.has(sceneId)) {
    rooms.set(sceneId, new Set());
  }
  rooms.get(sceneId)!.add(client);
}

export function leaveRoom(sceneId: string, client: ConnectedClient) {
  const room = rooms.get(sceneId);
  if (!room) return;
  room.delete(client);
  if (room.size === 0) {
    rooms.delete(sceneId); // don't leak empty Sets forever
  }
}

// remove a client from every room it might be in — used on disconnect,
// since we may not reliably know which single room it was in
export function leaveAllRooms(client: ConnectedClient) {
  for (const [sceneId, room] of rooms) {
    if (room.has(client)) {
      leaveRoom(sceneId, client);
    }
  }
}

export function broadcastToRoom(sceneId: string, message: unknown, exclude?: ConnectedClient) {
  const room = rooms.get(sceneId);
  if (!room) return;
  const payload = JSON.stringify(message);
  for (const client of room) {
    if (client === exclude) continue;
    if (client.socket.readyState === client.socket.OPEN) {
      client.socket.send(payload);
    }
  }
}
