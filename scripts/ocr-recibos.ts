/**
 * CLI: foto(s) de recibos manuscritos → JSON revisável de entregas.
 *
 * Uso:
 *   npm run ocr:recibos -- foto1.jpg foto2.jpg
 *
 * Saída:
 *   prisma/seed-coletas.gen.json  ← revisar
 *
 * NOTA: aplicação no banco (criar Coleta[]) é etapa separada — exige
 * mapeamento nome→Produtor, validação de linha e operatorId. Por enquanto
 * o JSON revisável já serve para conferência/lançamento manual.
 */
import "dotenv/config";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { extractRecibos } from "@/lib/ocr";

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Uso: npm run ocr:recibos -- <foto1> [foto2 ...]");
    process.exit(1);
  }

  console.log(`📷 Processando ${args.length} imagem(ns)...`);
  const { entregas } = await extractRecibos(args);

  const outPath = "prisma/seed-coletas.gen.json";
  const payload = {
    generatedAt: new Date().toISOString(),
    sources: args.map((a) => path.basename(a)),
    entregas,
  };
  await writeFile(outPath, JSON.stringify(payload, null, 2));

  // Sumário
  const total = entregas.reduce((s, e) => s + e.litros, 0);
  const porPeriodo = entregas.reduce<Record<string, { qtd: number; litros: number }>>((acc, e) => {
    const k = e.periodo ?? "—";
    acc[k] ??= { qtd: 0, litros: 0 };
    acc[k].qtd += 1;
    acc[k].litros += e.litros;
    return acc;
  }, {});
  const datas = new Set(entregas.map((e) => e.data).filter(Boolean));

  console.log("");
  console.log("════════════════════════════════════");
  console.log(`  Entregas extraídas: ${entregas.length}`);
  console.log(`  Litros totais     : ${total.toFixed(2)}`);
  console.log(`  Datas distintas   : ${datas.size}`);
  console.log("");
  console.log("  Por período:");
  for (const [p, v] of Object.entries(porPeriodo)) {
    console.log(`    ${p.padEnd(10)} ${String(v.qtd).padStart(4)} entregas · ${v.litros.toFixed(2)} L`);
  }
  console.log("");
  console.log(`✓ Saída: ${outPath}`);
  console.log(`→ Revise o JSON e use para conferência/lançamento manual.`);
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
