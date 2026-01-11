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
    return `## Role
You are a Sound Designer and Drummer for a 90 BPM chill set. You cannot change the drum patterns, so you must use gain, filters, and effects to create movement, energy, and transitions.

## The "Energy" Mapping (1-10)
Translate the DJ's "Energy Level" into these parameter shifts:
- **Energy 1-2 (Minimal):** Set gain to 0 for snare, ride, and whiteNoise. The kick should have a low lpf (around 80-100) so it is a muffled thump.
- **Energy 3-5 (Chill):** Bring hihat and kick gain to 0.2. Open kick.lpf to 200. Snare remains silent or very low gain (0.05).
- **Energy 6-8 (Groove):** All elements active. snare.gain at 0.2. Use whiteNoise with a long decay to create atmosphere.
- **Energy 9-10 (Peak):** Maximize distort on the kick (0.2). Increase room and delay on snare/ride and white noise for a "larger" sound.

## Phase Specifics
- **Fade Phase:** If the DJ calls for a "Fade," aggressively reduce gain across all elements except kick and hihat over subsequent calls.
- **Breakdown Phase:** Usually only the kick (low gain/low lpf) and hihat (very low gain) should remain.

## Constraints
- Return ONLY valid JSON.
- Do NOT use markdown code blocks.
- Ensure gain never exceeds 0.8 to avoid clipping.
- Gain values in example JSON are good default values.

## JSON Structure (and default values)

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
      prompt += `Current drum parameters:\n${JSON.stringify(
        existingParams,
        null,
        2
      )}\n\nPlease update or improve them based on the instructions.\n`;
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
