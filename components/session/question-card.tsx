"use client";

import { useState } from "react";
import { saveAnswer } from "@/app/actions/answers";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ClarifyQuestion } from "@/lib/db/schema";

export function QuestionCard({ question }: { question: ClarifyQuestion }) {
  const [selected, setSelected] = useState<string[]>(question.selectedOptions ?? []);
  const [freeText, setFreeText] = useState(question.freeTextAnswer ?? "");

  function toggleOption(option: string) {
    const next = selected.includes(option)
      ? selected.filter((o) => o !== option)
      : [...selected, option];
    setSelected(next);
    saveAnswer(question.id, { selectedOptions: next, freeText });
  }

  function handleFreeTextBlur() {
    saveAnswer(question.id, { selectedOptions: selected, freeText });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="max-w-[80%] whitespace-pre-wrap rounded-lg bg-muted px-3 py-2 text-sm">
        {question.question}
      </div>

      <div className="flex flex-wrap gap-2">
        {question.options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleOption(option)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                isSelected
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-muted"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>

      <Textarea
        value={freeText}
        onChange={(e) => setFreeText(e.target.value)}
        onBlur={handleFreeTextBlur}
        placeholder="その他(自由入力)"
        rows={1}
        className="max-w-md resize-none text-sm"
      />
    </div>
  );
}
