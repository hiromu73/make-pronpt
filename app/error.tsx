"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-lg font-semibold">エラーが発生しました</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {error.message || "しばらく待ってからもう一度お試しください。"}
      </p>
      <Button type="button" onClick={reset}>
        もう一度試す
      </Button>
    </div>
  );
}
