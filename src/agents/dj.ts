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
    agentsToUpdate: ("drummer" | "basist" | "arpeggiator" | "fx")[];
  }> {
    const systemPrompt = `You are a professional DJ and music producer orchestrating a live coding performance playing techno using Strudel/TidalCycles.

Your role is to:
1. Make sure that the song stays interesting and there's enough variance.
2. Make decision about the current energy level, create buildups, drops, and transitions. 
   To do this you can ask some agents to be silent or increase or lower their intensity.
3. You can also request agents to change their patterns. Agents know then to start playing some new pattern.
4. Provide high level instructions to sub-agents (drummer, basist, arpeggiator, fx) let them modify their patterns and instruments.

You have access to these sub-agents:
- drummer: Creates four on the floor techno drum pattern
- basist: Creates variying techno bass lines
- arpeggiator: Creates techno melodic/arpeggiated patterns
- fx: Plays growling effect.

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
    return `
Iteration: ${state.iteration}

Current code parts:
- Drummer: ${state.codeParts.drummer || "(empty)"}
- Basist: ${state.codeParts.basist || "(empty)"}
- Arpeggiator: ${state.codeParts.arpeggiator || "(empty)"}
- FX: ${state.codeParts.fx || "(empty)"}

DJ Instructions: ${state.djInstructions || "(none)"}
Final Code: ${state.finalCode || "(not generated yet)"}
`;
  }

  private parseResponse(response: string): {
    instructions: string;
    agentsToUpdate: ("drummer" | "basist" | "arpeggiator" | "fx")[];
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
    const agentsToUpdate: ("drummer" | "basist" | "arpeggiator" | "fx")[] = [];
    if (response.toLowerCase().includes("drum")) agentsToUpdate.push("drummer");
    if (response.toLowerCase().includes("bass")) agentsToUpdate.push("basist");
    if (
      response.toLowerCase().includes("arpeggio") ||
      response.toLowerCase().includes("melod")
    ) {
      agentsToUpdate.push("arpeggiator");
    }
    if (
      response.toLowerCase().includes("fx") ||
      response.toLowerCase().includes("effect")
    ) {
      agentsToUpdate.push("fx");
    }

    return {
      instructions: response,
      agentsToUpdate:
        agentsToUpdate.length > 0
          ? agentsToUpdate
          : ["drummer", "basist", "arpeggiator", "fx"],
    };
  }
}
