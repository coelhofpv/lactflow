import { GoogleGenAI } from "@google/genai";

let cached: GoogleGenAI | null = null;

export function getGenAI(): GoogleGenAI {
  if (cached) return cached;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY ausente no .env (https://aistudio.google.com/apikey)");
  cached = new GoogleGenAI({ apiKey });
  return cached;
}

export const OCR_DEFAULT_MODEL = "gemini-2.0-flash";
