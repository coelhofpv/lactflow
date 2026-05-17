"use server";

import {
  createOperator,
  updateOperator,
  deactivateOperator,
  reactivateOperator,
  resetOperatorPin,
  revokeOperatorSessions,
  type CreateOperatorInput,
  type UpdateOperatorInput,
} from "@/lib/auth/operator";

export async function createOperatorAction(input: CreateOperatorInput) {
  return createOperator(input);
}

export async function updateOperatorAction(input: UpdateOperatorInput) {
  return updateOperator(input);
}

export async function deactivateOperatorAction(id: string) {
  return deactivateOperator(id);
}

export async function reactivateOperatorAction(id: string) {
  return reactivateOperator(id);
}

export async function resetOperatorPinAction(id: string) {
  return resetOperatorPin(id);
}

export async function revokeOperatorSessionsAction(id: string) {
  return revokeOperatorSessions(id);
}
