import {
  pgTable,
  uuid,
  text,
  bigint,
  timestamp,
  jsonb,
  primaryKey,
  real,
  boolean,
  integer,
  index,
} from 'drizzle-orm/pg-core';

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

export type Scene = typeof scenes.$inferSelect;
export type SceneInsert = typeof scenes.$inferInsert;

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  userName: text('user_name').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;

export const tokens = pgTable(
  'token',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sceneId: uuid('scene_id')
      .references(() => scenes.id, { onDelete: 'cascade' })
      .notNull(),
    controlledBy: uuid('controlled_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    tokenTemplateId: uuid('token_template_id'),

    name: text('name').notNull(),
    imageUrl: text('image_url'),

    x: real('x').notNull().default(0),
    y: real('y').notNull().default(0),
    width: real('width').notNull().default(1),
    height: real('height').notNull().default(1),
    rotation: real('rotation').notNull().default(0),

    layer: text('layer', { enum: ['map', 'token', 'gm'] })
      .notNull()
      .default('token'),
    visible: boolean('visible').notNull().default(true),
    sort: integer('sort').notNull().default(0),

    meta: jsonb('meta').$type<Record<string, unknown>>().default({}).notNull(),

    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('token_scene_idx').on(table.sceneId),
    index('token_updated_idx').on(table.sceneId, table.updatedAt),
  ]
);

export type Token = typeof tokens.$inferSelect;
export type TokenInsert = typeof tokens.$inferInsert;
