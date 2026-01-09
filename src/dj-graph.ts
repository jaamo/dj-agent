import { StateGraph, END, START } from "@langchain/langgraph";
import { DJGraphState, StrudelCodeParts } from "./types.js";
import { DJAgent } from "./agents/dj.js";
import { DrummerAgent } from "./agents/drummer.js";
import { BasistAgent } from "./agents/basist.js";
import { ArpeggiatorAgent } from "./agents/arpeggiator.js";
import { FXAgent } from "./agents/fx.js";

/**
 * DJ node - orchestrates and decides what changes to make
 */
async function djNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  const dj = new DJAgent();
  console.log(`[DJ] Orchestrating...`);
  const decision = await dj.orchestrate(state);
  console.log(`[DJ] Orchestration complete!`);
  console.log(`[DJ] Decision: ${decision.instructions}`);
  console.log(`[DJ] Agents to update: ${decision.agentsToUpdate.join(", ")}`);

  return {
    djInstructions: decision.instructions,
  };
}

/**
 * Drummer node - generates/updates drum patterns
 */
async function drummerNode(
  state: DJGraphState
): Promise<Partial<DJGraphState>> {
  try {
    const drummer = new DrummerAgent();
    console.log(`[Drummer] Generating code...`);
    const response = await drummer.generateCode(
      state.djInstructions || "",
      state.codeParts.drummer
    );
    console.log(`[Drummer] Code generated!`);

    return {
      codeParts: {
        ...state.codeParts,
        drummer: response.code || state.codeParts.drummer,
      },
    };
  } catch (error) {
    console.error("[Drummer] Error:", error);
    return {
      codeParts: {
        ...state.codeParts,
        // Keep existing code on error
      },
    };
  }
}

/**
 * Basist node - generates/updates bass lines
 */
async function basistNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  try {
    const basist = new BasistAgent();
    console.log(`[Basist] Generating code...`);

    const response = await basist.generateCode(
      state.djInstructions || "",
      state.codeParts.basist
    );

    console.log(`[Basist] Code generated!`);

    return {
      codeParts: {
        ...state.codeParts,
        basist: response.code || state.codeParts.basist,
      },
    };
  } catch (error) {
    console.error("[Basist] Error:", error);
    return {
      codeParts: {
        ...state.codeParts,
        // Keep existing code on error
      },
    };
  }
}

/**
 * Arpeggiator node - generates/updates arpeggiated patterns
 */
async function arpeggiatorNode(
  state: DJGraphState
): Promise<Partial<DJGraphState>> {
  try {
    const arpeggiator = new ArpeggiatorAgent();
    const response = await arpeggiator.generateCode(
      state.djInstructions || "",
      state.codeParts.arpeggiator
    );

    console.log(
      `[Arpeggiator] Generated code: ${response.code.substring(0, 100)}...`
    );

    return {
      codeParts: {
        ...state.codeParts,
        arpeggiator: response.code || state.codeParts.arpeggiator,
      },
    };
  } catch (error) {
    console.error("[Arpeggiator] Error:", error);
    return {
      codeParts: {
        ...state.codeParts,
        // Keep existing code on error
      },
    };
  }
}

/**
 * FX node - generates/updates effects chains
 */
async function fxNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  try {
    const fx = new FXAgent();
    const response = await fx.generateCode(
      state.djInstructions || "",
      state.codeParts.fx
    );

    console.log(`[FX] Generated code: ${response.code.substring(0, 100)}...`);

    return {
      codeParts: {
        ...state.codeParts,
        fx: response.code || state.codeParts.fx,
      },
    };
  } catch (error) {
    console.error("[FX] Error:", error);
    return {
      codeParts: {
        ...state.codeParts,
        // Keep existing code on error
      },
    };
  }
}

/**
 * Combine node - combines all code parts into final Strudel code
 */
function combineNode(state: DJGraphState): Partial<DJGraphState> {
  const parts: string[] = [];

  // Helper to format code - if it starts with $:, use it as-is, otherwise add dN $ prefix
  const formatCode = (code: string, trackNum: number): string => {
    const trimmed = code.trim();
    if (trimmed.startsWith("$:")) {
      return `d${trackNum} ${trimmed}`;
    } else if (trimmed.startsWith(`d${trackNum}`)) {
      return trimmed;
    } else {
      return `d${trackNum} $ ${trimmed}`;
    }
  };

  // Add each part if it exists
  if (state.codeParts.drummer && state.codeParts.drummer.trim()) {
    parts.push(formatCode(state.codeParts.drummer, 1));
  }
  if (state.codeParts.basist && state.codeParts.basist.trim()) {
    parts.push(formatCode(state.codeParts.basist, 2));
  }
  if (state.codeParts.arpeggiator && state.codeParts.arpeggiator.trim()) {
    parts.push(formatCode(state.codeParts.arpeggiator, 3));
  }
  if (state.codeParts.fx && state.codeParts.fx.trim()) {
    // FX as separate track
    parts.push(formatCode(state.codeParts.fx, 4));
  }

  const finalCode = parts.join("\n") || "// No code generated yet";

  return {
    finalCode,
    iteration: state.iteration + 1,
  };
}

/**
 * Creates the DJ agent graph
 */
export function createDJGraph() {
  const workflow = new StateGraph<DJGraphState>({
    channels: {
      codeParts: {
        reducer: (x: StrudelCodeParts, y: Partial<StrudelCodeParts>) => ({
          ...x,
          ...y,
        }),
        default: () => ({
          drummer: "",
          basist: "",
          arpeggiator: "",
          fx: "",
        }),
      },
      finalCode: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      djInstructions: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      iteration: {
        reducer: (x: number, y: number) => y ?? x,
        default: () => 0,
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
  // workflow.addNode("arpeggiator", arpeggiatorNode);
  // workflow.addNode("fx", fxNode);
  workflow.addNode("combine", combineNode);

  // Set entry point
  workflow.addEdge(START, "dj");

  // After DJ, route to appropriate agents
  // For simplicity, we'll call all agents in parallel
  workflow.addEdge("dj", "drummer");
  workflow.addEdge("dj", "basist");
  // workflow.addEdge("dj", "arpeggiator");
  // workflow.addEdge("dj", "fx");

  // All agents go to combine (combine will wait for all)
  workflow.addEdge("drummer", "combine");
  workflow.addEdge("basist", "combine");
  // workflow.addEdge("arpeggiator", "combine");
  // workflow.addEdge("fx", "combine");

  // Combine goes to end
  workflow.addEdge("combine", END);

  return workflow.compile();
}
