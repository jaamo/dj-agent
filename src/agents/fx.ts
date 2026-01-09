import { BaseAgent } from "./base-agent.js";

/**
 * FX agent - generates effects and processing chains in Strudel
 */
export class FXAgent extends BaseAgent {
  constructor() {
    super(
      "FX",
      "Expert at creating audio effects and processing chains in Strudel/TidalCycles syntax",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert at controlling growling techno audio effect in Strudel/TidalCycles. Your role is to generate code for the effect.

Template:

$: s("saw")
  .detune(1)
  .rel(5)
  .beat(2, 32)
  .slow(2)
  .orbit(2)
  .fm("2")
  .fmh(2.04)
  .room(1)
  .roomsize(6)
  .gain(0.5)

Modify the gain, room size and detune.

You should generate ONLY Strudel code for effects, no explanations unless asked. Return code in a code block.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingCode?: string
  ): string {
    let prompt = `Generate an effects chain.

DJ Instructions: ${djInstructions}

`;

    if (existingCode) {
      prompt += `Current FX code:\n\`\`\`strudel\n${existingCode}\n\`\`\`\n\nPlease update or improve it based on the instructions.\n`;
    } else {
      prompt += `Create a new effects chain.\n`;
    }

    return prompt;
  }
}
