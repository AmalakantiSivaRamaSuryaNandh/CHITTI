import { PrismaClient } from "@prisma/client";
const instance = globalThis as unknown as { db?: PrismaClient };
export const db = instance.db ?? new PrismaClient({ log: [] });
if (process.env.NODE_ENV !== "production") instance.db = db;
