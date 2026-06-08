import { z } from 'zod';
import { PositionSchema } from './math.js';

export const TokenSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  imageUrl: z.url().or(z.literal('')),
  position: PositionSchema,
});

export const CreateTokenSchema = TokenSchema.omit({
  id: true,
});

export const CreateTokenPayloadSchema = z.object({
  sceneId: z.string().min(1),
  token: CreateTokenSchema,
});

export type CreateToken = z.infer<typeof CreateTokenSchema>;
export type CreateTokenPayload = z.infer<typeof CreateTokenPayloadSchema>;
export type Token = z.infer<typeof TokenSchema>;
