export interface LLMProvider {
  id: string;
  name: string;
  
  /**
   * Standard chat completion
   */
  // Fixed: Update return type to AsyncGenerator to match implementation of async generator functions
  chat(
    history: { role: string; content: string }[], 
    prompt: string, 
    context?: string
  ): AsyncGenerator<string, void, unknown>;

  /**
   * Code completion / modification
   */
  complete(
    code: string, 
    instructions: string
  ): Promise<string>;
}