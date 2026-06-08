import { z } from 'zod';
import { PositionSchema } from './math.js';

export const SceneSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  name: z.string().min(1),
  backgroundUrl: z.url().or(z.literal('')),
  dimensions: z.object({ width: z.number(), height: z.number() }),
  gridSize: z.number().min(10),
  gridOffset: PositionSchema,
  tokenIds: z.array(z.string()),
});

export const CreateSceneSchema = SceneSchema.omit({
  id: true,
  tokenIds: true,
});

export type CreateScenePayload = z.infer<typeof CreateSceneSchema>;

export type Scene = z.infer<typeof SceneSchema>;
