/**
 * Aplica `prisma/seed-produtores.gen.ts` no banco.
 * Idempotente: upsert por (linhaId, nome). Re-rodar é seguro.
 */
import { PrismaClient } from "@prisma/client";
import { OCR_PRODUTORES } from "./seed-produtores.gen";

const db = new PrismaClient();

async function main() {
  if (OCR_PRODUTORES.length === 0) {
    console.log("⚠️  OCR_PRODUTORES vazio.");
    return;
  }

  const linhas = await db.linha.findMany({ select: { id: true, nome: true } });
  const linhaMap = new Map(linhas.map((l) => [l.nome.toLowerCase(), l.id]));

  let created = 0;
  let skipped = 0;
  const missing = new Set<string>();

  for (const p of OCR_PRODUTORES) {
    const nome = p.nome.trim();
    const linhaNome = p.linha.trim();
    const linhaId = linhaMap.get(linhaNome.toLowerCase());
    if (!linhaId) {
      missing.add(linhaNome);
      continue;
    }
    const exists = await db.produtor.findUnique({
      where: { linhaId_nome: { linhaId, nome } },
      select: { id: true },
    });
    if (exists) {
      skipped++;
      continue;
    }
    await db.produtor.create({
      data: { linhaId, nome, observacoes: p.observacoes?.trim() || null },
    });
    created++;
  }

  console.log("");
  console.log("════════════════════════════════════");
  console.log(`✓ Criados:    ${created}`);
  console.log(`• Já existem: ${skipped}`);
  if (missing.size) {
    console.log(`⚠ Linhas não encontradas:`);
    missing.forEach((ln) => console.log(`   - "${ln}"`));
  }

  const counts = await db.linha.findMany({
    orderBy: { nome: "asc" },
    include: { _count: { select: { produtores: true } } },
  });
  console.log("");
  console.log("CONTAGEM FINAL POR LINHA");
  for (const l of counts) {
    console.log(`  ${l.nome.padEnd(26)}  ${String(l._count.produtores).padStart(4)} produtor(es)`);
  }
}

main()
  .catch((e) => {
    console.error("❌", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
