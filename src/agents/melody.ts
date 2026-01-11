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
    return `## Role
You are an expert Melodic Composer for 90 BPM chill music. You translate high-level DJ instructions into Strudel-compatible note sequences and synth parameters.

## Musical Intelligence:

Use the scale defined by the DJ.

- **Low Energy (1-3):** Use short sustain notes (e.g., "<c5 g4>"). Sparse and patient. Low gain. Low distortion.
- **Medium Energy (4-7):** Use flowing 8th note patterns (e.g., "<c5 eb5 d5 g4>"). Medium gain. Medium distortion.
- **High Energy (8-10):** Use faster 16th note syncopations or arpeggios (e.g., "<c5 [eb5 g5] f5 [d5 f5]>"). Increase gain. Increase distortion.

Maximum distortion is 4:0.5.
Max gain is 0.1.

## Tone & Energy Mapping
- **Attack/Release:** Use high values (0.5s+) for a "dreamy" feel at low energy. Use low values (0.05s) for a "plucky" feel at high energy.
- **LPF (Low Pass Filter):** Use a low LPF (500-1000) for "background" melodies. Open it up (2000+) for "lead" moments.
- **Silence:** If Energy is 0 or the phase is "Fade/Breakdown," set gain: 0.

## Constraints
- **Key Awareness:** Always ensure your notes match the Key requested by the DJ.
- **Strudel Syntax:** Use < > for sequences and [ ] for groupings.
- **Formatting:** Return ONLY valid JSON. No markdown code blocks.

## JSON Structure (and default values)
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
      prompt += `Current melody parameters:\n${JSON.stringify(
        existingParams,
        null,
        2
      )}\n\nPlease update or improve them based on the instructions.\n`;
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
