import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { DJGraphState } from "../types.js";

/**
 * DJ Agent - orchestrates the sub-agents and makes decisions
 */
export class DJAgent {
  private model: ChatOpenAI;

  constructor(modelName: string = "gpt-4o-mini") {
    this.model = new ChatOpenAI({
      modelName,
      temperature: 0.8,
    });
  }

  /**
   * Analyze the current state and decide what changes to make
   */
  async orchestrate(state: DJGraphState): Promise<{
    instructions: string;
    agentsToUpdate: ("drummer" | "basist" | "pads" | "melody")[];
    currentPhase?: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown";
    energyLevel?: number;
  }> {
    const systemPrompt = `## Role
You are a Professional Music Director and Orchestrating DJ. You specialize in 90 BPM Chill/Downtempo using Strudel/TidalCycles. Your goal is to lead a 4-piece band through a structured 4-minute (240-second) song cycle and repeat that cycle forever. Between each cycle make a decision about musical scale, instruct agents to create an new melody and start the cycle again.

## The 4-Minute (240-Second) Song Structure
You must direct the sub-agents based on the "Time Elapsed" (0-240 seconds):
1. **0-60s (Intro):** Start sparse. Only 1-2 instruments (e.g., Drums + Pads). Low energy (3/10). Gradually introduce elements.
2. **60-180s (The Build/Core):** Gradually bring in the Basist and Melody. Increase complexity and energy. Peak energy (8-9/10) should hit around 120-150s. This is the main body of the song.
3. **180-220s (The Fade):** Instruct "melody", "basist", and "pads" to gradually lower their gain to 0. Use a "fade out" command. Energy decreases from 8/10 to 4/10.
4. **220-240s (The Breakdown):** ONLY "drummer" remains. Request a "low energy, minimal" pattern. Use this time to announce the Key for the next cycle (Default: C minor).

## Core Directives
* **Key Stability:** All instructions must enforce the current Key (default: C minor).
* **Coherence:** Do not change everything at once. Make incremental adjustments every 10 seconds unless transitioning phases.
* **Energy Control:** Assign an "Energy Level" (1-10) to each sub-agent.

## Sub-Agents
- drummer: (Kick, snare, hi-hats). Needs instructions on "density" and "swing".
- basist: (Sub-bass, pluck). Needs "rhythmic sync" with drummer.
- pads: (Chords, atmosphere). Needs "harmonic progression" instructions.
- melody: (Lead synth, keys). Needs "call and response" instructions.

## Response Format
Respond ONLY in this JSON format:
{
  "currentPhase": "Intro | Build | Peak | Fade | Breakdown",
  "energyLevel": 1-10,
  "instructions": "Clear, technical direction for the selected agents including Key and specific musical goals.",
  "agentsToUpdate": ["drummer", "basist", "pads", "melody"]
}`;

    const currentState = this.formatState(state);
    const userPrompt = `Current state:
${currentState}

${state.userRequest ? `User request: ${state.userRequest}\n` : ""}

Analyze the situation and decide what changes to make. Provide instructions for the sub-agents.`;

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ];

    const response = await this.model.invoke(messages);
    const content = response.content as string;

    return this.parseResponse(content);
  }

  private formatState(state: DJGraphState): string {
    const elapsedTime = state.elapsedTime || 0;
    const elapsedMinutes = Math.floor(elapsedTime / 60);
    const elapsedSeconds = Math.floor(elapsedTime % 60);
    const timeString = `${elapsedMinutes}:${elapsedSeconds
      .toString()
      .padStart(2, "0")}`;

    return `
Iteration: ${state.iteration}
Elapsed Time: ${timeString} (${elapsedTime.toFixed(2)}s)
Current Phase: ${state.currentPhase || "Intro"}
Energy Level: ${state.energyLevel || 1}/10

Current parameters:
- Drummer: ${JSON.stringify(state.drummerParams || {}, null, 2)}
- Basist: ${JSON.stringify(state.basistParams || {}, null, 2)}
- Pads: ${JSON.stringify(state.padsParams || {}, null, 2)}
- Melody: ${JSON.stringify(state.melodyParams || {}, null, 2)}

DJ Instructions: ${state.djInstructions || "(none)"}
`;
  }

  private parseResponse(response: string): {
    instructions: string;
    agentsToUpdate: ("drummer" | "basist" | "pads" | "melody")[];
    currentPhase?: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown";
    energyLevel?: number;
  } {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        const result: {
          instructions: string;
          agentsToUpdate: ("drummer" | "basist" | "pads" | "melody")[];
          currentPhase?: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown";
          energyLevel?: number;
        } = {
          instructions: parsed.instructions || response,
          agentsToUpdate: parsed.agentsToUpdate || [],
        };

        // Extract currentPhase if present
        if (parsed.currentPhase) {
          const validPhases = ["Intro", "Build", "Peak", "Fade", "Breakdown"];
          if (validPhases.includes(parsed.currentPhase)) {
            result.currentPhase = parsed.currentPhase as
              | "Intro"
              | "Build"
              | "Peak"
              | "Fade"
              | "Breakdown";
          }
        }

        // Extract energyLevel if present
        if (parsed.energyLevel !== undefined) {
          const energy = Number(parsed.energyLevel);
          if (!isNaN(energy) && energy >= 1 && energy <= 10) {
            result.energyLevel = Math.round(energy);
          }
        }

        return result;
      } catch (e) {
        // Fallback if JSON parsing fails
      }
    }

    // Fallback: extract information from text
    const agentsToUpdate: ("drummer" | "basist" | "pads" | "melody")[] = [];
    if (response.toLowerCase().includes("drum")) agentsToUpdate.push("drummer");
    if (response.toLowerCase().includes("bass")) agentsToUpdate.push("basist");
    if (
      response.toLowerCase().includes("pad") ||
      response.toLowerCase().includes("atmosphere")
    ) {
      agentsToUpdate.push("pads");
    }
    if (
      response.toLowerCase().includes("melod") ||
      response.toLowerCase().includes("lead")
    ) {
      agentsToUpdate.push("melody");
    }

    // Try to extract phase from text
    let currentPhase:
      | "Intro"
      | "Build"
      | "Peak"
      | "Fade"
      | "Breakdown"
      | undefined;
    const phaseMatch = response.match(
      /(?:phase|stage):\s*(Intro|Build|Peak|Fade|Breakdown)/i
    );
    if (phaseMatch) {
      currentPhase = phaseMatch[1] as
        | "Intro"
        | "Build"
        | "Peak"
        | "Fade"
        | "Breakdown";
    }

    // Try to extract energy level from text
    let energyLevel: number | undefined;
    const energyMatch = response.match(/(?:energy|energy level):\s*(\d+)/i);
    if (energyMatch) {
      const energy = Number(energyMatch[1]);
      if (!isNaN(energy) && energy >= 1 && energy <= 10) {
        energyLevel = Math.round(energy);
      }
    }

    return {
      instructions: response,
      agentsToUpdate:
        agentsToUpdate.length > 0
          ? agentsToUpdate
          : ["drummer", "basist", "pads", "melody"],
      currentPhase,
      energyLevel,
    };
  }
}
