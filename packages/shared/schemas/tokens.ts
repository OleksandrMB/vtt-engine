import { tokens } from '@vtt/db/schema';
import { createSelectSchema, createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

export const TokenSchema = createSelectSchema(tokens).extend({
  meta: z.record(z.string(), z.unknown()),
  updatedAt: z.coerce.date(),
});
export type Token = z.infer<typeof TokenSchema>;

export const CreateTokenSchema = createInsertSchema(tokens).omit({
  id: true,
  sceneId: true,
  updatedAt: true,
});
export type CreateTokenPayload = z.infer<typeof CreateTokenSchema>;

export const UpdateTokenSchema = TokenSchema.pick({
  x: true,
  y: true,
  rotation: true,
  visible: true,
  sort: true,
}).partial();
export type UpdateTokenPayload = z.infer<typeof UpdateTokenSchema>;
