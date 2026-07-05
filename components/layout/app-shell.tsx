"use client";

import { useState, type ReactNode } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppShell({
  sidebar,
  children,
}: {
  sidebar: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="flex h-dvh min-h-0 w-full overflow-hidden">
        <div className="flex w-12 shrink-0 flex-col items-center gap-2 border-r bg-zinc-50 p-2 dark:bg-zinc-950">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(false)}
            aria-label="サイドバーを表示"
          >
            <PanelLeftOpen className="size-4" />
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh min-h-0 w-full overflow-hidden">
      <aside className="flex w-64 min-h-0 shrink-0 flex-col border-r bg-zinc-50 dark:bg-zinc-950">
        <div className="flex shrink-0 items-center justify-between p-2">
          <span className="px-2 text-sm font-semibold">make-pronpt</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(true)}
            aria-label="サイドバーを隠す"
          >
            <PanelLeftClose className="size-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{sidebar}</div>
      </aside>

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
