import { listSessions } from "@/app/actions/sessions";
import { SessionList } from "@/components/history/session-list";

export default async function HistoryPage() {
  const sessions = await listSessions();

  return (
    <div className="flex h-full flex-col items-center overflow-y-auto bg-zinc-50 px-4 py-10 dark:bg-black">
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <h1 className="text-lg font-semibold">履歴一覧</h1>
        <SessionList sessions={sessions} />
      </div>
    </div>
  );
}
