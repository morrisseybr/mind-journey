import { createPrismaDb } from "./db/prisma/PrismaDB";

export function createSharedContext() {
    const prismaDb = createPrismaDb();
    return {
        prismaDb,
    };
}