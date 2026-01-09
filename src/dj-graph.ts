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
  const decision = await dj.orchestrate(state);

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
  const drummer = new DrummerAgent();
  const response = await drummer.generateCode(
    state.djInstructions || "",
    state.codeParts.drummer
  );

  return {
    codeParts: {
      ...state.codeParts,
      drummer: response.code,
    },
  };
}

/**
 * Basist node - generates/updates bass lines
 */
async function basistNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  const basist = new BasistAgent();
  const response = await basist.generateCode(
    state.djInstructions || "",
    state.codeParts.basist
  );

  return {
    codeParts: {
      ...state.codeParts,
      basist: response.code,
    },
  };
}

/**
 * Arpeggiator node - generates/updates arpeggiated patterns
 */
async function arpeggiatorNode(
  state: DJGraphState
): Promise<Partial<DJGraphState>> {
  const arpeggiator = new ArpeggiatorAgent();
  const response = await arpeggiator.generateCode(
    state.djInstructions || "",
    state.codeParts.arpeggiator
  );

  return {
    codeParts: {
      ...state.codeParts,
      arpeggiator: response.code,
    },
  };
}

/**
 * FX node - generates/updates effects chains
 */
async function fxNode(state: DJGraphState): Promise<Partial<DJGraphState>> {
  const fx = new FXAgent();
  const response = await fx.generateCode(
    state.djInstructions || "",
    state.codeParts.fx
  );

  return {
    codeParts: {
      ...state.codeParts,
      fx: response.code,
    },
  };
}

/**
 * Combine node - combines all code parts into final Strudel code
 */
function combineNode(state: DJGraphState): Partial<DJGraphState> {
  const parts: string[] = [];

  // Add each part if it exists
  if (state.codeParts.drummer) {
    parts.push(`d1 $ ${state.codeParts.drummer}`);
  }
  if (state.codeParts.basist) {
    parts.push(`d2 $ ${state.codeParts.basist}`);
  }
  if (state.codeParts.arpeggiator) {
    parts.push(`d3 $ ${state.codeParts.arpeggiator}`);
  }
  if (state.codeParts.fx) {
    // FX is usually applied to other parts, but we can also add it as a separate track
    // For now, we'll add it to the last part or as a separate track
    if (parts.length > 0) {
      // Apply FX to the last part
      const lastPart = parts[parts.length - 1];
      parts[parts.length - 1] = lastPart.replace(
        "$",
        `$ ${state.codeParts.fx}`
      );
    } else {
      parts.push(`d4 $ ${state.codeParts.fx}`);
    }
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
  workflow.addNode("arpeggiator", arpeggiatorNode);
  workflow.addNode("fx", fxNode);
  workflow.addNode("combine", combineNode);

  // Set entry point
  workflow.addEdge(START, "dj");

  // After DJ, route to appropriate agents
  // For simplicity, we'll call all agents in parallel
  workflow.addEdge("dj", "drummer");
  workflow.addEdge("dj", "basist");
  workflow.addEdge("dj", "arpeggiator");
  workflow.addEdge("dj", "fx");

  // All agents go to combine (combine will wait for all)
  workflow.addEdge("drummer", "combine");
  workflow.addEdge("basist", "combine");
  workflow.addEdge("arpeggiator", "combine");
  workflow.addEdge("fx", "combine");

  // Combine goes to end
  workflow.addEdge("combine", END);

  return workflow.compile();
}
