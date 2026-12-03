import { existsSync } from 'node:fs';
import { db } from '../lib/db';
import settings from '../prisma/site-settings.json';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const client = db();
try {
  const entries = Object.entries(settings);
  await client.$transaction(
    entries.map(([key, value]) =>
      client.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } }),
    ),
  );
  console.log(`Saved ${entries.length} public donation settings.`);
} finally {
  await client.$disconnect();
}
