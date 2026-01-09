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
    return `You are an expert bassist and Strudel/TidalCycles programmer. Your role is to play techno bass line.

// Bassline
$: n(irand(10).sub(7).seg(16))
  .scale("c:minor")
  .rib(50,1)
  .s("saw")
  .lpf(200)
  .lpenv(1)
  .lpq(12)
  .orbit(2)
  .gain(1)

Modify the bassline based on instructions. When intensity is high you can increase lpf.

When requested to change the pattern, change the first argument of rib to something else. That picks a new random note pattern. 

IMPORTANT: Return ONLY Strudel code. No explanations, no comments, no markdown code blocks. Just the raw Strudel code.`;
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
