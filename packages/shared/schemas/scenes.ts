import { createSelectSchema, createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { TokenSchema } from './tokens.js';
import { scenes } from '@vtt/db/schema';
import { PositionSchema } from './math.js';

const DimensionsSchema = z.object({ width: z.number(), height: z.number() });

export const SceneSchema = createSelectSchema(scenes).extend({
  dimensions: DimensionsSchema,
  gridOffset: PositionSchema,
});
export type Scene = z.infer<typeof SceneSchema>;

export const CreateSceneSchema = createInsertSchema(scenes).omit({ id: true });
export type CreateScenePayload = z.infer<typeof CreateSceneSchema>;

export const SceneSummarySchema = SceneSchema.pick({
  id: true,
  gameId: true,
  name: true,
  backgroundUrl: true,
  gridSize: true,
  dimensions: true,
}).extend({
  tokenCount: z.number(),
});
export type SceneSummary = z.infer<typeof SceneSummarySchema>;

export const SceneWithTokensSchema = SceneSchema.extend({
  tokens: z.array(TokenSchema),
});

export type SceneWithTokens = z.infer<typeof SceneWithTokensSchema>;

export const SceneActiveSchema = z.object({
  scene: SceneWithTokensSchema,
  isGM: z.boolean(),
});

export type SceneActive = z.infer<typeof SceneActiveSchema>;
