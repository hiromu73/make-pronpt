import { SessionListItem } from "@/components/history/session-list-item";
import type { Session } from "@/lib/db/schema";

export function SessionList({ sessions }: { sessions: Session[] }) {
  if (sessions.length === 0) {
    return <p className="text-sm text-muted-foreground">まだセッションがありません。</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {sessions.map((session) => (
        <SessionListItem key={session.id} session={session} />
      ))}
    </div>
  );
}
