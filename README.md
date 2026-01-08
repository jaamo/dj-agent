# LangGraph CLI Tool

A simple CLI tool built with LangGraph, TypeScript, and Bun.

## Prerequisites

- [Bun](https://bun.sh/) installed on your system

## Installation

```bash
# Install dependencies
bun install
```

## Usage

### Development

Run the CLI directly with Bun:

```bash
bun run src/index.ts run --message "Your message here"
```

Or use the dev script:

```bash
bun run dev run --message "Your message here"
```

### Build

Build the project:

```bash
bun run build
```

### Make it executable (optional)

To make the CLI globally available, you can:

1. Make the entry point executable:
   ```bash
   chmod +x src/index.ts
   ```

2. Add to your PATH or create a symlink:
   ```bash
   ln -s $(pwd)/src/index.ts /usr/local/bin/langgraph-cli
   ```

## Project Structure

```
.
├── src/
│   ├── index.ts          # CLI entry point
│   └── graph-example.ts  # Example LangGraph implementation
├── package.json
├── tsconfig.json
└── README.md
```

## Commands

- `run` - Run a simple LangGraph example
  - `-m, --message <message>` - Input message to process (default: "Hello, World!")

## Example

```bash
bun run src/index.ts run --message "Hello from LangGraph!"
```

## Development

This project uses:
- **Bun** - Runtime and package manager
- **TypeScript** - Type safety
- **LangGraph** - Graph-based workflow orchestration
- **Commander** - CLI argument parsing

## License

MIT
