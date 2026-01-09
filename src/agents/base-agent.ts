import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { AgentResponse } from "../types.js";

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
  ): Promise<AgentResponse> {
    const systemPrompt = this.getSystemPrompt();
    const userPrompt = this.getUserPrompt(djInstructions, existingCode);

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ];

    const response = await this.model.invoke(messages);
    const content = response.content as string;

    console.log(`[${this.role}] Output: ${content}`);

    // Parse the response to extract code and reasoning
    return this.parseResponse(content);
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

  /**
   * Parse the agent's response to extract code and reasoning
   */
  protected parseResponse(response: string): AgentResponse {
    // Try to extract code between ```strudel or ``` blocks
    const codeBlockRegex = /```(?:strudel)?\s*\n([\s\S]*?)```/;
    const match = response.match(codeBlockRegex);

    let code = "";
    let reasoning = response;

    if (match) {
      code = match[1].trim();
      // Remove the code block from reasoning
      reasoning = response.replace(codeBlockRegex, "").trim();
    } else {
      // If no code block, try to extract just the code part
      // Look for lines that look like Strudel code
      const lines = response.split("\n");
      const codeLines: string[] = [];
      let inCodeSection = false;

      for (const line of lines) {
        // Detect if this looks like Strudel code
        // Check for $: prefix, or common Strudel patterns
        const isStrudelCode =
          line.trim().startsWith("$:") ||
          (line.includes(".") &&
            (line.includes("s(") ||
              line.includes("n(") ||
              line.includes("setcps") ||
              line.includes("scale(") ||
              line.includes("gain(") ||
              line.includes("room(") ||
              line.includes("delay("))) ||
          line.includes("//") ||
          line.trim().startsWith("d1") ||
          line.trim().startsWith("d2") ||
          line.trim().startsWith("d3") ||
          line.trim().startsWith("d4");

        if (isStrudelCode) {
          inCodeSection = true;
          codeLines.push(line);
        } else if (inCodeSection && line.trim() === "") {
          // Empty line might end code section, but keep it
          codeLines.push(line);
        } else if (inCodeSection) {
          // Continue code section if we're already in one
          codeLines.push(line);
        }
      }

      if (codeLines.length > 0) {
        code = codeLines.join("\n").trim();
        reasoning = lines
          .filter(
            (l, i) => !codeLines.includes(l) || i < lines.indexOf(codeLines[0])
          )
          .join("\n")
          .trim();
      }
    }

    // If still no code, use the whole response as code
    if (!code) {
      code = response.trim();
      reasoning = "Generated code based on instructions";
    }

    return {
      code: code || response.trim(),
      reasoning: reasoning || "No additional reasoning provided",
    };
  }
}
