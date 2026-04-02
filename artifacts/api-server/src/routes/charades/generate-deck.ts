import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { GenerateDeckBody } from "@workspace/api-zod";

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

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const block = message.content[0];
    if (!block || block.type !== "text") {
      res.status(500).json({
        error: "AI error",
        message: "Couldn't generate cards. Try a different topic.",
      });
      return;
    }

    const cards = parseCards(block.text);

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
    req.log.error({ err }, "Failed to generate deck");

    const message =
      err instanceof Error ? err.message : "Unknown error occurred";

    if (message.includes("rate") || message.includes("limit")) {
      res.status(503).json({
        error: "Rate limited",
        message: "AI service is busy. Please try again in a moment.",
      });
      return;
    }

    res.status(503).json({
      error: "AI unavailable",
      message: "Couldn't reach the AI service. Check your connection.",
    });
  }
});

export default router;
