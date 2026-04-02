export type AiProvider = "anthropic" | "gemini";

export type AiConfig = {
  provider: AiProvider;
  model: string;
  maxOutputTokens: number;
  anthropic: {
    defaultModel: string;
  };
  gemini: {
    defaultModel: string;
    freeTierTextModels: readonly string[];
  };
};

const GEMINI_FREE_TIER_TEXT_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite-preview",
  "gemini-2.5-pro",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
] as const;

function isAiProvider(value: string | undefined): value is AiProvider {
  return value === "anthropic" || value === "gemini";
}

export function getAiConfig(): AiConfig {
  const provider: AiProvider = isAiProvider(process.env.AI_PROVIDER)
    ? process.env.AI_PROVIDER
    : "anthropic";

  const anthropicDefaultModel = "claude-haiku-4-5";
  const geminiDefaultModel = "gemini-2.5-flash";

  const maxOutputTokens = Number.parseInt(
    process.env.AI_MAX_OUTPUT_TOKENS ?? "512",
    10,
  );

  const safeMaxOutputTokens =
    Number.isFinite(maxOutputTokens) && maxOutputTokens > 0
      ? maxOutputTokens
      : 512;

  const envModel = process.env.AI_MODEL?.trim();
  const model =
    envModel && envModel.length > 0
      ? envModel
      : provider === "gemini"
        ? geminiDefaultModel
        : anthropicDefaultModel;

  return {
    provider,
    model,
    maxOutputTokens: safeMaxOutputTokens,
    anthropic: {
      defaultModel: anthropicDefaultModel,
    },
    gemini: {
      defaultModel: geminiDefaultModel,
      freeTierTextModels: GEMINI_FREE_TIER_TEXT_MODELS,
    },
  };
}

