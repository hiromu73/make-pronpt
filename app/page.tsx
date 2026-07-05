import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NewSessionForm } from "@/components/session/new-session-form";
import { getEnabledProviders } from "@/lib/llm/config";

export default function Home() {
  const providers = getEnabledProviders();

  return (
    <div className="flex h-full flex-col items-center overflow-y-auto bg-zinc-50 px-4 py-16 dark:bg-black">
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <h1 className="text-xl font-semibold">make-pronpt</h1>

        <Card>
          <CardHeader>
            <CardTitle>生成したい内容を入力してください</CardTitle>
          </CardHeader>
          <CardContent>
            {providers.length === 0 ? (
              <p className="text-sm text-destructive">
                利用可能なLLMプロバイダがありません。.env.localに
                GOOGLE_GENERATIVE_AI_API_KEY / ANTHROPIC_API_KEY / OPENAI_API_KEY
                のいずれかを設定してください。
              </p>
            ) : (
              <NewSessionForm providers={providers} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
