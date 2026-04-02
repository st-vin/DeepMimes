import { anthropic } from "@workspace/integrations-anthropic-ai";
import { gemini } from "@workspace/integrations-gemini-ai";
import { type AiProvider } from "@workspace/ai-config";

export type AiProviderError = Error & {
  provider: AiProvider;
  model: string;
  status?: number;
  code?: string;
  originalError?: unknown;
};

function toAiProviderError(args: {
  provider: AiProvider;
  model: string;
  err: unknown;
}): AiProviderError {
  const { provider, model, err } = args;

  const baseMessage = err instanceof Error ? err.message : "Unknown AI provider error.";
  const maybeObject = err as
    | {
        status?: number;
        statusCode?: number;
        code?: string;
        error?: { code?: number | string; message?: string };
      }
    | undefined;

  const status = maybeObject?.status ?? maybeObject?.statusCode;
  const code =
    typeof maybeObject?.code === "string"
      ? maybeObject.code
      : typeof maybeObject?.error?.code === "string"
        ? maybeObject.error.code
        : undefined;

  const nestedMessage =
    typeof maybeObject?.error?.message === "string"
      ? maybeObject.error.message
      : undefined;

  const message = nestedMessage ?? baseMessage;

  const wrapped = new Error(message) as AiProviderError;
  wrapped.provider = provider;
  wrapped.model = model;
  wrapped.status = typeof status === "number" ? status : undefined;
  wrapped.code = code;
  wrapped.originalError = err;
  return wrapped;
}

export async function generateText(args: {
  provider: AiProvider;
  model: string;
  system: string;
  user: string;
  maxOutputTokens: number;
}): Promise<string> {
  const { provider, model, system, user, maxOutputTokens } = args;

  try {
    if (provider === "anthropic") {
      const message = await anthropic.messages.create({
        model,
        max_tokens: maxOutputTokens,
        system,
        messages: [{ role: "user", content: user }],
      });

      const block = message.content[0];
      if (!block || block.type !== "text") {
        throw new Error("Anthropic returned a non-text response.");
      }

      return block.text;
    }

    const response = await gemini.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [{ text: `${system}\n\n${user}` }],
        },
      ],
    });

    const text = response.text;
    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    return text;
  } catch (err: unknown) {
    throw toAiProviderError({ provider, model, err });
  }
}

