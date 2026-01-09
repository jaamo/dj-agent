import { BaseAgent } from "./base-agent.js";

/**
 * Arpeggiator agent - generates arpeggiated melodic patterns in Strudel
 */
export class ArpeggiatorAgent extends BaseAgent {
  constructor() {
    super(
      "Arpeggiator",
      "Expert at creating arpeggiated melodic patterns and sequences in Strudel/TidalCycles syntax",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert at creating arpeggiated patterns and melodic sequences in Strudel/TidalCycles. Your role is to generate melodic/arpeggiated patterns.

// Arpeggio
$: n(irand(10).add(12).seg(16))
  .scale("c:minor")
  .rib(20,1)
  .s("saw")
  .delay(0.2)
  .delaytime(1/16)
  .room(0.5)
  .attack(0)
  .decay(0.05)
  .sustain(0.05)
  .release(0.05)
  .gain(0.5)
  .fm(2)
  .fmh(2)
  .chorus(2)
  .orbit(2)
  ._pianoroll()

Modify the arpeggio based on instructions. 

Increasing intensity:

- increase the delay
- increase room
- make sustain

When requested to change the pattern, change the first argument of rib to something else. That picks a new random note pattern. 

IMPORTANT: Return ONLY Strudel code. No explanations, no comments, no markdown code blocks. Just the raw Strudel code.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingCode?: string
  ): string {
    let prompt = `Generate an arpeggiated/melodic pattern.

DJ Instructions: ${djInstructions}

`;

    if (existingCode) {
      prompt += `Current arpeggio code:\n\`\`\`strudel\n${existingCode}\n\`\`\`\n\nPlease update or improve it based on the instructions.\n`;
    } else {
      prompt += `Create a new arpeggiated pattern.\n`;
    }

    return prompt;
  }
}
