import { LLMProvider } from './LLMProvider';

export class OpenAIProvider implements LLMProvider {
  id = "openai";
  name = "OpenAI (GPT-4o)";
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async *chat(
    history: { role: string; content: string }[],
    prompt: string,
    context?: string
  ): AsyncGenerator<string, void, unknown> {
    if (!this.apiKey) throw new Error("OpenAI API Key not set");

    const messages = history.map(h => ({ role: h.role, content: h.content }));
    
    if (context) {
      messages.push({
        role: "system",
        content: `Current File Context:\n${context}`
      });
    }
    
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: messages,
        stream: true
      })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "OpenAI Error");
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter(line => line.trim() !== "");
      
      for (const line of lines) {
        if (line === "data: [DONE]") return;
        if (line.startsWith("data: ")) {
          const json = JSON.parse(line.replace("data: ", ""));
          const content = json.choices[0]?.delta?.content;
          if (content) yield content;
        }
      }
    }
  }

  async complete(code: string, instructions: string): Promise<string> {
     if (!this.apiKey) throw new Error("OpenAI API Key not set");

     // Non-streaming for edit
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
            { role: "system", content: "You are a coding engine. Return only code." },
            { role: "user", content: `Code:\n${code}\n\nInstructions: ${instructions}` }
        ],
      })
    });
    
    const data = await response.json();
    let text = data.choices[0]?.message?.content || "";
    text = text.replace(/^```[\w-]*\n/g, '').replace(/\n```$/g, '');
    return text;
  }
}