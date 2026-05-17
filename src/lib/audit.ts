import "server-only";
import { db } from "@/lib/db";
import type { AuditType, Prisma } from "@prisma/client";

export type LogEventInput = {
  type: AuditType;
  operatorId?: string | null;
  actor?: string | null;
  payload?: Prisma.InputJsonValue;
  ip?: string | null;
};

/** Auditoria nunca quebra o fluxo principal — erros só vão pro console. */
export async function logEvent(event: LogEventInput): Promise<void> {
  try {
    await db.auditEvent.create({
      data: {
        type: event.type,
        operatorId: event.operatorId ?? null,
        actor: event.actor ?? null,
        payload: event.payload,
        ip: event.ip ?? null,
      },
    });
  } catch (err) {
    console.error("[audit]", err);
  }
}
