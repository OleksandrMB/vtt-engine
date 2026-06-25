import { z } from 'zod';

export const GameSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  imageUrl: z.url().or(z.literal('')),
  sceneIds: z.array(z.string()),
  tokenIds: z.array(z.string()),
});

export const CreateGameSchema = GameSchema.omit({
  id: true,
  sceneIds: true,
});

export type CreateGamePayload = z.infer<typeof CreateGameSchema>;

export type Game = z.infer<typeof GameSchema>;
