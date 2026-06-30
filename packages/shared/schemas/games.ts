import { z } from 'zod';

export const GameSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  imageUrl: z.url().or(z.literal('')).nullable(),
  sceneIds: z.array(z.string()),
  tokenIds: z.array(z.string()),
});

export const CreateGameSchema = GameSchema.omit({
  id: true,
  sceneIds: true,
  tokenIds: true,
});

export const GameWithStatsSchema = GameSchema.omit({
  sceneIds: true,
  tokenIds: true,
}).extend({
  inviteCode: z.string().nullable(),
  activeSceneId: z.string().nullable(),
  lastPlayed: z.string().or(z.date()),
  playerCount: z.number(),
  sceneCount: z.number(),
});

export type Game = z.infer<typeof GameSchema>;
export type CreateGamePayload = z.infer<typeof CreateGameSchema>;
export type GameWithStats = z.infer<typeof GameWithStatsSchema>;
