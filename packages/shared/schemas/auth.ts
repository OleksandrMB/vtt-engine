import { users } from '@vtt/db/schema';
import { createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

export const UserSchema = createSelectSchema(users);
export const PublicUserSchema = UserSchema.omit({ passwordHash: true, createdAt: true });

export type User = z.infer<typeof UserSchema>;
export type PublicUser = z.infer<typeof PublicUserSchema>;

export const signupSchema = z.object({
  email: z.email('Invalid email address'),
  userName: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be at most 32 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username may only contain letters, numbers, _ and -'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signinSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
