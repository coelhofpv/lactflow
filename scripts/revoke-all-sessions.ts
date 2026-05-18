/**
 * Força re-login de TODOS operadores ativos (bump sessionVersion).
 * Uso: npx tsx scripts/revoke-all-sessions.ts
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const r = await db.operator.updateMany({
    where: { active: true },
    data: { sessionVersion: { increment: 1 } },
  });
  console.log(`✓ ${r.count} operadores tiveram sessões revogadas (sessionVersion +1)`);
}
main().finally(() => db.$disconnect());
