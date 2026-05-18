/**
 * Núcleo do pipeline OCR. Domínio-agnóstico.
 * Use em CLI scripts ou API routes.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getGenAI, OCR_DEFAULT_MODEL } from "./client";

export type ImageInput = string | { path: string } | { base64: string; mimeType: string };

function mimeFromExt(p: string): string {
  const ext = path.extname(p).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".heic") return "image/heic";
  return "image/jpeg";
}

async function toInlinePart(img: ImageInput) {
  if (typeof img === "string") {
    return {
      inlineData: {
        data: (await readFile(img)).toString("base64"),
        mimeType: mimeFromExt(img),
      },
    };
  }
  if ("path" in img) {
    return {
      inlineData: {
        data: (await readFile(img.path)).toString("base64"),
        mimeType: mimeFromExt(img.path),
      },
    };
  }
  return { inlineData: { data: img.base64, mimeType: img.mimeType } };
}

export type ExtractOptions<T> = {
  images: ImageInput[];
  prompt: string;
  // JSON schema do @google/genai (use `Type` do SDK ao montar)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  schema: any;
  model?: string;
  temperature?: number;
  /** Hook opcional para normalizar/validar antes de retornar */
  transform?: (raw: unknown) => T;
};

/**
 * Envia imagens + prompt ao Gemini com responseSchema e retorna o JSON tipado.
 * Throws em payload vazio ou JSON inválido.
 */
export async function extractFromImages<T>(opts: ExtractOptions<T>): Promise<T> {
  if (opts.images.length === 0) throw new Error("Nenhuma imagem fornecida");

  const ai = getGenAI();
  const parts = await Promise.all(opts.images.map(toInlinePart));

  const res = await ai.models.generateContent({
    model: opts.model ?? process.env.GEMINI_MODEL ?? OCR_DEFAULT_MODEL,
    contents: [{ role: "user", parts: [...parts, { text: opts.prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: opts.schema,
      temperature: opts.temperature ?? 0,
    },
  });

  const text = res.text;
  if (!text) throw new Error("Gemini retornou resposta vazia");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`JSON inválido do Gemini:\n${text}`);
  }

  return opts.transform ? opts.transform(parsed) : (parsed as T);
}
