"use server";

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { sessions, clarifyQuestions, generatedPrompts, type ClarifyQuestion } from "@/lib/db/schema";
import { generateFinalPromptText } from "@/lib/llm/generate";
import { isValidProvider } from "@/lib/llm/config";

function buildQaText(questions: ClarifyQuestion[]): string {
  return questions
    .map((q, index) => {
      const answerParts = [
        ...(q.selectedOptions ?? []),
        ...(q.freeTextAnswer ? [q.freeTextAnswer] : []),
      ];
      const answer = answerParts.length > 0 ? answerParts.join(" / ") : "(未回答)";
      return `Q${index + 1}: ${q.question}\nA${index + 1}: ${answer}`;
    })
    .join("\n\n");
}

export async function generateFinalPrompt(sessionId: string) {
  const [session] = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  if (!session) {
    throw new Error("セッションが見つかりません");
  }
  if (!isValidProvider(session.provider)) {
    throw new Error("不正なプロバイダです");
  }

  const questions = await db
    .select()
    .from(clarifyQuestions)
    .where(eq(clarifyQuestions.sessionId, sessionId))
    .orderBy(asc(clarifyQuestions.sequence));

  const content = await generateFinalPromptText({
    provider: session.provider,
    model: session.model,
    initialInput: session.initialInput,
    context: session.context ?? undefined,
    qaText: buildQaText(questions),
  });

  const [generated] = await db
    .insert(generatedPrompts)
    .values({
      sessionId,
      content,
      provider: session.provider,
      model: session.model,
    })
    .returning();

  await db
    .update(sessions)
    .set({ status: "completed", updatedAt: new Date() })
    .where(eq(sessions.id, sessionId));

  revalidatePath("/", "layout");
  revalidatePath(`/session/${sessionId}`);

  return generated;
}
