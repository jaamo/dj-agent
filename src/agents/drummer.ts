import { BaseAgent } from './base-agent.js';

/**
 * Drummer agent - generates drum patterns in Strudel
 */
export class DrummerAgent extends BaseAgent {
  constructor() {
    super(
      'Drummer',
      'Expert at creating drum patterns in Strudel/TidalCycles syntax',
      'gpt-4o-mini'
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert drummer and Strudel/TidalCycles programmer. Your role is to generate drum patterns.

Strudel drum syntax examples:
- s("bd sd hh") - basic kick, snare, hihat
- s("bd*2 sd") - kick twice, then snare
- s("bd ~ sd ~") - kick, rest, snare, rest
- s("bd:2 sd:1") - kick with accent, snare normal
- s("bd sd ~ hh") - kick, snare, rest, hihat

Common drum sounds:
- bd, kick, bassdrum - kick drum
- sd, snare - snare drum
- hh, hihat - hi-hat
- cp, clap - clap
- oh, openhat - open hi-hat
- rim - rim shot

You should generate ONLY Strudel code, no explanations unless asked. Return code in a code block.`;
  }

  protected getUserPrompt(
    djInstructions: string,
    existingCode?: string
  ): string {
    let prompt = `Generate a drum pattern.

DJ Instructions: ${djInstructions}

`;
    
    if (existingCode) {
      prompt += `Current drum code:\n\`\`\`strudel\n${existingCode}\n\`\`\`\n\nPlease update or improve it based on the instructions.\n`;
    } else {
      prompt += `Create a new drum pattern.\n`;
    }

    return prompt;
  }
}
