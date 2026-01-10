import { BaseAgent } from "./base-agent.js";
import { Parameters } from "../types.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Melody agent - generates melody parameters for 90 BPM chill song
 */
export class MelodyAgent extends BaseAgent {
  constructor() {
    super(
      "Melody",
      "Expert at creating melodic patterns for chill music",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert at creating melodies for 90 BPM chill music. Your role is to generate parameters for melodic patterns.

You will receive instructions and current melody parameters. Return ONLY a JSON object with the parameters to update. Do not include explanations or markdown.

The melody parameters structure:
{
  "notes": "<c5 eb5 g5 d5>",
  "sound": "supersaw",
  "delay": 0.4,
  "delaytime": "1/8",
  "distort": "4:0.3",
  "room": 2,
  "attack": 0,
  "decay": 0.05,
  "sustain": 0.05,
  "release": 0.05,
  "gain": 0.1,
  "fm": 2,
  "fmh": 2,
  "chorus": 2,
  "orbit": 2
}

For chill 90 BPM music:
- Use gentle, flowing melodies
- Moderate gain (0.05-0.15)
- Soft attack and release
- Light effects (delay, reverb, chorus)
- Smooth, legato feel

Return ONLY valid JSON, no markdown code blocks.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingParams?: Partial<Parameters["melody"]>
  ): string {
    let prompt = `Generate melody parameters for a 90 BPM chill song.

DJ Instructions: ${djInstructions}

`;

    if (existingParams) {
      prompt += `Current melody parameters:\n${JSON.stringify(existingParams, null, 2)}\n\nPlease update or improve them based on the instructions.\n`;
    } else {
      prompt += `Create new melody parameters.\n`;
    }

    return prompt;
  }

  /**
   * Generate melody parameters based on DJ instructions
   */
  async generateParameters(
    djInstructions: string,
    existingParams?: Partial<Parameters["melody"]>
  ): Promise<Partial<Parameters["melody"]>> {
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
      return params as Partial<Parameters["melody"]>;
    } catch (error) {
      console.error(`[${this.role}] Error parsing JSON:`, error);
      console.error(`[${this.role}] Content was:`, jsonStr);
      return existingParams || {};
    }
  }
}
