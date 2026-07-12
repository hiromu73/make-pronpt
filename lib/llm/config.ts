export type Provider = "google" | "anthropic" | "openai";

export type ModelOption = {
  id: string;
  label: string;
};

export type ProviderOption = {
  id: Provider;
  label: string;
  envKey: string;
  defaultModel: string;
  models: ModelOption[];
};

export const PROVIDERS: ProviderOption[] = [
  {
    id: "google",
    label: "Google Gemini",
    envKey: "GOOGLE_GENERATIVE_AI_API_KEY",
    defaultModel: "gemini-2.5-flash",
    models: [
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash(無料枠)" },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
    ],
  },
  {
    id: "anthropic",
    label: "Anthropic Claude",
    envKey: "ANTHROPIC_API_KEY",
    defaultModel: "claude-haiku-4-5-20251001",
    models: [
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
      { id: "claude-sonnet-5", label: "Claude Sonnet 5" },
    ],
  },
  {
    id: "openai",
    label: "OpenAI GPT",
    envKey: "OPENAI_API_KEY",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o mini" },
      { id: "gpt-4o", label: "GPT-4o" },
    ],
  },
];

export const DEFAULT_PROVIDER: Provider = "google";

export function getEnabledProviders(): ProviderOption[] {
  return PROVIDERS.filter((provider) => Boolean(process.env[provider.envKey]));
}

export function isValidProvider(value: string): value is Provider {
  return PROVIDERS.some((provider) => provider.id === value);
}
