# LactFlow

SaaS de gestão de embalagem para laticínios. PWA mobile-first para o chão de fábrica + dashboard administrativo + relatórios PDF (diário / semanal / mensal / anual).

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** + **Shadcn/UI**
- **Prisma 7** + **PostgreSQL** (via Supabase)
- **Supabase Auth** (admin) + PIN local (operador)
- **@react-pdf/renderer** para relatórios (próximo passo)
- PWA com offline-first

## Domínio

9 produtos com 3 tipos de medida:

| Tipo | Produtos |
|---|---|
| `PIECE` (peça) | Mussarela Barra, Mussarela Lanche |
| `WEIGHT` (kg) | Meia Cura, Frescal, Provolone, Bola/Cabaça, Palito Cliente |
| `WEIGHT_PACKAGED` (200/350/500g) | Palito, Nozinho |

## Setup local

```bash
# 1. Dependências (já instaladas)
npm install

# 2. Configurar .env (copiar .env.example e preencher Supabase)
cp .env.example .env

# 3. Gerar Prisma Client
npm run db:generate

# 4. Aplicar schema no banco (cria tabelas)
npm run db:push

# 5. Popular tenant DEMO + 9 produtos + 3 turnos
npm run db:seed

# 6. Rodar
npm run dev
```

## Scripts

| Script | O quê |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run db:generate` | Gera Prisma Client |
| `npm run db:push` | Aplica schema no banco (sem migration) |
| `npm run db:migrate` | Cria nova migration |
| `npm run db:studio` | Abre Prisma Studio |
| `npm run db:seed` | Popula dados iniciais |

## Estrutura

```
src/
├── app/
│   ├── layout.tsx         # Root layout (PWA-ready)
│   └── page.tsx           # Landing
├── components/
│   └── ui/                # Shadcn/UI
├── lib/
│   ├── db.ts              # Prisma singleton
│   ├── products.ts        # Helpers de cálculo (peça/peso/pacote)
│   ├── supabase/          # Server/client/middleware
│   └── utils.ts
├── middleware.ts          # Refresh sessão Supabase
└── generated/prisma/      # Prisma Client (não commitar)

prisma/
├── schema.prisma          # Schema multi-tenant
└── seed.ts                # 9 produtos + tenant DEMO
```

## Roadmap MVP (4 semanas)

- [x] **Semana 1:** fundação (Next.js + Prisma + Supabase + Shadcn + schema)
- [ ] **Semana 2:** fluxo do operador (sessão, grid de produtos, modais por tipo, offline)
- [ ] **Semana 3:** dashboard admin (cards, gráficos, CRUDs, histórico)
- [ ] **Semana 4:** relatórios PDF (diário/semanal/mensal/anual + share)

## Configurar Supabase

1. Criar projeto em [supabase.com](https://supabase.com)
2. Database → Connection string → URI → copiar para `DATABASE_URL` (porta 6543)
3. Trocar porta para 5432 e copiar para `DIRECT_URL`
4. Project Settings → API → copiar `anon key` e `service_role key`
5. Rodar `npm run db:push` para criar as tabelas
6. Rodar `npm run db:seed` para popular produtos
