import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { getEnv } from "@/server/config/env";

const loadProvider = async (): Promise<BaseChatModel> => {
  const { AI_PROVIDER } = getEnv();

  if (AI_PROVIDER === "groq") {
    const { default: groqProvider } = await import("./groq.provider");
    return groqProvider.getModel();
  }

  const { default: geminiProvider } = await import("./gemini.provider");
  return geminiProvider.getModel();
};

let cachedProvider: Promise<BaseChatModel> | null = null;
let cachedProviderName: string | null = null;

const getProvider = (): Promise<BaseChatModel> => {
  const { AI_PROVIDER } = getEnv();
  if (!cachedProvider || cachedProviderName !== AI_PROVIDER) {
    cachedProviderName = AI_PROVIDER;
    cachedProvider = loadProvider();
  }

  return cachedProvider;
};

const aiProvider = {
  async invoke(prompt: string) {
    const model = await getProvider();
    return model.invoke(prompt);
  },
};

export default aiProvider;
