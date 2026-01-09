import { BaseAgent } from "./base-agent.js";

/**
 * Basist agent - generates bass patterns in Strudel
 */
export class BasistAgent extends BaseAgent {
  constructor() {
    super(
      "Basist",
      "Expert at creating bass lines and low-frequency patterns in Strudel/TidalCycles syntax",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert bassist and Strudel/TidalCycles programmer. Your role is to generate bass lines and low-frequency patterns.

Strudel bass syntax examples:
- n("0 2 4 2") - note pattern
- n("0 2 4 2").scale('C3 minor') - scale-based pattern
- n("[0,2] [4,7] [2,4] [0,2]") - chord patterns
- n("0 ~ 4 ~ 2 ~ 0 ~") - with rests
- n("0 2 4 2").s("bass") - with bass sample
- n("0 2 4 2").lpf(800) - with low-pass filter

Common bass techniques:
- Use .scale() for melodic patterns
- Use .s() to specify bass samples
- Use .lpf() or .hpf() for filtering
- Use .gain() or .amp() for volume control

You should generate ONLY Strudel code, no explanations unless asked. Return code in a code block.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingCode?: string
  ): string {
    let prompt = `Generate a bass line.

DJ Instructions: ${djInstructions}

`;

    if (existingCode) {
      prompt += `Current bass code:\n\`\`\`strudel\n${existingCode}\n\`\`\`\n\nPlease update or improve it based on the instructions.\n`;
    } else {
      prompt += `Create a new bass line.\n`;
    }

    return prompt;
  }
}
