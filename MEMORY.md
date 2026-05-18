---
project: lactflow-pulse
updated: 2026-05-19
status: production
stack: nextjs14 · prisma6 · supabase · tailwind · shadcn · pwa
repo: D:/projetos/lactflow
---

# Memória Operacional · LactFlow Pulse

## 🎯 Estado atual
- **Brand**: LactFlow Pulse · "O pulso da produção leiteira"
- **Rotas**: `/` · `/login` · `/embalagem` · `/coleta` · `/estoque` · `/tv` · `/dashboard/{coleta,linhas,produtores,operadores,auditoria,relatorios}`
- **Auth**: PIN 4 dígitos · HMAC cookie · 4 roles (ADMIN · SUPERVISOR · OPERATOR · VIEWER)
- **Schema**: Operator · ProductionEntry · Linha · Produtor · Coleta · ItemEstoque · AuditEvent
- **Dados reais**: 115 produtores em 4 linhas (Cezinha 28 · Fabinho 27 · Seu Luizinho 31 · Dirceu 29)
- **PWA**: SW com skipWaiting + cleanupOutdatedCaches · offline queue (IndexedDB + idempotência clientId)
- **Realtime**: Supabase postgres_changes em ProductionEntry + Coleta
- **Bottom nav mobile**: 5 cols (Painel · Embalar · Coleta · Estoque · Relat.)
- **OCR pipeline**: `npm run ocr:produtores|recibos` → `.gen` revisável → `db:seed:*:ocr` (Gemini 2.0/2.5 Flash via `GEMINI_MODEL`)
- **MCP**: `.mcp.json` → `https://mcp.supabase.com` (HTTP/OAuth)
- **Último commit**: `0f0504a` bottom-nav 5 cols

## 🔑 Decisões
- [2026-05-15] Stack Next 14 (não 15) · Prisma 6 (não 7 — breaking config)
- [2026-05-16] `clientId @unique` para idempotência offline (replay seguro)
- [2026-05-16] Sessões via `sessionVersion` no Operator (não tabela Session) — revoga todas de uma vez
- [2026-05-16] Rate limit in-memory por `(operatorId, IP)` — Redis fica pra multi-instância
- [2026-05-16] `xlsx@0.18.5` mantido apesar de CVEs — só consome dados internos
- [2026-05-17] Cookie `secure` via `SESSION_COOKIE_SECURE` env (não `NODE_ENV`) — IP local HTTP precisa
- [2026-05-17] `window.location.assign` no pós-login (não `router.refresh`) — race com cookie
- [2026-05-17] SW NetworkOnly em `/login` — evita loop de auth no PWA
- [2026-05-17] Error boundaries com botão "limpar dados locais" — SW + caches + IDB
- [2026-05-18] Brand bipartido: `LactFlow` bold + `Pulse` light emerald + dot pulsante
- [2026-05-18] OCR via Gemini com `responseSchema`: extractors plugáveis em `src/lib/ocr/` · CLI separa geração de aplicação (`.gen.ts` revisável)
- [2026-05-18] MCP Supabase HTTP/OAuth (não stdio com PAT) — escritas continuam via Prisma
- [2026-05-19] Módulo `/estoque` separado de coleta — `ItemEstoque` com `@@unique([categoria, nome])` · stepper +/− inline
- [2026-05-19] Sem audit log em estoque na v1 — pendência

## 🚧 Pendências
- [ ] **alta** · Audit log no estoque (`ESTOQUE_UPSERTED`, `ESTOQUE_ADJUSTED` no enum AuditType)
- [ ] **alta** · Background Sync API real (custom SW) · hoje só polling 30s + evento `online`
- [ ] **alta** · Rate limit em Redis (Upstash) p/ multi-instância
- [ ] **média** · Refresh sliding do cookie (renovar quando < 1 dia)
- [ ] **média** · Relatórios PDF/Excel de coleta (já temos infra do módulo embalagem)
- [ ] **média** · Importação CSV de produtores em `/dashboard/produtores`
- [ ] **baixa** · Migrar `xlsx` → `exceljs` (CVEs)
- [ ] **baixa** · CRUD completo operador (editar role + redefinir PIN já tem)
- [ ] **baixa** · Tabela Session por device (granularidade > sessionVersion)
- [ ] **limpeza** · Remover logs `[mw]` `[auth]` `[login]` quando estável

## 🧠 Contexto crítico
- **Supabase Realtime**: ativar publication `supabase_realtime` para `ProductionEntry` e `Coleta` (Database → Replication)
- **Gemini OCR**: free tier de `gemini-2.0-flash` pode estar zerado → setar `GEMINI_MODEL=gemini-2.5-flash` no `.env`
- **Estoque**: `quantidade` e `estoqueMinimo` são `Decimal(10,2)` no DB · UI exibe inteiro mas servidor preserva precisão · alerta "baixo" quando `quantidade < estoqueMinimo` e `ativo=true`
- **Cookie em produção (HTTPS)**: setar `SESSION_COOKIE_SECURE=1` no `.env`. Em LAN HTTP deixar vazio.
- **DB URLs**: pooler `6543` (DATABASE_URL) · direct `5432` (DIRECT_URL)
- **PWA em dev**: SW desabilitado (HMR rompe). Testar PWA real só com `build && start`.
- **Admin seed**: `Admin` / PIN `0000` — trocar em produção via `/dashboard/operadores`
- **Constantes técnicas intocadas**: cookie `lactflow_session`, IDB db `lactflow` — mexer invalida sessões/dados existentes
- **xlsx CVEs**: só consumimos dados próprios; não parsear planilha externa
- **Operator self-protect**: ADMIN não pode rebaixar a si mesmo nem desativar a si mesmo
- **MCP Supabase**: `.mcp.json` → `https://mcp.supabase.com` (HTTP/OAuth) · project `dpancfcygkfsvpvswxzu` · auth no browser ao conectar · escritas continuam via Prisma
- **clientId**: sempre nanoid no client antes do submit — server faz no-op se já existe (P2002 capturado)

## 🔗 Links
- Repo: `D:/projetos/lactflow`
- Supabase: `aws-1-us-west-1.pooler.supabase.com` (pooler) · publication: `supabase_realtime`
- Convenção: [[MEMORY_CONVENTION]]
- Projeto irmão: [[funchal-decora]]
- Memórias auto: `~/.claude/projects/.../memory/projeto_saas_laticinio.md`
