import type { Token } from '@vtt/shared';

export type ClientToServer =
  | {
      type: 'token';
      action: 'move';
      sceneId: string;
      tokenId: string;
      x: number;
      y: number;
    }
  | {
      type: 'presence';
      action: 'cursor';
      sceneId: string;
      x: number;
      y: number;
    }
  | { type: 'scene'; action: 'join'; sceneId: string }
  | { type: 'scene'; action: 'leave'; sceneId: string };

export type ServerToClient =
  | {
      type: 'token';
      action: 'move';
      sceneId: string;
      tokenId: string;
      x: number;
      y: number;
      senderId: string;
      ts: number;
    }
  | {
      type: 'token';
      action: 'updated';
      sceneId: string;
      token: Token;
      ts: number;
    }
  | { type: 'token'; action: 'created'; sceneId: string; token: Token }
  | { type: 'token'; action: 'deleted'; sceneId: string; tokenId: string }
  | {
      type: 'presence';
      action: 'cursor';
      sceneId: string;
      userId: string;
      x: number;
      y: number;
    }
  | {
      type: 'user';
      action: 'joined' | 'left';
      sceneId: string;
      userId: string;
    };
