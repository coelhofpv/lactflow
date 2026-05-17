"use server";

import { redirect } from "next/navigation";
import { loginWithPin, logout } from "@/lib/auth/operator";

export async function loginAction(operatorId: string, pin: string) {
  const res = await loginWithPin(operatorId, pin);
  return res;
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}
