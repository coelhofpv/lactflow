/**
 * Aplica `prisma/seed-coletas.gen.json` no banco.
 *
 * Match nome → Produtor: case-insensitive + sem acento.
 * Idempotente: upsert por (produtorId, data, periodo).
 *
 * Requisitos por entrega:
 *   - produtor: existir e ser ÚNICO no banco (homônimos entre linhas → skip)
 *   - data:     ISO YYYY-MM-DD obrigatório
 *   - periodo:  MANHA | TARDE | NOITE obrigatório
 *
 * Operador: usa o Admin existente (campo "operator" do registro).
 */
import { PrismaClient } from "@prisma/client";
import { readFile } from "node:fs/promises";

const db = new PrismaClient();
const GEN_PATH = "prisma/seed-coletas.gen.json";

type Entrega = {
  produtor: string;
  litros: number;
  data?: string | null;
  periodo?: "MANHA" | "TARDE" | "NOITE" | null;
  observacoes?: string | null;
};

type GenPayload = { entregas: Entrega[]; sources?: string[]; generatedAt?: string };

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

async function main() {
  let raw: GenPayload;
  try {
    raw = JSON.parse(await readFile(GEN_PATH, "utf-8")) as GenPayload;
  } catch (e) {
    console.error(`❌ Não consegui ler ${GEN_PATH}. Rode "npm run ocr:recibos -- <fotos>" antes.`);
    console.error(e);
    process.exit(1);
  }

  const entregas = raw.entregas ?? [];
  if (entregas.length === 0) {
    console.log("⚠️  Sem entregas no JSON.");
    return;
  }

  // Pré-carrega operador (preferir Admin) e produtores
  const admin = await db.operator.findUnique({ where: { name: "Admin" } });
  if (!admin) {
    console.error("❌ Operator 'Admin' não encontrado. Rode npm run db:seed primeiro.");
    process.exit(1);
  }

  const produtores = await db.produtor.findMany({
    where: { ativo: true },
    select: { id: true, nome: true, linhaId: true },
  });
  // Índice por nome normalizado → lista (pra detectar homônimos)
  const byName = new Map<string, typeof produtores>();
  for (const p of produtores) {
    const k = norm(p.nome);
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k)!.push(p);
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;
  const notFound = new Set<string>();
  const ambiguous = new Set<string>();
  const invalid: string[] = [];

  for (const e of entregas) {
    if (!e.produtor?.trim() || !Number.isFinite(e.litros) || e.litros <= 0) {
      invalid.push(`payload inválido: ${JSON.stringify(e)}`);
      continue;
    }
    if (!e.data) {
      invalid.push(`${e.produtor}: data ausente`);
      continue;
    }
    if (!e.periodo || !["MANHA", "TARDE", "NOITE"].includes(e.periodo)) {
      invalid.push(`${e.produtor}: período ausente/inválido (${e.periodo})`);
      continue;
    }
    const dt = new Date(`${e.data}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) {
      invalid.push(`${e.produtor}: data inválida "${e.data}"`);
      continue;
    }

    const matches = byName.get(norm(e.produtor)) ?? [];
    if (matches.length === 0) {
      notFound.add(e.produtor);
      continue;
    }
    if (matches.length > 1) {
      ambiguous.add(e.produtor);
      continue;
    }
    const p = matches[0]!;

    // Upsert por unique([produtorId, data, periodo])
    const existing = await db.coleta.findUnique({
      where: { produtorId_data_periodo: { produtorId: p.id, data: dt, periodo: e.periodo } },
      select: { id: true, litros: true },
    });

    if (existing) {
      if (Number(existing.litros) === e.litros) {
        skipped++;
        continue;
      }
      await db.coleta.update({
        where: { id: existing.id },
        data: {
          litros: e.litros,
          observacao: e.observacoes ?? null,
          operator: admin.name,
          operatorId: admin.id,
        },
      });
      updated++;
    } else {
      await db.coleta.create({
        data: {
          produtorId: p.id,
          linhaId: p.linhaId,
          data: dt,
          periodo: e.periodo,
          litros: e.litros,
          observacao: e.observacoes ?? null,
          operator: admin.name,
          operatorId: admin.id,
        },
      });
      created++;
    }
  }

  // ── Relatório ────────────────────────────────────────────────────────────
  console.log("");
  console.log("════════════════════════════════════");
  console.log(`✓ Criadas:        ${created}`);
  console.log(`↻ Atualizadas:    ${updated}`);
  console.log(`• Já em sync:     ${skipped}`);
  if (invalid.length) console.log(`✗ Inválidas:      ${invalid.length}`);
  if (notFound.size) console.log(`⚠ Produtor não encontrado (${notFound.size}):`);
  notFound.forEach((n) => console.log(`   - "${n}"`));
  if (ambiguous.size) console.log(`⚠ Produtor ambíguo - existe em +1 linha (${ambiguous.size}):`);
  ambiguous.forEach((n) => console.log(`   - "${n}"  → use /dashboard/produtores para revisar`));
  if (invalid.length) {
    console.log(`\nDetalhes de inválidas:`);
    for (const m of invalid.slice(0, 20)) console.log(`   - ${m}`);
    if (invalid.length > 20) console.log(`   ... +${invalid.length - 20}`);
  }
  console.log("");
}

main()
  .catch((e) => {
    console.error("❌", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
