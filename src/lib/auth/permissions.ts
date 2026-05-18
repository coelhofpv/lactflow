import type { Role } from "./session-core";

/**
 * Matriz de permissões do LactFlow.
 * Helpers puros — sem efeitos colaterais.
 */

export function isAdmin(role: Role): boolean {
  return role === "ADMIN";
}

export function isSupervisor(role: Role): boolean {
  return role === "SUPERVISOR";
}

/** ADMIN ou SUPERVISOR podem ver listas administrativas. */
export function canViewOperators(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR";
}

/** Só ADMIN modifica operadores (criar/editar/desativar/PIN/revogar). */
export function canManageOperators(role: Role): boolean {
  return role === "ADMIN";
}

/** ADMIN ou SUPERVISOR podem ver auditoria. */
export function canViewAudit(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR";
}

/** ADMIN ou SUPERVISOR podem ver relatórios. */
export function canViewReports(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR";
}

/** Quem vê o estoque (ler). */
export function canViewEstoque(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR" || role === "OPERATOR";
}

/** Quem ajusta quantidade de estoque (entrada/saída). */
export function canAdjustEstoque(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR" || role === "OPERATOR";
}

/** Quem cria/edita itens do catálogo de estoque. */
export function canManageEstoque(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR";
}

/** Quem pode embalar (lançar produção). */
export function canPackage(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR" || role === "OPERATOR";
}

/** Quem pode gerenciar linhas e produtores de coleta. */
export function canManageColetaCatalog(role: Role): boolean {
  return role === "ADMIN";
}

/** Quem pode registrar coletas no chão de fábrica. */
export function canRegisterColeta(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR" || role === "OPERATOR";
}

/** Quem pode ver dashboards analíticos de coleta. */
export function canViewColetaDashboard(role: Role): boolean {
  return role === "ADMIN" || role === "SUPERVISOR";
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin",
  SUPERVISOR: "Supervisor",
  OPERATOR: "Operador",
  VIEWER: "Visualizador",
};

export const ROLE_TONE: Record<Role, { bg: string; text: string; icon: string }> = {
  ADMIN: { bg: "bg-emerald-500/10", text: "text-emerald-500", icon: "ShieldCheck" },
  SUPERVISOR: { bg: "bg-violet-500/10", text: "text-violet-500", icon: "ShieldUser" },
  OPERATOR: { bg: "bg-muted", text: "text-muted-foreground", icon: "User" },
  VIEWER: { bg: "bg-sky-500/10", text: "text-sky-500", icon: "Eye" },
};
