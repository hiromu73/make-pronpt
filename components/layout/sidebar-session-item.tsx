import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteSession } from "@/app/actions/sessions";
import type { Session } from "@/lib/db/schema";

export function SidebarSessionItem({ session }: { session: Session }) {
  const deleteThisSession = deleteSession.bind(null, session.id);

  return (
    <div className="group flex items-center gap-1 rounded-lg px-1 hover:bg-muted">
      <Link
        href={`/session/${session.id}`}
        className="min-w-0 flex-1 truncate px-2 py-2 text-sm"
      >
        {session.initialInput}
      </Link>
      <form action={deleteThisSession}>
        <button
          type="submit"
          aria-label="削除"
          className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 hover:bg-muted hover:text-destructive group-hover:opacity-100"
        >
          <Trash2 className="size-3.5" />
        </button>
      </form>
    </div>
  );
}
