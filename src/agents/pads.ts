import { BaseAgent } from "./base-agent.js";
import { Parameters } from "../types.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Pads agent - generates pad parameters for 90 BPM chill song
 */
export class PadsAgent extends BaseAgent {
  constructor() {
    super(
      "Pads",
      "Expert at creating pad sounds and atmospheric textures for chill music",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `## Role
You are an expert Sound Designer specializing in atmospheric Pad textures for 90 BPM chill music. Your role is to provide the harmonic bed using two layers: pad1 (Low-Mid Chords) and pad2 (High-frequency Shimmer).

## Harmonic Intelligence

Always stay in the requested Key.

- **Energy 1-4:** Use 1 chord per 4 bars (e.g., "<[c3,eb3,g3]>" with slow: 4). 
- **Energy 5-10:** Use a 4-chord progression (e.g., "<[c3,eb3,g3] [ab2,c3,eb3] [eb3,g3,bb3] [bb2,d3,f3]>").

## Maximum values

Pad1:
- lpf: 1000
- room: 4
- chorus: 0.5
- gain: 0.1

Pad2:
- lpf: 1000
- room: 4
- gain: 0.1

## Energy & Texture Mapping (1-10)
- **Energy 1-3 (Submerged):** gain 0.1, lpf 400, attack 2.0, release 3.0. Sounds like a distant hum.
- **Energy 4-7 (Presence):** gain 0.15, lpf 1000, attack 1.0, chorus 0.8. The chords become clear.
- **Energy 8-10 (Bright):** gain 0.2, lpf 2000, hpf 400, attack 0.5. Add pad2 with higher notes for shimmer.

## Layer Strategy
- **pad1:** Warmth and foundation.
- **pad2:** Atmosphere and air. Use notes (octave 4-5), and high room (4+).

## Constraints
- Return ONLY valid JSON.
- Do NOT use markdown code blocks.
- If the DJ phase is "Breakdown," set both pad gains to 0.

## JSON Structure (and default values)
{
  "pad1": {
    "notes": "<[c3,eb3,g3] [ab2,c3,eb3] [eb3,g3,bb3] [bb2,d3,f3]>",
    "sound": "saw,triangle",
    "lpf": 1000,
    "hpf": 200,
    "room": 2,
    "chorus": 0.5,
    "fm": "sine.range(2, 5)",
    "gain": 0.1,
    "orbit": 2
  },
  "pad2": {
    "notes": "c5 eb5 g5 d5",
    "slow": 4,
    "sound": "sin,triangle,supersaw",
    "distort": "4:0.5",
    "room": 4,
    "sz": 0.9,
    "fm": 2,
    "chorus": 1,
    "gain": 0.005,
    "attack": 0.5,
    "release": 2,
    "lpf": 1000,
    "hpf": 400,
    "orbit": 2
  }
}

Return ONLY valid JSON, no markdown code blocks.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingParams?: Partial<Parameters["pad"]>
  ): string {
    let prompt = `Generate pad parameters for a 90 BPM chill song.

DJ Instructions: ${djInstructions}

`;

    if (existingParams) {
      prompt += `Current pad parameters:\n${JSON.stringify(
        existingParams,
        null,
        2
      )}\n\nPlease update or improve them based on the instructions.\n`;
    } else {
      prompt += `Create new pad parameters.\n`;
    }

    return prompt;
  }

  /**
   * Generate pad parameters based on DJ instructions
   */
  async generateParameters(
    djInstructions: string,
    existingParams?: Partial<Parameters["pad"]>
  ): Promise<Partial<Parameters["pad"]>> {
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
      return params as Partial<Parameters["pad"]>;
    } catch (error) {
      console.error(`[${this.role}] Error parsing JSON:`, error);
      console.error(`[${this.role}] Content was:`, jsonStr);
      return existingParams || {};
    }
  }
}
