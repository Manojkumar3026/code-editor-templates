import { LLMProvider } from './LLMProvider';
import { GoogleGenAI } from "@google/genai";

export class GeminiProvider implements LLMProvider {
  id = "gemini";
  name = "Google Gemini 2.5";
  private apiKey: string;
  private client: GoogleGenAI | null = null;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    if (this.apiKey) {
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }
  }

  async *chat(
    history: { role: string; content: string }[],
    prompt: string,
    context?: string
  ): AsyncGenerator<string, void, unknown> {
    if (!this.client) throw new Error("Gemini API Key not set");

    let finalPrompt = prompt;
    if (context) {
      finalPrompt = `CONTEXT FROM EDITOR:\n\`\`\`\n${context}\n\`\`\`\n\nUSER QUESTION:\n${prompt}`;
    }

    // Map history to Gemini format if needed, but for 2.5 Flash we can often just use sendMessageStream 
    // on a chat object. We'll simplify by treating history as the context for a new chat or 
    // just sending the prompt if it's single turn. Ideally, we manage a persistent chat session.
    
    // For this implementation, we will act as a fresh turn for simplicity, 
    // or reconstructing history could be done here.
    
    const chat = this.client.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "You are an expert coding assistant embedded in a VS Code-like editor. Be concise, accurate, and provide code blocks when asked.",
      }
    });

    // Note: In a real app, you'd feed 'history' into the chat history property.
    // Here we just stream the response to the current prompt.

    const result = await chat.sendMessageStream({ message: finalPrompt });

    for await (const chunk of result) {
        if (chunk.text) {
            yield chunk.text;
        }
    }
  }

  async complete(code: string, instructions: string): Promise<string> {
    if (!this.client) throw new Error("Gemini API Key not set");

    const prompt = `You are a code refactoring engine. 
    INSTRUCTIONS: ${instructions}
    
    CODE TO PROCESS:
    \`\`\`
    ${code}
    \`\`\`
    
    Return ONLY the updated code. Do not wrap in markdown blocks if possible, or I will strip them.`;

    const response = await this.client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    let text = response.text || "";
    // Clean up markdown code blocks if Gemini adds them
    text = text.replace(/^```[\w-]*\n/g, '').replace(/\n```$/g, '');
    return text;
  }
}