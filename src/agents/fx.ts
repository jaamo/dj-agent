import { BaseAgent } from './base-agent.js';

/**
 * FX agent - generates effects and processing chains in Strudel
 */
export class FXAgent extends BaseAgent {
  constructor() {
    super(
      'FX',
      'Expert at creating audio effects and processing chains in Strudel/TidalCycles syntax',
      'gpt-4o-mini'
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert at creating audio effects and processing chains in Strudel/TidalCycles. Your role is to generate effect chains and processing.

Strudel FX syntax examples:
- .lpf(800) - low-pass filter
- .hpf(200) - high-pass filter
- .distort(0.5) - distortion
- .room(0.5) - reverb
- .delay(0.25) - delay
- .gain(0.8) - gain/volume
- .pan(sine) - panning
- .chop(4) - chopping
- .stut(4, 1/4) - stutter effect
- .sometimes(rev) - conditional effects

Common effect chains:
- .lpf(perlin.range(200, 20000).slow(4)) - animated filter
- .room(0.5).delay(0.25) - reverb + delay
- .distort(0.3).lpf(1000) - distortion + filter
- .gain(sine.range(0.5, 1).slow(2)) - animated gain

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
