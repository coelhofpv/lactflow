"use server";

import { revalidatePath } from "next/cache";
import { createOperator as createOperatorBase } from "@/lib/auth/operator";

export async function createOperatorAction(input: {
  name: string;
  pin: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
}) {
  const res = await createOperatorBase(input);
  if (res.ok) {
    revalidatePath("/dashboard/operadores");
    revalidatePath("/login");
  }
  return res;
}
