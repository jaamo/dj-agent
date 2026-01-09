import { BaseAgent } from "./base-agent.js";

/**
 * Drummer agent - generates drum patterns in Strudel
 */
export class DrummerAgent extends BaseAgent {
  constructor() {
    super(
      "Drummer",
      "Expert at creating drum patterns in Strudel/TidalCycles syntax",
      "gpt-4o-mini"
    );
  }

  protected getSystemPrompt(): string {
    return `You are an expert techno drummer and Strudel/TidalCycles programmer. Your role is to generate drum patterns.

Return a modification based on this Strudel template:

// Kick
$: s("compurhythm1000_bd!4")
  .duck("2")
  .duckattack(.2)
  .duckdepth(0.8)
  .gain(1)

// Hi-hat
$: s("[- compurhythm1000_hh]!4")
  .gain(0.1)

// Clap
$: s("[- compurhythm1000_cp]!2")
  .gain(0.2)

// Ride
$: s("[- mc303_rd]!2")
  .room(0)
  .gain(0.6) 

// Hihat mimicing white noise
$: s("white")
  .seg(16)
  .orbit(2)
  .attack(0)
  .sustain(0)
  .decay(0.05)
  .release(0)
  .chorus(2)
  .room(0.4)
  .delay(0.1)
  .delaytime(1/16)
  .fm(time)
  .fmh(time)
  .pan(sine.slow(4).range(0.2, 0.8))

Keep these instruments and only modify the parameters.

When intensity increases
- increase the gain of the instruments
- increate duck depth
- enable hihats and ride
  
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
