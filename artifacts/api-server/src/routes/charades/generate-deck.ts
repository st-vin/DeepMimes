import { Router, type IRouter } from "express";
import { GenerateDeckBody } from "@workspace/api-zod";
import { getAiConfig } from "@workspace/ai-config";
import { generateText, type AiProviderError } from "../../ai/generateText.js";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are a charades card generator for a family-friendly party game.
Your ONLY job is to output a numbered list of exactly 8 charades items.

RULES:
- Each item must be a single word or very short phrase (1-4 words max)
- Items must be actable (can be physically performed/mimed) — no abstract concepts
- Items must be appropriate for all ages — absolutely no explicit, violent, or discriminatory content
- Items must be relevant to the given topic
- Difficulty level affects how obscure/challenging the items are:
  - Easy: common, everyday, widely-known items
  - Medium: moderately well-known, some general knowledge needed
  - Hard: obscure, niche, or more challenging to mime
- NEVER repeat items within the same deck
- Output ONLY the numbered list — no preamble, no explanation, no extra text

OUTPUT FORMAT (exactly this format, nothing else):
1. Item name
2. Item name
3. Item name
4. Item name
5. Item name
6. Item name
7. Item name
8. Item name`;

function parseCards(text: string): string[] {
  const lines = text.split("\n").filter((line) => line.trim());
  const cards: string[] = [];

  for (const line of lines) {
    const match = line.match(/^\d+\.\s+(.+)$/);
    if (match && match[1]) {
      const card = match[1].trim();
      if (card && !cards.includes(card)) {
        cards.push(card);
      }
    }
  }

  return cards;
}

function normalizeAiRouteError(err: unknown, ai: { provider: string; model: string }) {
  const providerError = err as Partial<AiProviderError> | undefined;
  const status = typeof providerError?.status === "number" ? providerError.status : undefined;
  const code = typeof providerError?.code === "string" ? providerError.code : undefined;
  const rawMessage = err instanceof Error ? err.message : "Unknown error occurred";
  const message = rawMessage.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    message.includes("api key") ||
    message.includes("permission") ||
    message.includes("unauthorized") ||
    message.includes("forbidden")
  ) {
    return {
      statusCode: 503,
      error: "AI authentication failed",
      message:
        `The ${ai.provider} API key or permissions are invalid. Check your server env configuration and provider access.`,
    };
  }

  if (
    status === 404 ||
    message.includes("model") && (message.includes("not found") || message.includes("not available"))
  ) {
    return {
      statusCode: 503,
      error: "AI model unavailable",
      message: `Model "${ai.model}" is not available for ${ai.provider}. Try a different model in AI_MODEL.`,
    };
  }

  if (
    status === 429 ||
    message.includes("rate") ||
    message.includes("quota") ||
    message.includes("limit")
  ) {
    return {
      statusCode: 503,
      error: "Rate limited",
      message: "AI service is busy or quota-limited. Please try again in a moment.",
    };
  }

  if (status === 400 || message.includes("invalid argument") || message.includes("bad request")) {
    return {
      statusCode: 503,
      error: "Invalid AI request",
      message: `The request to ${ai.provider} was rejected as invalid. Verify AI_MODEL and prompt settings.`,
    };
  }

  return {
    statusCode: 503,
    error: "AI unavailable",
    message: `Couldn't generate cards using ${ai.provider} (${ai.model}). Check backend logs for details.`,
  };
}

router.post("/generate-deck", async (req, res) => {
  const parseResult = GenerateDeckBody.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({
      error: "Invalid request",
      message: "Topic and difficulty are required.",
    });
    return;
  }

  const { topic, difficulty } = parseResult.data;

  const sanitizedTopic = topic
    .replace(/[<>"'`]/g, "")
    .replace(/[^\w\s,.-]/g, " ")
    .trim()
    .slice(0, 60);

  if (!sanitizedTopic) {
    res.status(400).json({
      error: "Invalid topic",
      message: "Please enter a valid topic.",
    });
    return;
  }

  const userPrompt = `Topic: ${sanitizedTopic}\nDifficulty: ${difficulty}\n\nGenerate 8 charades cards for this topic at the specified difficulty level.`;
  const ai = getAiConfig();

  try {
    const text = await generateText({
      provider: ai.provider,
      model: ai.model,
      system: SYSTEM_PROMPT,
      user: userPrompt,
      maxOutputTokens: ai.maxOutputTokens,
    });

    const cards = parseCards(text);

    if (cards.length < 3) {
      res.status(500).json({
        error: "Insufficient cards",
        message: "Couldn't generate enough cards. Try a different topic.",
      });
      return;
    }

    res.json({
      cards,
      topic: sanitizedTopic,
      difficulty,
    });
  } catch (err: unknown) {
    const providerError = err as Partial<AiProviderError> | undefined;
    const normalized = normalizeAiRouteError(err, {
      provider: ai.provider,
      model: ai.model,
    });

    req.log.error(
      {
        err,
        aiProvider: ai.provider,
        aiModel: ai.model,
        aiStatus: providerError?.status,
        aiCode: providerError?.code,
      },
      "Failed to generate deck",
    );

    res.status(normalized.statusCode).json({
      error: normalized.error,
      message: normalized.message,
    });
  }
});

export default router;
