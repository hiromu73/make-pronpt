import Link from "next/link";
import { Plus } from "lucide-react";
import { listSessions } from "@/app/actions/sessions";
import { SidebarSessionItem } from "@/components/layout/sidebar-session-item";

export async function Sidebar() {
  const sessions = await listSessions();

  return (
    <nav className="flex flex-col gap-1 p-2">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
      >
        <Plus className="size-4" />
        新規作成
      </Link>

      <div className="mt-3 px-3 text-xs font-medium text-muted-foreground">履歴</div>
      <div className="flex flex-col gap-0.5">
        {sessions.length === 0 ? (
          <p className="px-3 py-2 text-xs text-muted-foreground">まだセッションがありません</p>
        ) : (
          sessions.map((session) => (
            <SidebarSessionItem key={session.id} session={session} />
          ))
        )}
      </div>
    </nav>
  );
}
