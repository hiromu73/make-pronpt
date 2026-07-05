import Link from "next/link";
import { deleteSession } from "@/app/actions/sessions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Session } from "@/lib/db/schema";

export function SessionListItem({ session }: { session: Session }) {
  const deleteThisSession = deleteSession.bind(null, session.id);

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
      <Link href={`/session/${session.id}`} className="flex-1 truncate">
        <p className="truncate text-sm font-medium">{session.initialInput}</p>
        <div className="mt-1 flex items-center gap-1.5">
          <Badge variant="secondary">{session.provider}</Badge>
          <Badge variant={session.status === "completed" ? "default" : "outline"}>
            {session.status === "completed" ? "生成済み" : "対話中"}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {session.updatedAt.toLocaleString("ja-JP")}
          </span>
        </div>
      </Link>
      <form action={deleteThisSession}>
        <Button type="submit" variant="ghost" size="sm">
          削除
        </Button>
      </form>
    </div>
  );
}
