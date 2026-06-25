import 'dotenv/config';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import * as schema from './schema';

async function main() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool, { schema });

  console.log('🌱 Seeding database...');

  // 1. Clean out existing records
  await db.delete(schema.gameMembers);
  await db.delete(schema.scenes);
  await db.delete(schema.games);
  await db.delete(schema.users);

  // 2. Insert a Mock GM User
  const [gmUser] = await db
    .insert(schema.users)
    .values({
      username: 'DungeonMaster',
      email: 'gm@vtt.com',
      passwordHash: 'hashed_password_placeholder',
    })
    .returning();

  if (!gmUser) throw new Error('Failed to create GM user');
  console.log(`👤 Created User: ${gmUser.username}`);

  // 3. Create the Main Campaign Game Room
  const [campaign] = await db
    .insert(schema.games)
    .values({
      name: 'The Lost Chronicles',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe',
      inviteCode: 'CAMP-1234',
    })
    .returning();

  if (!campaign) throw new Error('Failed to create campaign');
  console.log(`🎮 Created Game: ${campaign.name}`);

  // 4. Create your Scenes matching your UI
  const [prancingPony] = await db
    .insert(schema.scenes)
    .values({
      gameId: campaign.id,
      name: 'The Prancing Pony',
      backgroundUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119',
      dimensions: { width: 1200, height: 800 },
      gridSize: 70,
      gridOffset: { x: 0, y: 0 },
    })
    .returning();

  const [goblinAmbush] = await db
    .insert(schema.scenes)
    .values({
      gameId: campaign.id,
      name: 'Goblin Ambush',
      backgroundUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f',
      dimensions: { width: 2000, height: 2000 },
      gridSize: 50,
      gridOffset: { x: 0, y: 0 },
    })
    .returning();

  if (!prancingPony || !goblinAmbush) throw new Error('Failed to create scenes');
  console.log(`🗺️  Created Scenes: "${prancingPony.name}" & "${goblinAmbush.name}"`);

  // 5. Update the game to set the active scene globally
  await db
    .update(schema.games)
    .set({ activeSceneId: prancingPony.id })
    .where(eq(schema.games.id, campaign.id));

  // 6. Link User to Game as a GM
  await db.insert(schema.gameMembers).values({
    gameId: campaign.id,
    userId: gmUser.id,
    role: 'GM',
    customSceneId: null,
  });

  console.log(`👑 Assigned ${gmUser.username} as GM of the campaign.`);
  console.log('✅ Seeding complete!');

  await pool.end();
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
