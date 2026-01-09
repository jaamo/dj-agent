import { StateGraph, END, START } from "@langchain/langgraph";
import { DJGraphState } from "./types.js";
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
    const code = await drummer.generateCode(
      state.djInstructions || "",
      state.drummerCode
    );
    console.log(`[Drummer] Code generated!`);

    return {
      drummerCode: code || state.drummerCode,
    };
  } catch (error) {
    console.error("[Drummer] Error:", error);
    return {
      // Keep existing code on error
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

    const code = await basist.generateCode(
      state.djInstructions || "",
      state.basistCode
    );

    console.log(`[Basist] Code generated!`);

    return {
      basistCode: code || state.basistCode,
    };
  } catch (error) {
    console.error("[Basist] Error:", error);
    return {
      // Keep existing code on error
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
    const code = await arpeggiator.generateCode(
      state.djInstructions || "",
      state.arpeggiatorCode
    );

    console.log(`[Arpeggiator] Generated code: ${code.substring(0, 100)}...`);

    return {
      arpeggiatorCode: code || state.arpeggiatorCode,
    };
  } catch (error) {
    console.error("[Arpeggiator] Error:", error);
    return {
      // Keep existing code on error
    };
  }
}

/**
 * FX node - generates/updates effects chains
 */
async function fxNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  try {
    const fx = new FXAgent();
    const code = await fx.generateCode(
      state.djInstructions || "",
      state.fxCode
    );

    console.log(`[FX] Generated code: ${code.substring(0, 100)}...`);

    return {
      fxCode: code || state.fxCode,
    };
  } catch (error) {
    console.error("[FX] Error:", error);
    return {
      // Keep existing code on error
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
  if (state.drummerCode && state.drummerCode.trim()) {
    parts.push(formatCode(state.drummerCode, 1));
  }
  if (state.basistCode && state.basistCode.trim()) {
    parts.push(formatCode(state.basistCode, 2));
  }
  if (state.arpeggiatorCode && state.arpeggiatorCode.trim()) {
    parts.push(formatCode(state.arpeggiatorCode, 3));
  }
  if (state.fxCode && state.fxCode.trim()) {
    // FX as separate track
    parts.push(formatCode(state.fxCode, 4));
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
      drummerCode: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      basistCode: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      arpeggiatorCode: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
      },
      fxCode: {
        reducer: (x: string, y: string) => y ?? x,
        default: () => "",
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
