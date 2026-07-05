import { google } from "@ai-sdk/google";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import type { Provider } from "./config";

export function getModel(provider: Provider, modelId: string): LanguageModel {
  switch (provider) {
    case "google":
      return google(modelId);
    case "anthropic":
      return anthropic(modelId);
    case "openai":
      return openai(modelId);
  }
}
