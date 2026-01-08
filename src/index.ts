#!/usr/bin/env bun

import { Command } from "commander";
import { graphExample } from "./graph-example.js";

const program = new Command();

program
  .name("langgraph-cli")
  .description("CLI tool built with LangGraph, TypeScript, and Bun")
  .version("0.1.0");

program
  .command("run")
  .description("Run a simple LangGraph example")
  .option(
    "-m, --message <message>",
    "Input message to process",
    "Hello, World!"
  )
  .action(async (options) => {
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
