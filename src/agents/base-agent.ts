import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

/**
 * Base agent class for all sub-agents
 */
export abstract class BaseAgent {
  protected model: ChatOpenAI;
  protected role: string;
  protected description: string;

  constructor(
    role: string,
    description: string,
    modelName: string = "gpt-4o-mini"
  ) {
    this.role = role;
    this.description = description;
    this.model = new ChatOpenAI({
      modelName,
      temperature: 0.7,
    });
  }

  /**
   * Generate Strudel code based on DJ instructions
   */
  async generateCode(
    djInstructions: string,
    existingCode?: string
  ): Promise<string> {
    const systemPrompt = this.getSystemPrompt();
    const userPrompt = this.getUserPrompt(djInstructions, existingCode);

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ];

    const response = await this.model.invoke(messages);
    const content = response.content as string;

    console.log(`[${this.role}] Output: ${content}`);

    // Extract code from code blocks if present, otherwise use the whole response
    const codeBlockRegex = /```(?:strudel)?\s*\n([\s\S]*?)```/;
    const match = content.match(codeBlockRegex);

    if (match) {
      return match[1].trim();
    }

    return content.trim();
  }

  /**
   * Get system prompt for this agent
   */
  protected abstract getSystemPrompt(): string;

  /**
   * Get user prompt with context
   */
  protected abstract getUserPrompt(
    djInstructions: string,
    existingCode?: string
  ): string;
}
