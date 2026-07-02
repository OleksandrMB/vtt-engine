import argon2 from 'argon2';

export const hashPassword = (password: string): Promise<string> => argon2.hash(password);

export const verifyPassword = (hash: string, password: string): Promise<boolean> =>
  argon2.verify(hash, password);

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 1 week

export const createSessionExpiry = (): Date => new Date(Date.now() + SESSION_DURATION_MS);
