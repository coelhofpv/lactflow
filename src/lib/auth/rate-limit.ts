/**
 * Rate limit in-memory por (chave, IP).
 * Backoff progressivo com cooldowns crescentes a cada falha.
 *
 * Limitações:
 *   - In-memory: não compartilha entre instâncias. Em produção
 *     multi-instância (Vercel multi-region), usar Redis/Upstash.
 *   - Memória cresce com IPs únicos — temos garbage collection
 *     simples a cada minuto removendo entradas com cooldownEnd < now.
 */
import "server-only";

type Attempt = {
  failures: number;     // contador de falhas consecutivas
  firstAt: number;      // primeira falha da janela
  cooldownEnd: number;  // 0 se sem cooldown
};

const COOLDOWNS_SECONDS = [0, 0, 0, 0, 5, 15, 30, 60, 120, 300, 600];
const WINDOW_MS = 10 * 60 * 1000;
const GC_INTERVAL = 60 * 1000;

const map = new Map<string, Attempt>();
let lastGc = 0;

function gc(now: number) {
  if (now - lastGc < GC_INTERVAL) return;
  lastGc = now;
  map.forEach((v, k) => {
    if (v.cooldownEnd && v.cooldownEnd < now && now - v.firstAt > WINDOW_MS) {
      map.delete(k);
    }
  });
}

function cooldownFor(failures: number): number {
  const idx = Math.min(failures, COOLDOWNS_SECONDS.length - 1);
  return COOLDOWNS_SECONDS[idx]! * 1000;
}

export type RateLimitState = {
  allowed: boolean;
  retryAfterSec?: number;
  failures: number;
};

/** Checa se a chave pode tentar agora. Não altera estado. */
export function checkRateLimit(key: string): RateLimitState {
  const now = Date.now();
  gc(now);

  const entry = map.get(key);
  if (!entry) return { allowed: true, failures: 0 };
  if (entry.cooldownEnd > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.cooldownEnd - now) / 1000),
      failures: entry.failures,
    };
  }
  return { allowed: true, failures: entry.failures };
}

/** Registra falha — incrementa e aplica cooldown. */
export function recordFailure(key: string): RateLimitState {
  const now = Date.now();
  const cur = map.get(key);

  // Se a janela passou, zera
  if (cur && now - cur.firstAt > WINDOW_MS) {
    map.delete(key);
  }

  const entry: Attempt = map.get(key) ?? { failures: 0, firstAt: now, cooldownEnd: 0 };
  entry.failures += 1;
  const cooldownMs = cooldownFor(entry.failures);
  entry.cooldownEnd = cooldownMs > 0 ? now + cooldownMs : 0;
  if (entry.failures === 1) entry.firstAt = now;
  map.set(key, entry);

  return {
    allowed: cooldownMs === 0,
    retryAfterSec: cooldownMs > 0 ? Math.ceil(cooldownMs / 1000) : undefined,
    failures: entry.failures,
  };
}

/** Sucesso: limpa contagem. */
export function resetRateLimit(key: string): void {
  map.delete(key);
}
