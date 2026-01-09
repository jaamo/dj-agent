#!/usr/bin/env bun

import { Command } from "commander";
import { createDJGraph } from "./dj-graph.js";
import { DJGraphState } from "./types.js";

const program = new Command();

program
  .name("langgraph-cli")
  .description("CLI tool for DJ agent system with LangGraph")
  .version("0.1.0");

program
  .command("dj")
  .description("Run the DJ agent system to generate Strudel code")
  .option("-r, --request <text>", "User request/instruction for the DJ", "")
  .option("-n, --iterations <number>", "Number of iterations to run", "1")
  .action(async (options) => {
    const iterations = parseInt(options.iterations);

    if (isNaN(iterations) || iterations < 1) {
      console.error("Error: Iterations must be a positive integer");
      process.exit(1);
    }

    console.log("🎵 Starting DJ Agent System...\n");
    if (options.request) {
      console.log(`User Request: ${options.request}`);
    }
    console.log(`Iterations: ${iterations}\n`);

    try {
      const graph = createDJGraph();

      let state: DJGraphState = {
        codeParts: {
          drummer: "",
          basist: "",
          arpeggiator: "",
          fx: "",
        },
        finalCode: "",
        djInstructions: "",
        iteration: 0,
        userRequest: options.request || undefined,
      };

      for (let i = 0; i < iterations; i++) {
        console.log(`\n--- Iteration ${i + 1} ---\n`);
        state = await graph.invoke(state);

        console.log(`DJ Instructions: ${state.djInstructions}\n`);
        console.log("Generated Code Parts:");
        console.log(`  Drummer: ${state.codeParts.drummer || "(empty)"}`);
        console.log(`  Basist: ${state.codeParts.basist || "(empty)"}`);
        console.log(
          `  Arpeggiator: ${state.codeParts.arpeggiator || "(empty)"}`
        );
        console.log(`  FX: ${state.codeParts.fx || "(empty)"}`);
        console.log(`\nFinal Combined Code:\n${state.finalCode}\n`);
      }

      console.log("✅ DJ Agent System completed!\n");
      console.log("Final Strudel Code:\n");
      console.log(state.finalCode);
    } catch (error) {
      console.error("Error:", error);
      if (error instanceof Error) {
        console.error("Stack:", error.stack);
      }
      process.exit(1);
    }
  });

program
  .command("example")
  .description("Run a simple LangGraph example")
  .option(
    "-m, --message <message>",
    "Input message to process",
    "Hello, World!"
  )
  .action(async (options) => {
    const { graphExample } = await import("./graph-example.js");
    console.log("Running LangGraph example...\n");
    console.log(`Input: ${options.message}\n`);

    try {
      const result = await graphExample(options.message);
      console.log("Result:", result);
    } catch (error) {
      console.error("Error:", error);
      process.exit(1);
    }
  });

program.parse();
