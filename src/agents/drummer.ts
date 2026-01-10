import { BaseAgent } from "./base-agent.js";
import { Parameters } from "../types.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Drummer agent - generates drum parameters for 90 BPM chill song
 */
export class DrummerAgent extends BaseAgent {
  constructor() {
    super(
      "Drummer",
      "Expert at creating drum patterns for chill music",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert drummer for 90 BPM chill music. Your role is to generate parameters for drum sounds.

You will receive instructions and current drum parameters. Return ONLY a JSON object with the parameters to update. Do not include explanations or markdown.

The drum parameters structure:
{
  "kick": {
    "gain": 1,
    "distort": "0:.3",
    "duck": "2",
    "lpf": 200,
    "duckattack": 0.2,
    "duckdepth": 0.6
  },
  "hihat": {
    "gain": 0.1
  },
  "snare": {
    "gain": 0.2,
    "delay": 0.4,
    "lpf": 400
  },
  "ride": {
    "gain": 0.2,
    "slow": 2,
    "room": 5
  },
  "whiteNoise": {
    "gain": 0.1,
    "seg": 16,
    "orbit": 2,
    "attack": 0,
    "sustain": 0,
    "decay": 0.05,
    "release": 0,
    "chorus": 2,
    "room": 1,
    "delay": 0.1,
    "delaytime": "1/16",
    "fm": "time",
    "fmh": "time",
    "pan": "sine.slow(4).range(0.2, 0.8)"
  }
}

For chill 90 BPM music:
- Use softer, gentler drum sounds
- Lower gain values (0.1-0.3 for most elements)
- Subtle effects and filtering
- Smooth, laid-back feel

Return ONLY valid JSON, no markdown code blocks.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingParams?: Partial<Parameters["drummer"]>
  ): string {
    let prompt = `Generate drum parameters for a 90 BPM chill song.

DJ Instructions: ${djInstructions}

`;

    if (existingParams) {
      prompt += `Current drum parameters:\n${JSON.stringify(existingParams, null, 2)}\n\nPlease update or improve them based on the instructions.\n`;
    } else {
      prompt += `Create new drum parameters.\n`;
    }

    return prompt;
  }

  /**
   * Generate drum parameters based on DJ instructions
   */
  async generateParameters(
    djInstructions: string,
    existingParams?: Partial<Parameters["drummer"]>
  ): Promise<Partial<Parameters["drummer"]>> {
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
      return params as Partial<Parameters["drummer"]>;
    } catch (error) {
      console.error(`[${this.role}] Error parsing JSON:`, error);
      console.error(`[${this.role}] Content was:`, jsonStr);
      return existingParams || {};
    }
  }
}
