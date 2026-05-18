/**
 * CLI: foto(s) de listas de produtores → prisma/seed-produtores.gen.ts
 *
 * Uso:
 *   npm run ocr:produtores -- foto1.jpg foto2.jpg
 *
 * Aplicar resultado:
 *   npm run db:seed:produtores:ocr
 */
import "dotenv/config";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { extractProdutores } from "@/lib/ocr";

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Uso: npm run ocr:produtores -- <foto1> [foto2 ...]");
    process.exit(1);
  }

  console.log(`📷 Processando ${args.length} imagem(ns)...`);
  const { raw, flat } = await extractProdutores(args);

  const outPath = "prisma/seed-produtores.gen.ts";
  const banner = `// AUTO-GERADO por scripts/ocr-produtores.ts em ${new Date().toISOString()}
// Fontes: ${args.map((a) => path.basename(a)).join(", ")}
// REVISAR antes de aplicar. Aplicar com: npm run db:seed:produtores:ocr
`;
  const body = `import type { ProdutorInput } from "./seed-types";

export const OCR_PRODUTORES: ProdutorInput[] = ${JSON.stringify(flat, null, 2)};
`;
  await writeFile(outPath, banner + "\n" + body);

  console.log("");
  console.log("════════════════════════════════════");
  for (const l of raw.linhas) {
    console.log(`  ${l.nome.padEnd(26)}  ${String(l.produtores.length).padStart(4)} produtor(es)`);
  }
  console.log("  " + "─".repeat(46));
  console.log(`  TOTAL${" ".repeat(21)}  ${String(flat.length).padStart(4)} produtor(es)`);
  console.log("");
  console.log(`✓ Saída: ${outPath}`);
  console.log(`→ Revisar e rodar: npm run db:seed:produtores:ocr`);
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
