import { generateObject } from "ai";
import { z } from "zod";
import { getModel } from "./providers";
import { buildQuestionsPrompt } from "./prompts/questions";
import { formatSessionContext } from "./context";
import type { Provider } from "./config";
import type { SessionContext } from "@/lib/db/schema";

const QuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).min(2).max(6),
      })
    )
    .min(3)
    .max(6),
});

export async function generateClarifyQuestions({
  provider,
  model,
  initialInput,
  context,
}: {
  provider: Provider;
  model: string;
  initialInput: string;
  context?: SessionContext;
}) {
  const { object } = await generateObject({
    model: getModel(provider, model),
    schema: QuestionsSchema,
    prompt: buildQuestionsPrompt(formatSessionContext(initialInput, context)),
  });

  return object.questions;
}
