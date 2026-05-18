/**
 * Seed de produtores — idempotente.
 * Lista extraída das fotos das listas físicas das 4 linhas:
 *   Linha Cezinha · Linha Fabinho · Linha Seu Luizinho · Linha Dirceu
 *
 * Como rodar:
 *   npm run db:seed:produtores
 *
 * Anti-duplicidade:
 *   - Upsert por (linhaId, nome) — schema tem @@unique
 *   - Trim de espaços; mantém case original (já normalizado abaixo)
 *   - Re-rodar não cria duplicados nem sobrescreve observações
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

type ProdutorInput = {
  linha: string;
  nome: string;
  observacoes?: string;
};

// ─── LISTA EXTRAÍDA DAS FOTOS ───────────────────────────────────────────────
// Grafia: Title Case, acentos onde claramente identificáveis. Edite livre.
// ────────────────────────────────────────────────────────────────────────────
const PRODUTORES: ProdutorInput[] = [
  // ═══════════════════════════════════════════════════════════════════════
  // LINHA CEZINHA
  // ═══════════════════════════════════════════════════════════════════════
  { linha: "Linha Cezinha", nome: "Alexandre" },
  { linha: "Linha Cezinha", nome: "Celso" },
  { linha: "Linha Cezinha", nome: "Joana Trombetoni" },
  { linha: "Linha Cezinha", nome: "Beto" },
  { linha: "Linha Cezinha", nome: "Mateus" },
  { linha: "Linha Cezinha", nome: "Tarciso Costa" },
  { linha: "Linha Cezinha", nome: "Ronei" },
  { linha: "Linha Cezinha", nome: "João Bat" },
  { linha: "Linha Cezinha", nome: "Pedro Bento" },
  { linha: "Linha Cezinha", nome: "Nego" },
  { linha: "Linha Cezinha", nome: "João Urutu" },
  { linha: "Linha Cezinha", nome: "Jesus" },
  { linha: "Linha Cezinha", nome: "Adelmo" },
  { linha: "Linha Cezinha", nome: "Zé Luiz" },
  { linha: "Linha Cezinha", nome: "Davi" },
  { linha: "Linha Cezinha", nome: "Maurício" },
  { linha: "Linha Cezinha", nome: "Dito Chicuta" },
  { linha: "Linha Cezinha", nome: "Rubinho" },
  { linha: "Linha Cezinha", nome: "Marquinho" },
  { linha: "Linha Cezinha", nome: "Dito Rozino" },
  { linha: "Linha Cezinha", nome: "Antônio" },
  { linha: "Linha Cezinha", nome: "Pedro Rozino" },
  { linha: "Linha Cezinha", nome: "Benedito Rodrigues" },
  { linha: "Linha Cezinha", nome: "Gerson Pulino" },
  { linha: "Linha Cezinha", nome: "Tarciso Inácio" },
  { linha: "Linha Cezinha", nome: "Cristiano" },
  { linha: "Linha Cezinha", nome: "Nilton Toledo" },
  { linha: "Linha Cezinha", nome: "Lúcio" },

  // ═══════════════════════════════════════════════════════════════════════
  // LINHA FABINHO
  // ═══════════════════════════════════════════════════════════════════════
  { linha: "Linha Fabinho", nome: "Deca" },
  { linha: "Linha Fabinho", nome: "Fabinho" },
  { linha: "Linha Fabinho", nome: "Zé Marçal" },
  { linha: "Linha Fabinho", nome: "Zé Carlos" },
  { linha: "Linha Fabinho", nome: "Joel" },
  { linha: "Linha Fabinho", nome: "Lupercio" },
  { linha: "Linha Fabinho", nome: "Sebastião" },
  { linha: "Linha Fabinho", nome: "Demar" },
  { linha: "Linha Fabinho", nome: "Xikito" },
  { linha: "Linha Fabinho", nome: "Dalvair" },
  { linha: "Linha Fabinho", nome: "Leu" },
  { linha: "Linha Fabinho", nome: "Francisco" },
  { linha: "Linha Fabinho", nome: "Wilson" },
  { linha: "Linha Fabinho", nome: "Roberto" },
  { linha: "Linha Fabinho", nome: "Geraldo Matheus" },
  { linha: "Linha Fabinho", nome: "Geninho" },
  { linha: "Linha Fabinho", nome: "Cezar" },
  { linha: "Linha Fabinho", nome: "José Godoi" },
  { linha: "Linha Fabinho", nome: "Tião Geraldo" },
  { linha: "Linha Fabinho", nome: "Orcílio" },
  { linha: "Linha Fabinho", nome: "Daltair" },
  { linha: "Linha Fabinho", nome: "Rose" },
  { linha: "Linha Fabinho", nome: "Roque" },
  { linha: "Linha Fabinho", nome: "Vicente" },
  { linha: "Linha Fabinho", nome: "José" },
  { linha: "Linha Fabinho", nome: "José Antônio" },
  { linha: "Linha Fabinho", nome: "Rodrigo" },

  // ═══════════════════════════════════════════════════════════════════════
  // LINHA SEU LUIZINHO
  // ═══════════════════════════════════════════════════════════════════════
  { linha: "Linha Seu Luizinho", nome: "Sebastião" },
  { linha: "Linha Seu Luizinho", nome: "Celso" },
  { linha: "Linha Seu Luizinho", nome: "Pedro do Couto" },
  { linha: "Linha Seu Luizinho", nome: "Sebastião do Couto" },
  { linha: "Linha Seu Luizinho", nome: "José Ribeiro" },
  { linha: "Linha Seu Luizinho", nome: "Marcelo" },
  { linha: "Linha Seu Luizinho", nome: "Francisco" },
  { linha: "Linha Seu Luizinho", nome: "Conceição" },
  { linha: "Linha Seu Luizinho", nome: "Lico" },
  { linha: "Linha Seu Luizinho", nome: "Luiz Carreto" },
  { linha: "Linha Seu Luizinho", nome: "Diego" },
  { linha: "Linha Seu Luizinho", nome: "Ademir" },
  { linha: "Linha Seu Luizinho", nome: "Carlão" },
  { linha: "Linha Seu Luizinho", nome: "Dino" },
  { linha: "Linha Seu Luizinho", nome: "Eliseu" },
  { linha: "Linha Seu Luizinho", nome: "João" },
  { linha: "Linha Seu Luizinho", nome: "Pedro" },
  { linha: "Linha Seu Luizinho", nome: "Benedito" },
  { linha: "Linha Seu Luizinho", nome: "Brazilino" },
  { linha: "Linha Seu Luizinho", nome: "Roza" },
  { linha: "Linha Seu Luizinho", nome: "Joaquim" },
  { linha: "Linha Seu Luizinho", nome: "Diomar" },
  { linha: "Linha Seu Luizinho", nome: "Roberto" },
  { linha: "Linha Seu Luizinho", nome: "Paulo" },
  { linha: "Linha Seu Luizinho", nome: "Joelma" },
  { linha: "Linha Seu Luizinho", nome: "João Alvarenga" },
  { linha: "Linha Seu Luizinho", nome: "Elton" },
  { linha: "Linha Seu Luizinho", nome: "Carlinho" },
  { linha: "Linha Seu Luizinho", nome: "Lino" },
  { linha: "Linha Seu Luizinho", nome: "Pita" },
  { linha: "Linha Seu Luizinho", nome: "Éder", observacoes: "Funcionário" },

  // ═══════════════════════════════════════════════════════════════════════
  // LINHA DIRCEU
  // ═══════════════════════════════════════════════════════════════════════
  { linha: "Linha Dirceu", nome: "Dito Pereira" },
  { linha: "Linha Dirceu", nome: "João" },
  { linha: "Linha Dirceu", nome: "Arfeu" },
  { linha: "Linha Dirceu", nome: "Divino" },
  { linha: "Linha Dirceu", nome: "Julio Pereira" },
  { linha: "Linha Dirceu", nome: "Paulo" },
  { linha: "Linha Dirceu", nome: "Nardo" },
  { linha: "Linha Dirceu", nome: "João A" },
  { linha: "Linha Dirceu", nome: "Joaquim" },
  { linha: "Linha Dirceu", nome: "Daniel" },
  { linha: "Linha Dirceu", nome: "Dil" },
  { linha: "Linha Dirceu", nome: "Cadu" },
  { linha: "Linha Dirceu", nome: "Vinícios" },
  { linha: "Linha Dirceu", nome: "Roberto Lazinho" },
  { linha: "Linha Dirceu", nome: "João Batista" },
  { linha: "Linha Dirceu", nome: "Francisco" },
  { linha: "Linha Dirceu", nome: "Jesus" },
  { linha: "Linha Dirceu", nome: "Roberto" },
  { linha: "Linha Dirceu", nome: "Luiz Valentino" },
  { linha: "Linha Dirceu", nome: "Paulinho" },
  { linha: "Linha Dirceu", nome: "Doni" },
  { linha: "Linha Dirceu", nome: "Tieco" },
  { linha: "Linha Dirceu", nome: "Ovídio" },
  { linha: "Linha Dirceu", nome: "Anderson" },
  { linha: "Linha Dirceu", nome: "Amadeu" },
  { linha: "Linha Dirceu", nome: "Cláudio P" },
  { linha: "Linha Dirceu", nome: "Zé Eurídio" },
  { linha: "Linha Dirceu", nome: "Sebastião Lino" },
  { linha: "Linha Dirceu", nome: "Zé Mirtinho" },
];

// ────────────────────────────────────────────────────────────────────────────

async function main() {
  if (PRODUTORES.length === 0) {
    console.log("⚠️  PRODUTORES vazio. Edite prisma/seed-produtores.ts.");
    await printSummary();
    return;
  }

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

  console.log("");
  console.log("════════════════════════════════════");
  console.log(`✓ Criados:    ${created}`);
  console.log(`• Já existem: ${skipped}`);
  if (errors.length) console.log(`✗ Erros:      ${errors.length}`);
  if (missingLinhas.size) {
    console.log(`⚠ Linhas não encontradas (${missingLinhas.size}):`);
    missingLinhas.forEach((ln) => console.log(`   - "${ln}"`));
  }
  if (errors.length) {
    console.log(`\nDetalhes:`);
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
