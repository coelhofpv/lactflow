/**
 * OCR de listas de produtores via Gemini 2.0 Flash.
 *
 * Uso:
 *   npx tsx scripts/ocr-produtores.ts <foto1> [foto2 ...]
 *
 * Saída:
 *   prisma/seed-produtores.gen.ts  ← REVISAR antes de aplicar
 *   npm run db:seed:produtores:ocr ← upsert idempotente
 *
 * Custo: Gemini 2.0 Flash ~$0.0001/imagem (negligível).
 */
import "dotenv/config";
import { GoogleGenAI, Type } from "@google/genai";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const MODEL = "gemini-2.0-flash";

const PROMPT = `Você é OCR especialista em listas manuscritas brasileiras de coleta de leite.

Cada imagem mostra uma página com uma ou mais linhas de coleta. Cabeçalhos azuis com "LINHA <NOME>" indicam o início de uma linha. Os nomes embaixo do cabeçalho são produtores daquela linha até o próximo cabeçalho.

Tarefa: extrair TODOS os nomes de produtores agrupados por linha.

Regras:
- Normalize para Title Case ("PEDRO BENTO" → "Pedro Bento")
- Aplique acentuação ortográfica óbvia ("MAURICIO" → "Maurício", "JOSE" → "José", "SEBASTIAO" → "Sebastião")
- Mantenha apelidos curtos literais ("Beto", "Nego", "Cadu")
- Junte palavras coladas no original ("JOÃOBAT" → "João Bat")
- Se algo aparecer com sufixo descritivo (ex: "EDER FUNCIONARIO"), separe: nome="Éder", observacoes="Funcionário"
- Ignore linhas vazias, linhas "TOTAL DO DIA" e colunas de números
- Se o mesmo nome aparece em fotos consecutivas (overlap), liste UMA vez na linha correta
- Em caso de ambiguidade, prefira a grafia mais comum em português brasileiro
- Linhas válidas do projeto: "Linha Cezinha", "Linha Fabinho", "Linha Seu Luizinho", "Linha Dirceu" — mas extraia o que ver, mesmo se for outra linha
- NÃO invente nomes não presentes na imagem`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    linhas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nome: { type: Type.STRING, description: 'Ex: "Linha Cezinha"' },
          produtores: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nome: { type: Type.STRING },
                observacoes: { type: Type.STRING, nullable: true },
              },
              required: ["nome"],
            },
          },
        },
        required: ["nome", "produtores"],
      },
    },
  },
  required: ["linhas"],
};

type OcrOutput = {
  linhas: Array<{
    nome: string;
    produtores: Array<{ nome: string; observacoes?: string | null }>;
  }>;
};

function mimeFromPath(p: string): string {
  const ext = path.extname(p).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".heic") return "image/heic";
  return "image/jpeg";
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Uso: npx tsx scripts/ocr-produtores.ts <foto1> [foto2 ...]");
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("❌ GEMINI_API_KEY ausente no .env (https://aistudio.google.com/apikey)");
    process.exit(1);
  }

  console.log(`📷 Processando ${args.length} imagem(ns)...`);
  const ai = new GoogleGenAI({ apiKey });

  const imageParts = await Promise.all(
    args.map(async (p) => ({
      inlineData: {
        data: (await readFile(p)).toString("base64"),
        mimeType: mimeFromPath(p),
      },
    }))
  );

  const res = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: [...imageParts, { text: PROMPT }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0,
    },
  });

  const text = res.text;
  if (!text) {
    console.error("❌ Resposta vazia do Gemini");
    process.exit(1);
  }

  let data: OcrOutput;
  try {
    data = JSON.parse(text);
  } catch {
    console.error("❌ Gemini retornou JSON inválido:\n", text);
    process.exit(1);
  }

  // Achata para o formato do seed
  const flat = data.linhas.flatMap((l) =>
    l.produtores.map((p) => ({
      linha: l.nome.trim(),
      nome: p.nome.trim(),
      observacoes: p.observacoes?.trim() || undefined,
    }))
  );

  const outPath = "prisma/seed-produtores.gen.ts";
  const banner = `// AUTO-GERADO por scripts/ocr-produtores.ts em ${new Date().toISOString()}
// Fontes: ${args.map((a) => path.basename(a)).join(", ")}
// REVISAR antes de aplicar. Aplicar com: npm run db:seed:produtores:ocr
`;
  const body = `import type { ProdutorInput } from "./seed-types";

export const OCR_PRODUTORES: ProdutorInput[] = ${JSON.stringify(flat, null, 2)};
`;
  await writeFile(outPath, banner + "\n" + body);

  // Sumário
  console.log("");
  console.log("════════════════════════════════════");
  for (const l of data.linhas) {
    console.log(`  ${l.nome.padEnd(26)}  ${String(l.produtores.length).padStart(4)} produtor(es)`);
  }
  console.log("  " + "─".repeat(46));
  console.log(`  TOTAL${" ".repeat(21)}  ${String(flat.length).padStart(4)} produtor(es)`);
  console.log("");
  console.log(`✓ Saída: ${outPath}`);
  console.log(`→ Revisar e rodar: npm run db:seed:produtores:ocr`);
}

main().catch((e) => {
  console.error("❌ Falha no OCR:", e);
  process.exit(1);
});
