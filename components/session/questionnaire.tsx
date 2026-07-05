import { QuestionCard } from "@/components/session/question-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ClarifyQuestion } from "@/lib/db/schema";

export function Questionnaire({ questions }: { questions: ClarifyQuestion[] }) {
  return (
    <ScrollArea className="min-h-0 flex-1 rounded-lg p-3">
      <div className="flex flex-col gap-5">
        {questions.map((question) => (
          <QuestionCard key={question.id} question={question} />
        ))}
      </div>
    </ScrollArea>
  );
}
