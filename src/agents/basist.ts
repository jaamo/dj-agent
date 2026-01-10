import { BaseAgent } from "./base-agent.js";
import { Parameters } from "../types.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Basist agent - generates bass parameters for 90 BPM chill song
 */
export class BasistAgent extends BaseAgent {
  constructor() {
    super(
      "Basist",
      "Expert at creating bass lines for chill music",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert bassist for 90 BPM chill music. Your role is to generate parameters for bass sounds.

You will receive instructions and current bass parameters. Return ONLY a JSON object with the parameters to update. Do not include explanations or markdown.

The bass parameters structure:
{
  "notes": "c2 - - - eb2 - d2 -",
  "sound": "sine",
  "rel": 5,
  "distort": "1:0.5",
  "lpf": 100,
  "slow": 4,
  "orbit": 2,
  "room": 1,
  "roomsize": 6,
  "gain": 0.2
}

For chill 90 BPM music:
- Use warm, rounded bass tones
- Lower gain (0.15-0.3)
- Soft attack and longer release
- Gentle filtering (lpf: 80-150)
- Subtle reverb
- Slow, laid-back patterns

Return ONLY valid JSON, no markdown code blocks.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingParams?: Partial<Parameters["basist"]>
  ): string {
    let prompt = `Generate bass parameters for a 90 BPM chill song.

DJ Instructions: ${djInstructions}

`;

    if (existingParams) {
      prompt += `Current bass parameters:\n${JSON.stringify(existingParams, null, 2)}\n\nPlease update or improve them based on the instructions.\n`;
    } else {
      prompt += `Create new bass parameters.\n`;
    }

    return prompt;
  }

  /**
   * Generate bass parameters based on DJ instructions
   */
  async generateParameters(
    djInstructions: string,
    existingParams?: Partial<Parameters["basist"]>
  ): Promise<Partial<Parameters["basist"]>> {
    const systemPrompt = this.getSystemPrompt();
    const userPrompt = this.getUserPrompt(djInstructions, existingParams);

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ];

    const response = await this.model.invoke(messages);
    const content = response.content as string;

    console.log(`[${this.role}] Output: ${content}`);

    // Extract JSON from code blocks if present, otherwise use the whole response
    const codeBlockRegex = /```(?:json)?\s*\n([\s\S]*?)```/;
    const match = content.match(codeBlockRegex);

    let jsonStr = match ? match[1].trim() : content.trim();

    try {
      const params = JSON.parse(jsonStr);
      return params as Partial<Parameters["basist"]>;
    } catch (error) {
      console.error(`[${this.role}] Error parsing JSON:`, error);
      console.error(`[${this.role}] Content was:`, jsonStr);
      return existingParams || {};
    }
  }
}
