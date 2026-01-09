# LangGraph CLI Tool

A CLI tool built with LangGraph, TypeScript, and Bun featuring a DJ agent system that orchestrates sub-agents to generate Strudel/TidalCycles code.

## Features

- **DJ Agent System**: An orchestrator agent that coordinates multiple sub-agents
- **Sub-Agents**:
  - **Drummer**: Generates drum patterns
  - **Basist**: Generates bass lines
  - **Arpeggiator**: Generates arpeggiated melodic patterns
  - **FX**: Generates effects chains
- **Intensity-based generation**: All agents respond to intensity levels (0-1)
- **OpenAI integration**: Uses OpenAI models for intelligent code generation

## Prerequisites

- [Bun](https://bun.sh/) installed on your system
- OpenAI API key set in `OPENAI_API_KEY` environment variable

## Installation

```bash
# Install dependencies
bun install
```

## Setup

Set your OpenAI API key:

```bash
export OPENAI_API_KEY="your-api-key-here"
```

## Usage

### DJ Agent System

Run the DJ agent system to generate Strudel code:

```bash
# Basic usage with default intensity
bun run src/index.ts dj

# With custom intensity (0-1)
bun run src/index.ts dj --intensity 0.8

# With user request
bun run src/index.ts dj --request "Make it more energetic with heavy drums"

# Multiple iterations
bun run src/index.ts dj --iterations 3

# All options combined
bun run src/index.ts dj -i 0.7 -r "Add more reverb and delay" -n 2
```

### Simple Example

Run the simple graph example:

```bash
bun run src/index.ts example --message "Your message here"
```

## How It Works

1. **DJ Agent** analyzes the current state and decides what changes to make
2. **Sub-Agents** (drummer, basist, arpeggiator, fx) generate Strudel code based on:
   - Current intensity level
   - DJ's instructions
   - Existing code (if any)
3. **Combine Node** merges all code parts into final Strudel code
4. The process can iterate multiple times to refine the output

## Project Structure

```
.
├── src/
│   ├── agents/
│   │   ├── base-agent.ts      # Base class for all agents
│   │   ├── dj.ts              # DJ orchestrator agent
│   │   ├── drummer.ts         # Drummer sub-agent
│   │   ├── basist.ts          # Basist sub-agent
│   │   ├── arpeggiator.ts    # Arpeggiator sub-agent
│   │   └── fx.ts             # FX sub-agent
│   ├── dj-graph.ts            # LangGraph workflow definition
│   ├── types.ts               # Type definitions
│   ├── index.ts               # CLI entry point
│   └── graph-example.ts       # Simple example graph
├── package.json
├── tsconfig.json
└── README.md
```

## Graph Flow

```
START → DJ Agent → [Drummer, Basist, Arpeggiator, FX] (parallel) → Combine → END
```

The DJ agent orchestrates all sub-agents, which run in parallel. Their outputs are then combined into the final Strudel code.

## Technologies

- **Bun** - Runtime and package manager
- **TypeScript** - Type safety
- **LangGraph** - Graph-based workflow orchestration
- **LangChain** - LLM integration
- **OpenAI** - Language models
- **Commander** - CLI argument parsing

## License

MIT
