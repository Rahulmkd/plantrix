import { ChatGroq } from "@langchain/groq";
import { getEnv } from "@/server/config/env";

class GroqProvider {
  private model: ChatGroq | null = null;

  public getModel(): ChatGroq {
    if (!this.model) {
      const { GROQ_API_KEY } = getEnv();
      this.model = new ChatGroq({
        apiKey: GROQ_API_KEY,
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        maxRetries: 2,
      });
    }
    return this.model;
  }
}

const groqProvider = new GroqProvider();
export default groqProvider;
