import type { SessionContext } from "@/lib/db/schema";

export function formatSessionContext(
  initialInput: string,
  context: SessionContext | null | undefined
): string {
  const lines = [`生成したい内容: ${initialInput}`];

  if (context?.who) lines.push(`誰が/誰のために(Who): ${context.who}`);
  if (context?.when) lines.push(`いつ(When): ${context.when}`);
  if (context?.where) lines.push(`どこで(Where): ${context.where}`);
  if (context?.what) lines.push(`具体的に何を(What): ${context.what}`);
  if (context?.why) lines.push(`なぜ・目的(Why): ${context.why}`);
  if (context?.how) lines.push(`どのように(How): ${context.how}`);
  if (context?.role) lines.push(`AIに演じてほしい役割: ${context.role}`);
  if (context?.outputFormat) lines.push(`希望する出力形式: ${context.outputFormat}`);
  if (context?.referenceInfo) lines.push(`参考情報・背景: ${context.referenceInfo}`);
  if (context?.answerLength) lines.push(`回答の長さ: ${context.answerLength}`);
  if (context?.answerLevel) lines.push(`回答のレベル: ${context.answerLevel}`);

  return lines.join("\n");
}
