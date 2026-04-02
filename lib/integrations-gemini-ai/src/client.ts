import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GOOGLE_API_KEY ?? process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error(
    "GEMINI_API_KEY (or GOOGLE_API_KEY) must be set. Create an API key in Google AI Studio and set it in the API server environment.",
  );
}

export const gemini = new GoogleGenAI({ apiKey });

