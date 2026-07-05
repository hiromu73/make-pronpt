import { generateText } from "ai";
import { getModel } from "./providers";
import { FINALIZE_SYSTEM_PROMPT, buildFinalizeUserMessage } from "./prompts/finalize";
import { formatSessionContext } from "./context";
import type { Provider } from "./config";
import type { SessionContext } from "@/lib/db/schema";

export async function generateFinalPromptText({
  provider,
  model,
  initialInput,
  context,
  qaText,
}: {
  provider: Provider;
  model: string;
  initialInput: string;
  context?: SessionContext;
  qaText: string;
}): Promise<string> {
  const { text } = await generateText({
    model: getModel(provider, model),
    system: FINALIZE_SYSTEM_PROMPT,
    prompt: buildFinalizeUserMessage(formatSessionContext(initialInput, context), qaText),
  });

  return text;
}
