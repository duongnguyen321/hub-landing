import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const globalDb = globalThis as unknown as { hubReferenceDb?: PrismaClient };
export function db() {
  if (!process.env.DATABASE_URL) throw Error('DATABASE_URL is required');
  if (!globalDb.hubReferenceDb)
    globalDb.hubReferenceDb = new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });
  return globalDb.hubReferenceDb;
}
