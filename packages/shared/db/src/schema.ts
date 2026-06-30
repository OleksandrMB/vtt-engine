import { pgTable, uuid, text, bigint, timestamp, jsonb, primaryKey } from 'drizzle-orm/pg-core';

export const users = pgTable('user', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: text('username').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const games = pgTable('game', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  imageUrl: text('image_url'),
  inviteCode: text('invite_code').unique(),
  activeSceneId: uuid('active_scene_id'),
  lastPlayed: timestamp('last_played').defaultNow().notNull(),
});

export const gameMembers = pgTable(
  'game_member',
  {
    gameId: uuid('game_id')
      .references(() => games.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').notNull(),
    customSceneId: uuid('custom_scene_id'),
  },
  (table) => [primaryKey({ columns: [table.gameId, table.userId] })]
);

export const scenes = pgTable('scene', {
  id: uuid('id').primaryKey().defaultRandom(),
  gameId: uuid('game_id')
    .references(() => games.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  backgroundUrl: text('background_url').notNull(),
  dimensions: jsonb('dimensions').$type<{ width: number; height: number }>().notNull(),
  gridSize: bigint('grid_size', { mode: 'number' }).notNull(),
  gridOffset: jsonb('grid_offset').$type<{ x: number; y: number }>().notNull(),
});
