/**
 * Seed do LactFlow.
 *
 * No MVP, os 9 produtos vivem em `src/lib/constants/products.ts` (constantes)
 * — não há cadastro no banco. Este seed só verifica a conexão e deixa um
 * lançamento de demonstração opcional (descomente para popular).
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const count = await db.productionEntry.count();
  console.log(`✓ Banco conectado. ${count} lançamentos existentes.`);

  // Descomente para popular um lançamento de demonstração:
  // await db.productionEntry.create({
  //   data: {
  //     productSlug: "mussarela-barra",
  //     productName: "Mussarela Barra",
  //     type: "PIECE",
  //     quantity: 120,
  //     operator: "Demo",
  //   },
  // });

  console.log("\n✅ Seed concluído.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
