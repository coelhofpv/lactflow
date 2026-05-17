/**
 * Seed de produtores — idempotente.
 *
 * Como usar:
 *   1) Preencher PRODUTORES com a lista (linha + nome + opcional observação)
 *   2) Rodar: npm run db:seed:produtores
 *
 * Anti-duplicidade:
 *   - Usa upsert por (linhaId, nome) — schema tem @@unique
 *   - Re-rodar não cria duplicados nem perde dados
 *   - Produtor já existente fica como está (não sobrescreve observações)
 *
 * NÃO MEXE em frontend/coleta/dashboard.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// ─────────────────────────────────────────────────────────────────────────────
// LISTA DE PRODUTORES
// Adicione abaixo. Use exatamente o nome da linha como está cadastrada:
//   - "Linha Cezinha"
//   - "Linha Fabinho"
//   - "Linha Seu Luizinho"
//   - "Linha Dirceu"
//
// Formato: { linha: "Linha X", nome: "Nome do Produtor", observacoes?: "..." }
// ─────────────────────────────────────────────────────────────────────────────

type ProdutorInput = {
  linha: string;
  nome: string;
  observacoes?: string;
};

const PRODUTORES: ProdutorInput[] = [
  // === LINHA CEZINHA ===
  // { linha: "Linha Cezinha", nome: "" },

  // === LINHA FABINHO ===
  // { linha: "Linha Fabinho", nome: "" },

  // === LINHA SEU LUIZINHO ===
  // { linha: "Linha Seu Luizinho", nome: "" },

  // === LINHA DIRCEU ===
  // { linha: "Linha Dirceu", nome: "" },
];

// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  if (PRODUTORES.length === 0) {
    console.log("⚠️  PRODUTORES está vazio. Edite prisma/seed-produtores.ts.");
    await printSummary();
    return;
  }

  // Carrega todas as linhas em um mapa { nome: id }
  const linhas = await db.linha.findMany({ select: { id: true, nome: true } });
  const linhaMap = new Map(linhas.map((l) => [l.nome.toLowerCase(), l.id]));

  let created = 0;
  let skipped = 0;
  const missingLinhas = new Set<string>();
  const errors: string[] = [];

  for (const p of PRODUTORES) {
    const nome = p.nome.trim();
    const linhaNome = p.linha.trim();
    if (!nome || !linhaNome) {
      errors.push(`Linha ou nome vazio: ${JSON.stringify(p)}`);
      continue;
    }

    const linhaId = linhaMap.get(linhaNome.toLowerCase());
    if (!linhaId) {
      missingLinhas.add(linhaNome);
      continue;
    }

    // Upsert idempotente (não sobrescreve observações de produtor existente)
    const existing = await db.produtor.findUnique({
      where: { linhaId_nome: { linhaId, nome } },
      select: { id: true },
    });

    if (existing) {
      skipped++;
      continue;
    }

    await db.produtor.create({
      data: {
        linhaId,
        nome,
        observacoes: p.observacoes?.trim() || null,
      },
    });
    created++;
  }

  // ── Relatório ──────────────────────────────────────────────────────────────
  console.log("");
  console.log("════════════════════════════════════");
  console.log(`✓ Criados:    ${created}`);
  console.log(`• Já existem: ${skipped}`);
  if (errors.length) console.log(`✗ Erros:      ${errors.length}`);
  if (missingLinhas.size) {
    console.log(`⚠ Linhas não encontradas (${missingLinhas.size}):`);
    for (const ln of missingLinhas) console.log(`   - "${ln}"`);
    console.log(`   Verifique o nome no banco ou rode "npm run db:seed" antes.`);
  }
  if (errors.length) {
    console.log(`\nDetalhes dos erros:`);
    for (const e of errors) console.log(`   - ${e}`);
  }

  await printSummary();
}

async function printSummary() {
  console.log("");
  console.log("════════════════════════════════════");
  console.log("CONTAGEM FINAL POR LINHA");
  console.log("════════════════════════════════════");
  const linhas = await db.linha.findMany({
    orderBy: { nome: "asc" },
    include: { _count: { select: { produtores: true } } },
  });
  let total = 0;
  for (const l of linhas) {
    const tag = l.ativa ? "" : " (inativa)";
    console.log(`  ${l.nome.padEnd(26)}  ${String(l._count.produtores).padStart(4)} produtor(es)${tag}`);
    total += l._count.produtores;
  }
  console.log("  " + "─".repeat(46));
  console.log(`  TOTAL${" ".repeat(21)}  ${String(total).padStart(4)} produtor(es)`);
  console.log("");
}

main()
  .catch((e) => {
    console.error("❌ Falha no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
