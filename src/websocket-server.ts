#!/usr/bin/env bun

import { Server } from "bun";
import { createDJGraph } from "./dj-graph.js";
import { DJGraphState } from "./types.js";

const PORT = 3001;

// Store connected clients
const clients = new Set<ServerWebSocket<unknown>>();

// Broadcast code to all connected clients
function broadcastCode(code: string) {
  const message = JSON.stringify({ type: "code", code });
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

    let state: DJGraphState = {
      drummerCode: "",
      basistCode: "",
      arpeggiatorCode: "",
      fxCode: "",
      finalCode: "",
      djInstructions: "",
      iteration: 0,
      userRequest: userRequest || undefined,
    };

    for (let i = 0; i < iterations; i++) {
      console.log(`\n--- Iteration ${i + 1} ---\n`);
      state = await graph.invoke(state);

      // Broadcast the final code after each iteration
      if (state.finalCode) {
        console.log(`Broadcasting code update (iteration ${i + 1})`);
        broadcastCode(state.finalCode);
      }

      console.log(`DJ Instructions: ${state.djInstructions}\n`);
      console.log("Generated Code Parts:");
      console.log(`  Drummer: ${state.drummerCode || "(empty)"}`);
      console.log(`  Basist: ${state.basistCode || "(empty)"}`);
      console.log(`  Arpeggiator: ${state.arpeggiatorCode || "(empty)"}`);
      console.log(`  FX: ${state.fxCode || "(empty)"}`);
    }

    console.log("✅ DJ Agent System completed!\n");
    console.log("Final Strudel Code:\n");
    console.log(state.finalCode);

    return state.finalCode;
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
      return req.json().then(async (body: { iterations?: number; request?: string }) => {
        const iterations = body.iterations || 1;
        const request = body.request;

        // Run agent in background
        runDJAgent(iterations, request).catch((error) => {
          console.error("Agent run error:", error);
          broadcastCode(`// Error: ${error.message}`);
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
            broadcastCode(`// Error: ${error.message}`);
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
