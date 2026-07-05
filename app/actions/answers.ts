"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { clarifyQuestions } from "@/lib/db/schema";

export async function saveAnswer(
  questionId: string,
  data: { selectedOptions: string[]; freeText: string }
) {
  await db
    .update(clarifyQuestions)
    .set({
      selectedOptions: data.selectedOptions.length > 0 ? data.selectedOptions : null,
      freeTextAnswer: data.freeText.trim() ? data.freeText.trim() : null,
    })
    .where(eq(clarifyQuestions.id, questionId));
}
