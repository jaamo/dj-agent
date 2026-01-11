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
  }> {
    const systemPrompt = `You are a professional DJ and music producer orchestrating a live coding performance playing 90 BPM chill music using Strudel/TidalCycles.

Your role is to:
1. Make sure that the song stays interesting and there's enough variance.
2. Make decision about the current energy level, create buildups, drops, and transitions. 
   To do this you can ask some agents to adjust their parameters (gain, effects, etc.).
3. You can also request agents to change their patterns or notes.
4. Provide high level instructions to sub-agents (drummer, basist, pads, melody) to modify their parameters.

You have access to these sub-agents:
- drummer: Creates gentle, laid-back drum patterns for chill music
- basist: Creates warm, rounded bass lines
- pads: Creates atmospheric pad textures and harmonies
- melody: Creates flowing melodic patterns

Respond with JSON in this format:
{
  "instructions": "Specific instructions for the agents",
  "agentsToUpdate": ["drummer", "basist"]  // which agents need updates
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
  } {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          instructions: parsed.instructions || response,
          agentsToUpdate: parsed.agentsToUpdate || [],
        };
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

    return {
      instructions: response,
      agentsToUpdate:
        agentsToUpdate.length > 0
          ? agentsToUpdate
          : ["drummer", "basist", "pads", "melody"],
    };
  }
}
