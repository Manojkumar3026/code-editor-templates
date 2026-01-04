import { LLMProvider } from "./LLMProvider";
import { GeminiProvider } from "./GeminiProvider";
import { OpenAIProvider } from "./OpenAIProvider";

export class ProviderManager {
  private providers: Record<string, LLMProvider> = {};
  private activeProviderId: string | null = null;

  constructor(apiKeys: Record<string, string>, activeId: string) {
    this.updateConfig(apiKeys, activeId);
  }

  updateConfig(apiKeys: Record<string, string>, activeId: string) {
    // Re-instantiate providers with new keys
    this.providers['gemini'] = new GeminiProvider(apiKeys['gemini'] || '');
    this.providers['openai'] = new OpenAIProvider(apiKeys['openai'] || '');
    
    this.activeProviderId = activeId;
  }

  getActiveProvider(): LLMProvider {
    if (!this.activeProviderId || !this.providers[this.activeProviderId]) {
      // Fallback to Gemini if configured, or just throw
      return this.providers['gemini'];
    }
    return this.providers[this.activeProviderId];
  }

  getProvider(id: string): LLMProvider | undefined {
    return this.providers[id];
  }
}