/**
 * Extractor: listas físicas de produtores de leite por linha.
 * Domínio: LactFlow Pulse · seed de Produtor[].
 */
import { Type } from "@google/genai";
import { extractFromImages, type ImageInput } from "../extract";

export const PRODUTORES_PROMPT = `Você é OCR especialista em listas manuscritas brasileiras de coleta de leite.

Cada imagem mostra uma página com uma ou mais linhas de coleta. Cabeçalhos azuis com "LINHA <NOME>" indicam o início de uma linha. Os nomes embaixo do cabeçalho são produtores daquela linha até o próximo cabeçalho.

Tarefa: extrair TODOS os nomes de produtores agrupados por linha.

Regras:
- Normalize para Title Case ("PEDRO BENTO" → "Pedro Bento")
- Aplique acentuação ortográfica óbvia ("MAURICIO" → "Maurício", "JOSE" → "José", "SEBASTIAO" → "Sebastião")
- Mantenha apelidos curtos literais ("Beto", "Nego", "Cadu")
- Junte palavras coladas no original ("JOÃOBAT" → "João Bat")
- Se algo aparecer com sufixo descritivo (ex: "EDER FUNCIONARIO"), separe: nome="Éder", observacoes="Funcionário"
- Ignore linhas vazias, "TOTAL DO DIA" e colunas de números
- Se o mesmo nome aparece em fotos consecutivas (overlap), liste UMA vez na linha correta
- Em caso de ambiguidade, prefira a grafia mais comum em português brasileiro
- Linhas válidas: "Linha Cezinha", "Linha Fabinho", "Linha Seu Luizinho", "Linha Dirceu" — extraia o que ver
- NÃO invente nomes não presentes na imagem`;

export const PRODUTORES_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    linhas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nome: { type: Type.STRING },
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

export type ProdutoresOcrResult = {
  linhas: Array<{
    nome: string;
    produtores: Array<{ nome: string; observacoes?: string | null }>;
  }>;
};

/** Resultado achatado pronto pra alimentar o seed. */
export type ProdutorFlat = {
  linha: string;
  nome: string;
  observacoes?: string;
};

export async function extractProdutores(images: ImageInput[]): Promise<{
  raw: ProdutoresOcrResult;
  flat: ProdutorFlat[];
}> {
  const raw = await extractFromImages<ProdutoresOcrResult>({
    images,
    prompt: PRODUTORES_PROMPT,
    schema: PRODUTORES_SCHEMA,
  });

  const flat: ProdutorFlat[] = raw.linhas.flatMap((l) =>
    l.produtores.map((p) => ({
      linha: l.nome.trim(),
      nome: p.nome.trim(),
      observacoes: p.observacoes?.trim() || undefined,
    }))
  );

  return { raw, flat };
}
