/**
 * Seed do LactFlow.
 * - Cria operador "Admin" com PIN 0000 (idempotente)
 * - Cria as 4 linhas de coleta (idempotente)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const LINHAS_INICIAIS = [
  { nome: "Linha Cezinha", motorista: "Cezinha" },
  { nome: "Linha Fabinho", motorista: "Fabinho" },
  { nome: "Linha Seu Luizinho", motorista: "Seu Luizinho" },
  { nome: "Linha Dirceu", motorista: "Dirceu" },
];

async function main() {
  // ── Admin ────────────────────────────────────────────────────────────────
  const existingAdmin = await db.operator.findUnique({ where: { name: "Admin" } });
  if (existingAdmin) {
    console.log("✓ Operator 'Admin' já existe.");
  } else {
    const pinHash = await bcrypt.hash("0000", 10);
    const op = await db.operator.create({
      data: { name: "Admin", pinHash, role: "ADMIN" },
      select: { id: true, name: true, role: true },
    });
    console.log(`✓ Operator criado: ${op.name} (${op.role})  PIN: 0000`);
  }

  // ── Linhas de coleta ─────────────────────────────────────────────────────
  for (const linha of LINHAS_INICIAIS) {
    const existing = await db.linha.findUnique({ where: { nome: linha.nome } });
    if (existing) {
      console.log(`  • Linha já existe: ${linha.nome}`);
    } else {
      await db.linha.create({ data: linha });
      console.log(`✓ Linha criada: ${linha.nome}`);
    }
  }

  // ── Estado ───────────────────────────────────────────────────────────────
  const [opCount, entryCount, linhaCount, produtorCount, coletaCount] = await Promise.all([
    db.operator.count(),
    db.productionEntry.count(),
    db.linha.count(),
    db.produtor.count(),
    db.coleta.count(),
  ]);
  console.log(`\n=== Estado atual ===`);
  console.log(`Operadores       : ${opCount}`);
  console.log(`ProductionEntry  : ${entryCount}`);
  console.log(`Linhas           : ${linhaCount}`);
  console.log(`Produtores       : ${produtorCount}`);
  console.log(`Coletas          : ${coletaCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
