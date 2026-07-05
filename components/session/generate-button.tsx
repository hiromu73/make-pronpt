"use client";

import { Button } from "@/components/ui/button";

export function GenerateButton({
  isGenerating,
  onGenerate,
}: {
  isGenerating: boolean;
  onGenerate: () => void;
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      onClick={onGenerate}
      disabled={isGenerating}
      className="w-full"
    >
      {isGenerating ? "生成中..." : "これで生成する"}
    </Button>
  );
}
