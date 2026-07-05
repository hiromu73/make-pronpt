"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function GeneratedPromptPanel({ content }: { content: string }) {
  const [value, setValue] = useState(content);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="flex h-full min-h-0 w-full flex-col">
      <CardHeader className="shrink-0">
        <CardTitle>生成されたプロンプト</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-h-0 flex-1 resize-none whitespace-pre-wrap bg-muted font-mono text-sm"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleCopy}
          className="shrink-0 self-start"
        >
          {copied ? "コピーしました" : "コピー"}
        </Button>
      </CardContent>
    </Card>
  );
}
