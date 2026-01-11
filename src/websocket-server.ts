#!/usr/bin/env bun

import { Server } from "bun";
import { createDJGraph } from "./dj-graph.js";
import { DJGraphState } from "./types.js";

const PORT = 3001;

// Persistent state for elapsed time tracking across runs
let systemStartTime: number | null = null;
let persistentState: DJGraphState | null = null;

// Store connected clients
const clients = new Set<ServerWebSocket<unknown>>();

// Broadcast parameters and state to all connected clients
function broadcastParameters(parameters: any, state?: DJGraphState) {
  const message = JSON.stringify({
    type: "parameters",
    parameters,
    state: state
      ? {
          djInstructions: state.djInstructions,
          iteration: state.iteration,
          elapsedTime: state.elapsedTime,
          currentPhase: state.currentPhase,
          energyLevel: state.energyLevel,
          userRequest: state.userRequest,
        }
      : undefined,
  });
  clients.forEach((client) => {
    if (client.readyState === 1) {
      // 1 = OPEN
      client.send(message);
    }
  });
}

// Run the DJ agent system and broadcast updates
async function runDJAgent(iterations: number = 1, userRequest?: string) {
  console.log("🎵 Starting DJ Agent System...\n");
  if (userRequest) {
    console.log(`User Request: ${userRequest}`);
  }
  console.log(`Iterations: ${iterations}\n`);

  try {
    const graph = createDJGraph();

    // Initialize system start time on first run
    if (systemStartTime === null) {
      systemStartTime = Date.now();
    }

    // Initialize or use persistent state
    if (persistentState === null) {
      persistentState = {
        drummerParams: {},
        basistParams: {},
        padsParams: {},
        melodyParams: {},
        finalParameters: {
          drummer: {},
          basist: {},
          pad: {},
          melody: {},
        },
        djInstructions: "",
        iteration: 0,
        elapsedTime: 0,
        currentPhase: "Intro",
        energyLevel: 1,
        userRequest: userRequest || undefined,
      };
    }

    // Update elapsed time from system start
    const currentElapsedTime =
      systemStartTime !== null ? (Date.now() - systemStartTime) / 1000 : 0;
    persistentState.elapsedTime = currentElapsedTime;

    if (userRequest) {
      persistentState.userRequest = userRequest;
    }

    let state = persistentState;

    for (let i = 0; i < iterations; i++) {
      console.log(`\n--- Iteration ${i + 1} ---\n`);

      // Update elapsed time before each iteration
      if (systemStartTime !== null) {
        state.elapsedTime = (Date.now() - systemStartTime) / 1000;
      }

      state = await graph.invoke(state);

      // Update persistent state
      persistentState = {
        ...persistentState,
        ...state,
      } as DJGraphState;

      // Broadcast the final parameters after each iteration
      if (state.finalParameters) {
        const elapsedTime = state.elapsedTime || 0;
        console.log(
          `Broadcasting parameters update (iteration ${
            i + 1
          }, elapsed: ${elapsedTime.toFixed(2)}s)`
        );
        broadcastParameters(state.finalParameters, state);
      }

      const elapsedTime = state.elapsedTime || 0;
      console.log(`DJ Instructions: ${state.djInstructions}\n`);
      console.log(`Elapsed Time: ${elapsedTime.toFixed(2)}s\n`);
      console.log("Generated Parameters:");
      console.log(`  Drummer:`, JSON.stringify(state.drummerParams, null, 2));
      console.log(`  Basist:`, JSON.stringify(state.basistParams, null, 2));
      console.log(`  Pads:`, JSON.stringify(state.padsParams, null, 2));
      console.log(`  Melody:`, JSON.stringify(state.melodyParams, null, 2));
    }

    console.log("✅ DJ Agent System completed!\n");
    console.log("Final Parameters:\n");
    console.log(JSON.stringify(state.finalParameters, null, 2));

    return state.finalParameters;
  } catch (error) {
    console.error("Error:", error);
    if (error instanceof Error) {
      console.error("Stack:", error.stack);
    }
    throw error;
  }
}

// WebSocket server
const server = Bun.serve({
  port: PORT,
  fetch(req, server) {
    const url = new URL(req.url);

    // Handle WebSocket upgrade
    if (url.pathname === "/ws") {
      const success = server.upgrade(req, {
        data: {
          connectedAt: Date.now(),
        },
      });

      if (success) {
        return undefined;
      }

      return new Response("WebSocket upgrade failed", { status: 500 });
    }

    // Handle HTTP requests for triggering agent runs
    if (url.pathname === "/run" && req.method === "POST") {
      return req
        .json()
        .then(async (body: { iterations?: number; request?: string }) => {
          const iterations = body.iterations || 1;
          const request = body.request;

          // Run agent in background
          runDJAgent(iterations, request).catch((error) => {
            console.error("Agent run error:", error);
            broadcastParameters({ error: error.message });
          });

          return new Response(JSON.stringify({ status: "started" }), {
            headers: { "Content-Type": "application/json" },
          });
        });
    }

    return new Response("Not Found", { status: 404 });
  },
  websocket: {
    open(ws) {
      console.log(`Client connected (${clients.size + 1} total)`);
      clients.add(ws);
    },
    message(ws, message) {
      // Handle incoming messages from clients
      try {
        const data = JSON.parse(message.toString());
        console.log("Received message:", data);

        if (data.type === "run") {
          // Client requested to run the agent
          runDJAgent(data.iterations || 1, data.request).catch((error) => {
            console.error("Agent run error:", error);
            broadcastParameters({ error: error.message });
          });
        }
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    },
    close(ws) {
      console.log("Client disconnected");
      clients.delete(ws);
    },
  },
});

console.log(`🚀 WebSocket server running on ws://localhost:${PORT}/ws`);
console.log(`📡 HTTP endpoint: http://localhost:${PORT}/run`);
console.log("\nWaiting for connections...\n");

// Auto-run loop: execute DJ agent every 10 seconds
async function startAutoRunLoop() {
  console.log("🔄 Starting auto-run loop (every 5 seconds)...\n");

  while (true) {
    try {
      await runDJAgent(1);
      console.log("\n⏳ Waiting 5 seconds before next run...\n");
      await new Promise((resolve) => setTimeout(resolve, 5000));
    } catch (error) {
      console.error("Error in auto-run loop:", error);
      // Wait 5 seconds even on error before retrying
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}

// Start the auto-run loop
startAutoRunLoop();
