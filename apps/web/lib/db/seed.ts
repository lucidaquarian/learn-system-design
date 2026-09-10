/* eslint-disable no-console */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { lessonProgress, placements, users } from './schema';

const url = process.env.DATABASE_URL ?? 'postgres://course:course@localhost:5432/course';

/** A dev learner part-way through the core track, so the UI has real state. */
async function main() {
  const client = postgres(url, { max: 1 });
  const db = drizzle(client);

  const [user] = await db
    .insert(users)
    .values({ email: 'dev@example.com', name: 'Dev Learner' })
    .onConflictDoNothing()
    .returning();

  const learner = user ?? (await db.select().from(users).limit(1)).at(0);
  if (!learner) throw new Error('could not create or find a seed user');

  await db
    .insert(placements)
    .values({ userId: learner.id, track: 'core', override: 0 })
    .onConflictDoNothing();

  await db
    .insert(lessonProgress)
    .values({
      userId: learner.id,
      slug: 'consistent-hashing',
      status: 'in_progress',
      secondsWatched: 42,
    })
    .onConflictDoNothing();

  await client.end();
  console.log(`seeded ${learner.email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
