import { ChatGoogle } from "@langchain/google";
import { getEnv } from "@/server/config/env";

class GeminiProvider {
  private model: ChatGoogle | null = null;

  public getModel(): ChatGoogle {
    if (!this.model) {
      const { GEMINI_API_KEY } = getEnv();
      this.model = new ChatGoogle({
        apiKey: GEMINI_API_KEY,
        model: "gemini-2.5-flash",
        temperature: 0.3,
        maxRetries: 2,
      });
    }
    return this.model;
  }
}

const geminiProvider = new GeminiProvider();
export default geminiProvider;
