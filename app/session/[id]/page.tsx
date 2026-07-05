import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionDetail } from "@/app/actions/sessions";
import { SessionView } from "@/components/session/session-view";
import { Badge } from "@/components/ui/badge";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getSessionDetail(id);

  if (!detail) {
    notFound();
  }

  const { session, questions, generatedPrompts } = detail;

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-zinc-50 dark:bg-black">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3">
        <Link href="/history" className="shrink-0 text-sm text-muted-foreground hover:underline">
          ← 履歴一覧
        </Link>
        <h1 className="truncate text-sm font-medium">{session.initialInput}</h1>
        <div className="flex shrink-0 gap-1.5">
          <Badge variant="secondary">{session.provider}</Badge>
          <Badge variant="secondary">{session.model}</Badge>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        <SessionView
          key={session.id}
          sessionId={session.id}
          questions={questions}
          initialGeneratedPrompt={generatedPrompts[0]?.content ?? null}
        />
      </div>
    </div>
  );
}
