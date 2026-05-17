"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type OperatorContextValue = {
  operator: string;
  setOperator: (name: string) => void;
  ready: boolean;
};

const OperatorContext = createContext<OperatorContextValue | null>(null);
const STORAGE_KEY = "lactflow:operator";

export function OperatorProvider({ children }: { children: ReactNode }) {
  const [operator, setOperatorState] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (stored) setOperatorState(stored);
    setReady(true);
  }, []);

  const setOperator = (name: string) => {
    setOperatorState(name);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, name);
  };

  return (
    <OperatorContext.Provider value={{ operator, setOperator, ready }}>
      {children}
    </OperatorContext.Provider>
  );
}

export function useOperator() {
  const ctx = useContext(OperatorContext);
  if (!ctx) throw new Error("useOperator deve ser usado dentro de <OperatorProvider>");
  return ctx;
}
