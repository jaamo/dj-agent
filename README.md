# LangGraph CLI Tool

A CLI tool built with LangGraph, TypeScript, and Bun featuring a DJ agent system that orchestrates sub-agents to generate Strudel/TidalCycles code.

## Features

- **DJ Agent System**: An orchestrator agent that coordinates multiple sub-agents
- **Sub-Agents**:
  - **Drummer**: Generates drum patterns
  - **Basist**: Generates bass lines
  - **Arpeggiator**: Generates arpeggiated melodic patterns
  - **FX**: Generates effects chains
- **OpenAI integration**: Uses OpenAI models for intelligent code generation
- **WebSocket server**: Real-time communication between agents and player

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

### WebSocket Server (Recommended)

Start the WebSocket server to enable real-time communication with the player:

```bash
bun run server
```

This will:
- Start a WebSocket server on `ws://localhost:3001/ws`
- Provide an HTTP endpoint at `http://localhost:3001/run` for triggering agent runs
- Broadcast generated Strudel code to all connected clients in real-time

Then open `player/demo.html` in a browser (serve it via HTTP, not file://). The player will:
- Connect to the WebSocket server automatically
- Display connection status
- Receive code updates and update the strudel-editor in real-time
- Allow triggering agent runs via the "Run DJ Agent" button

### DJ Agent System (CLI)

Run the DJ agent system directly from CLI to generate Strudel code:

```bash
# Basic usage
bun run src/index.ts dj

# With user request
bun run src/index.ts dj --request "Make it more energetic with heavy drums"

# Multiple iterations
bun run src/index.ts dj --iterations 3

# All options combined
bun run src/index.ts dj -r "Add more reverb and delay" -n 2
```

### Simple Example

Run the simple graph example:

```bash
bun run src/index.ts example --message "Your message here"
```

## How It Works

1. **DJ Agent** analyzes the current state and decides what changes to make
2. **Sub-Agents** (drummer, basist, arpeggiator, fx) generate Strudel code based on:
   - DJ's instructions
   - Existing code (if any)
3. **Combine Node** merges all code parts into final Strudel code
4. The process can iterate multiple times to refine the output
5. **WebSocket Server** broadcasts code updates to connected players in real-time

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
│   ├── websocket-server.ts   # WebSocket server for real-time communication
│   ├── types.ts               # Type definitions
│   ├── index.ts               # CLI entry point
│   └── graph-example.ts       # Simple example graph
├── player/
│   └── demo.html              # Strudel player with WebSocket client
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

- **Bun** - Runtime and package manager (includes built-in WebSocket support)
- **TypeScript** - Type safety
- **LangGraph** - Graph-based workflow orchestration
- **LangChain** - LLM integration
- **OpenAI** - Language models
- **Commander** - CLI argument parsing
- **WebSocket** - Real-time bidirectional communication

## License

MIT
