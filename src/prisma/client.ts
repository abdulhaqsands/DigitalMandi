import { env } from '../config';

const { PrismaClient } = require('@prisma/client');

declare global {
  var __prisma: InstanceType<typeof PrismaClient> | undefined;
}

export const prisma: InstanceType<typeof PrismaClient> =
  globalThis.__prisma ?? new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (env.NODE_ENV !== 'production') globalThis.__prisma = prisma;

/**
 * Safe raw query: use Prisma.sql from '@prisma/client' so values are parameterized.
 * Example: prisma.$queryRaw(Prisma.sql`SELECT * FROM User WHERE id = ${id}`)
 */
