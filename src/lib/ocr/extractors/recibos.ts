/**
 * Extractor: recibos manuscritos de coleta de leite.
 * Foto de uma página → array de entregas {produtor, litros, data, período?}.
 */
import { Type } from "@google/genai";
import { extractFromImages, type ImageInput } from "../extract";

export const RECIBOS_PROMPT = `Você é OCR especialista em recibos manuscritos brasileiros de coleta de leite.

Cada imagem mostra um ou mais recibos/anotações de coleta. Tipicamente em formato de tabela com colunas: nome do produtor, quantidade em litros, e às vezes data + período (manhã/tarde/noite).

Tarefa: extrair TODAS as entregas legíveis.

Regras gerais:
- 1 entrega = 1 par {produtor, litros, data, período?}
- Se o mesmo produtor aparecer em colunas diferentes do mesmo recibo (manhã/tarde/noite), gerar UMA entrega por período
- Se a página tiver várias datas, atribuir corretamente cada entrega à sua data
- NÃO inventar produtores ou números — se ilegível, omitir a entrega

Normalização:
- Nome do produtor: Title Case com acentos ortográficos óbvios ("PEDRO BENTO" → "Pedro Bento")
- Litros: número decimal em ponto (não vírgula). Ex: "12,5" → 12.5
- Data: ISO "YYYY-MM-DD". Se só vir dia/mês, use o ano atual. Se não vir data nenhuma, omita o campo.
- Período: "MANHA" | "TARDE" | "NOITE" (sem acento). Omita se não estiver claro.

Casos de não-entrega (omitir):
- Total / Subtotal / Saldo
- Cabeçalhos ("LINHA X")
- Valores em dinheiro (R$)
- Riscado ou X (operador cancelou)
- "-" ou em branco`;

export const RECIBOS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    entregas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          produtor: { type: Type.STRING, description: "Nome em Title Case" },
          litros: { type: Type.NUMBER, description: "Decimal em ponto, ex: 12.5" },
          data: { type: Type.STRING, description: "ISO YYYY-MM-DD", nullable: true },
          periodo: {
            type: Type.STRING,
            enum: ["MANHA", "TARDE", "NOITE"],
            nullable: true,
          },
          observacoes: { type: Type.STRING, nullable: true },
        },
        required: ["produtor", "litros"],
      },
    },
  },
  required: ["entregas"],
};

export type ReciboEntrega = {
  produtor: string;
  litros: number;
  data?: string | null;
  periodo?: "MANHA" | "TARDE" | "NOITE" | null;
  observacoes?: string | null;
};

export type RecibosOcrResult = { entregas: ReciboEntrega[] };

export async function extractRecibos(images: ImageInput[]): Promise<RecibosOcrResult> {
  const raw = await extractFromImages<RecibosOcrResult>({
    images,
    prompt: RECIBOS_PROMPT,
    schema: RECIBOS_SCHEMA,
  });

  // Sanitização defensiva
  raw.entregas = raw.entregas
    .filter((e) => e.produtor?.trim() && Number.isFinite(e.litros) && e.litros > 0)
    .map((e) => ({
      produtor: e.produtor.trim(),
      litros: Number(e.litros),
      data: e.data?.trim() || null,
      periodo: e.periodo ?? null,
      observacoes: e.observacoes?.trim() || null,
    }));

  return raw;
}
