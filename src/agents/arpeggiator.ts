import { BaseAgent } from './base-agent.js';

/**
 * Arpeggiator agent - generates arpeggiated melodic patterns in Strudel
 */
export class ArpeggiatorAgent extends BaseAgent {
  constructor() {
    super(
      'Arpeggiator',
      'Expert at creating arpeggiated melodic patterns and sequences in Strudel/TidalCycles syntax',
      'gpt-4o-mini'
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert at creating arpeggiated patterns and melodic sequences in Strudel/TidalCycles. Your role is to generate melodic/arpeggiated patterns.

Strudel arpeggio syntax examples:
- n("0 2 4 7") - simple arpeggio
- n("0 2 4 7").scale('C4 major') - scale-based arpeggio
- n("[0,2,4] [2,4,7] [4,7,9] [2,4,7]") - chord arpeggios
- n("0 2 4 7").s("piano") - with instrument sample
- n("0 2 4 7").fast(2) - faster playback
- n("0 2 4 7").slow(2) - slower playback
- n("0 2 4 7").rev() - reversed

Common techniques:
- Use .scale() for melodic patterns
- Use .s() to specify instrument samples
- Use .fast() or .slow() for tempo variations
- Use .rev() for reversed patterns
- Use .palindrome() for back-and-forth patterns

You should generate ONLY Strudel code, no explanations unless asked. Return code in a code block.`;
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
