import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // ─── Tenant DEMO ─────────────────────────────────────────────────────────
  const tenant = await db.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      name: "Laticínio Demo",
      slug: "demo",
    },
  });
  console.log(`✓ Tenant: ${tenant.name}`);

  // ─── Usuário admin (placeholder — sem Supabase Auth ainda) ───────────────
  const admin = await db.user.upsert({
    where: { email: "admin@lactflow.dev" },
    update: {},
    create: {
      tenantId: tenant.id,
      email: "admin@lactflow.dev",
      name: "Administrador Demo",
      pin: "0000",
      role: "ADMIN",
    },
  });
  console.log(`✓ Admin: ${admin.email}`);

  // ─── Turnos ──────────────────────────────────────────────────────────────
  const shifts = [
    { name: "Manhã", startsAt: "06:00", endsAt: "14:00" },
    { name: "Tarde", startsAt: "14:00", endsAt: "22:00" },
    { name: "Noite", startsAt: "22:00", endsAt: "06:00" },
  ];

  for (const s of shifts) {
    await db.shift.upsert({
      where: { tenantId_name: { tenantId: tenant.id, name: s.name } },
      update: s,
      create: { tenantId: tenant.id, ...s },
    });
  }
  console.log(`✓ ${shifts.length} turnos`);

  // ─── Produtos ────────────────────────────────────────────────────────────
  const products = [
    { name: "Mussarela Barra",   slug: "mussarela-barra",   category: "Mussarela",  measurementType: "PIECE" as const, packageSizes: [] },
    { name: "Mussarela Lanche",  slug: "mussarela-lanche",  category: "Mussarela",  measurementType: "PIECE" as const, packageSizes: [] },
    { name: "Meia Cura",         slug: "meia-cura",         category: "Especiais",  measurementType: "WEIGHT" as const, packageSizes: [] },
    { name: "Frescal",           slug: "frescal",           category: "Frescal",    measurementType: "WEIGHT" as const, packageSizes: [] },
    { name: "Provolone",         slug: "provolone",         category: "Especiais",  measurementType: "WEIGHT" as const, packageSizes: [] },
    { name: "Bola/Cabaça",       slug: "bola-cabaca",       category: "Especiais",  measurementType: "WEIGHT" as const, packageSizes: [] },
    { name: "Palito Cliente",    slug: "palito-cliente",    category: "Palito",     measurementType: "WEIGHT" as const, packageSizes: [] },
    { name: "Palito",            slug: "palito",            category: "Palito",     measurementType: "WEIGHT_PACKAGED" as const, packageSizes: [200, 350, 500] },
    { name: "Nozinho",           slug: "nozinho",           category: "Especiais",  measurementType: "WEIGHT_PACKAGED" as const, packageSizes: [200, 350, 500] },
  ];

  for (const p of products) {
    await db.product.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: p.slug } },
      update: { ...p, tenantId: tenant.id },
      create: { ...p, tenantId: tenant.id },
    });
  }
  console.log(`✓ ${products.length} produtos`);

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
