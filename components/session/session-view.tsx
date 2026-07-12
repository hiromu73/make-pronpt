"use client";

import { useState } from "react";
import { Questionnaire } from "@/components/session/questionnaire";
import { GenerateButton } from "@/components/session/generate-button";
import { GeneratedPromptPanel } from "@/components/session/generated-prompt-panel";
import { generateFinalPrompt } from "@/app/actions/generate";
import type { ClarifyQuestion } from "@/lib/db/schema";

export function SessionView({
  sessionId,
  questions,
  initialGeneratedPrompt,
}: {
  sessionId: string;
  questions: ClarifyQuestion[];
  initialGeneratedPrompt: string | null;
}) {
  const [generatedPrompt, setGeneratedPrompt] = useState(initialGeneratedPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  async function handleGenerate() {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const result = await generateFinalPrompt(sessionId);
      setGeneratedPrompt(result.content);
    } catch {
      setGenerateError("生成に失敗しました。しばらく待ってからもう一度お試しください。");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4 md:flex-row">
      <div className="flex min-h-0 flex-1 justify-center">
        <div className="flex w-full min-h-0 max-w-2xl flex-col gap-3">
          <Questionnaire questions={questions} />
          <GenerateButton isGenerating={isGenerating} onGenerate={handleGenerate} />
          {generateError && <p className="text-sm text-destructive">{generateError}</p>}
        </div>
      </div>
      {generatedPrompt && (
        <div className="flex min-h-0 flex-1 md:max-w-xl">
          <GeneratedPromptPanel key={generatedPrompt} content={generatedPrompt} />
        </div>
      )}
    </div>
  );
}
