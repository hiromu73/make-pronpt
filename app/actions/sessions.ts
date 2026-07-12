"use server";

import { asc, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { sessions, clarifyQuestions, generatedPrompts, type SessionContext } from "@/lib/db/schema";
import { generateClarifyQuestions } from "@/lib/llm/questions";
import { isValidProvider } from "@/lib/llm/config";

const CUSTOM_PRESET_LABEL = "その他(自由入力)";

function field(formData: FormData, name: string): string | undefined {
  const value = String(formData.get(name) ?? "").trim();
  return value || undefined;
}

function presetField(formData: FormData, name: string): string | undefined {
  const preset = field(formData, `${name}Preset`);
  const custom = field(formData, `${name}Custom`);
  if (!preset || preset === CUSTOM_PRESET_LABEL) {
    return custom;
  }
  return preset;
}

export async function createSession(formData: FormData) {
  const initialInput = field(formData, "initialInput");
  const provider = field(formData, "provider");
  const model = field(formData, "model");
  const role = field(formData, "role");
  const outputFormat = presetField(formData, "outputFormat");

  if (!initialInput || !provider || !model) {
    throw new Error("入力内容・プロバイダ・モデルは必須です");
  }
  if (!isValidProvider(provider)) {
    throw new Error("不正なプロバイダです");
  }
  if (!role || !outputFormat) {
    throw new Error("ロールと出力形式は必須です");
  }

  const context: SessionContext = {
    when: field(formData, "when"),
    where: field(formData, "where"),
    who: field(formData, "who"),
    what: field(formData, "what"),
    why: field(formData, "why"),
    how: field(formData, "how"),
    role,
    outputFormat,
    referenceInfo: field(formData, "referenceInfo"),
    answerLength: presetField(formData, "answerLength"),
    answerLevel: presetField(formData, "answerLevel"),
  };

  const [session] = await db
    .insert(sessions)
    .values({ initialInput, provider, model, context })
    .returning({ id: sessions.id });

  try {
    const questions = await generateClarifyQuestions({
      provider,
      model,
      initialInput,
      context,
    });

    await db.insert(clarifyQuestions).values(
      questions.map((q, index) => ({
        sessionId: session.id,
        sequence: index,
        question: q.question,
        options: q.options,
      }))
    );
  } catch (error) {
    await db.delete(sessions).where(eq(sessions.id, session.id));
    throw error;
  }

  revalidatePath("/", "layout");
  redirect(`/session/${session.id}`);
}

export async function listSessions() {
  return db.select().from(sessions).orderBy(desc(sessions.updatedAt));
}

export async function deleteSession(sessionId: string) {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
  revalidatePath("/", "layout");
  revalidatePath("/history");
}

export async function getSessionDetail(sessionId: string) {
  const [session] = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  if (!session) {
    return null;
  }

  const questions = await db
    .select()
    .from(clarifyQuestions)
    .where(eq(clarifyQuestions.sessionId, sessionId))
    .orderBy(asc(clarifyQuestions.sequence));

  const sessionGeneratedPrompts = await db
    .select()
    .from(generatedPrompts)
    .where(eq(generatedPrompts.sessionId, sessionId))
    .orderBy(desc(generatedPrompts.createdAt));

  return { session, questions, generatedPrompts: sessionGeneratedPrompts };
}
