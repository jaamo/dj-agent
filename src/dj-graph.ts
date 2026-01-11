import { StateGraph, END, START } from "@langchain/langgraph";
import { DJGraphState, Parameters } from "./types.js";
import { DJAgent } from "./agents/dj.js";
import { DrummerAgent } from "./agents/drummer.js";
import { BasistAgent } from "./agents/basist.js";
import { PadsAgent } from "./agents/pads.js";
import { MelodyAgent } from "./agents/melody.js";

/**
 * DJ node - orchestrates and decides what changes to make
 */
async function djNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  // Use elapsed time from state (updated by websocket server)
  const elapsedTime = state.elapsedTime || 0;

  const dj = new DJAgent();
  console.log(
    `[DJ] Orchestrating... (elapsed time: ${elapsedTime.toFixed(2)}s)`
  );
  const decision = await dj.orchestrate(state);
  console.log(`[DJ] Orchestration complete!`);
  console.log(`[DJ] Decision: ${decision.instructions}`);
  console.log(`[DJ] Agents to update: ${decision.agentsToUpdate.join(", ")}`);
  if (decision.currentPhase) {
    console.log(`[DJ] Current Phase: ${decision.currentPhase}`);
  }
  if (decision.energyLevel !== undefined) {
    console.log(`[DJ] Energy Level: ${decision.energyLevel}/10`);
  }

  const result: Partial<DJGraphState> = {
    djInstructions: decision.instructions,
    elapsedTime,
  };

  if (decision.currentPhase) {
    result.currentPhase = decision.currentPhase;
  }
  if (decision.energyLevel !== undefined) {
    result.energyLevel = decision.energyLevel;
  }

  return result;
}

/**
 * Drummer node - generates/updates drum parameters
 */
async function drummerNode(
  state: DJGraphState
): Promise<Partial<DJGraphState>> {
  // Use elapsed time from state (updated by websocket server)
  const elapsedTime = state.elapsedTime || 0;

  try {
    const drummer = new DrummerAgent();
    console.log(
      `[Drummer] Generating parameters... (elapsed time: ${elapsedTime.toFixed(
        2
      )}s)`
    );
    const params = await drummer.generateParameters(
      state.djInstructions || "",
      state.drummerParams
    );
    console.log(`[Drummer] Parameters generated!`);

    return {
      drummerParams: { ...state.drummerParams, ...params },
      elapsedTime,
    };
  } catch (error) {
    console.error("[Drummer] Error:", error);
    return {
      // Keep existing parameters on error
      elapsedTime,
    };
  }
}

/**
 * Basist node - generates/updates bass parameters
 */
async function basistNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  // Use elapsed time from state (updated by websocket server)
  const elapsedTime = state.elapsedTime || 0;

  try {
    const basist = new BasistAgent();
    console.log(
      `[Basist] Generating parameters... (elapsed time: ${elapsedTime.toFixed(
        2
      )}s)`
    );

    const params = await basist.generateParameters(
      state.djInstructions || "",
      state.basistParams
    );

    console.log(`[Basist] Parameters generated!`);

    return {
      basistParams: { ...state.basistParams, ...params },
      elapsedTime,
    };
  } catch (error) {
    console.error("[Basist] Error:", error);
    return {
      // Keep existing parameters on error
      elapsedTime,
    };
  }
}

/**
 * Pads node - generates/updates pad parameters
 */
async function padsNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  // Use elapsed time from state (updated by websocket server)
  const elapsedTime = state.elapsedTime || 0;

  try {
    const pads = new PadsAgent();
    console.log(
      `[Pads] Generating parameters... (elapsed time: ${elapsedTime.toFixed(
        2
      )}s)`
    );

    const params = await pads.generateParameters(
      state.djInstructions || "",
      state.padsParams
    );

    console.log(`[Pads] Parameters generated!`);

    return {
      padsParams: { ...state.padsParams, ...params },
      elapsedTime,
    };
  } catch (error) {
    console.error("[Pads] Error:", error);
    return {
      // Keep existing parameters on error
      elapsedTime,
    };
  }
}

/**
 * Melody node - generates/updates melody parameters
 */
async function melodyNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  // Use elapsed time from state (updated by websocket server)
  const elapsedTime = state.elapsedTime || 0;

  try {
    const melody = new MelodyAgent();
    console.log(
      `[Melody] Generating parameters... (elapsed time: ${elapsedTime.toFixed(
        2
      )}s)`
    );

    const params = await melody.generateParameters(
      state.djInstructions || "",
      state.melodyParams
    );

    console.log(`[Melody] Parameters generated!`);

    return {
      melodyParams: { ...state.melodyParams, ...params },
      elapsedTime,
    };
  } catch (error) {
    console.error("[Melody] Error:", error);
    return {
      // Keep existing parameters on error
      elapsedTime,
    };
  }
}

/**
 * Combine node - combines all parameters into final parameters object
 */
function combineNode(state: DJGraphState): Partial<DJGraphState> {
  const finalParameters: Parameters = {
    drummer: state.drummerParams || {},
    basist: state.basistParams || {},
    pad: state.padsParams || {},
    melody: state.melodyParams || {},
  };

  return {
    finalParameters,
    iteration: state.iteration + 1,
  };
}

/**
 * Creates the DJ agent graph
 */
export function createDJGraph() {
  const workflow = new StateGraph<DJGraphState>({
    channels: {
      drummerParams: {
        reducer: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
      },
      basistParams: {
        reducer: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
      },
      padsParams: {
        reducer: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
      },
      melodyParams: {
        reducer: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
      },
      finalParameters: {
        reducer: (x, y) => y ?? x,
        default: () => ({
          drummer: {},
          basist: {},
          pad: {},
          melody: {},
        }),
      },
      djInstructions: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      iteration: {
        reducer: (x: number, y: number) => y ?? x,
        default: () => 0,
      },
      elapsedTime: {
        reducer: (x: number, y: number) => y ?? x,
        default: () => 0,
      },
      currentPhase: {
        reducer: (
          x: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown",
          y: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown"
        ) => y ?? x,
        default: () => "Intro" as const,
      },
      energyLevel: {
        reducer: (x: number, y: number) => y ?? x,
        default: () => 1,
      },
      userRequest: {
        reducer: (x: string | undefined, y: string | undefined) => y ?? x,
        default: () => undefined,
      },
    },
  });

  // Add nodes
  workflow.addNode("dj", djNode);
  workflow.addNode("drummer", drummerNode);
  workflow.addNode("basist", basistNode);
  workflow.addNode("pads", padsNode);
  workflow.addNode("melody", melodyNode);
  workflow.addNode("combine", combineNode);

  // Set entry point
  workflow.addEdge(START, "dj");

  // After DJ, route to appropriate agents
  // For simplicity, we'll call all agents in parallel
  workflow.addEdge("dj", "drummer");
  workflow.addEdge("dj", "basist");
  workflow.addEdge("dj", "pads");
  workflow.addEdge("dj", "melody");

  // All agents go to combine (combine will wait for all)
  workflow.addEdge("drummer", "combine");
  workflow.addEdge("basist", "combine");
  workflow.addEdge("pads", "combine");
  workflow.addEdge("melody", "combine");

  // Combine goes to end
  workflow.addEdge("combine", END);

  return workflow.compile();
}
