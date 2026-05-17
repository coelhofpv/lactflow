/**
 * Seed do LactFlow.
 * - Cria operador "Admin" com PIN 0000 se ainda não existir.
 * - Não popula ProductionEntry (esses vêm do uso real).
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const existing = await db.operator.findUnique({ where: { name: "Admin" } });

  if (existing) {
    console.log("✓ Operator 'Admin' já existe.");
  } else {
    const pinHash = await bcrypt.hash("0000", 10);
    const op = await db.operator.create({
      data: { name: "Admin", pinHash, role: "ADMIN" },
      select: { id: true, name: true, role: true },
    });
    console.log(`✓ Operator criado: ${op.name} (${op.role})  PIN: 0000`);
  }

  const opCount = await db.operator.count();
  const entryCount = await db.productionEntry.count();
  console.log(`\n=== Estado atual ===`);
  console.log(`Operadores ativos: ${opCount}`);
  console.log(`ProductionEntry  : ${entryCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
