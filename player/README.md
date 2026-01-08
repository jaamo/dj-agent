# Strudel Web Editor Player

A simple React web application that renders the Strudel web editor.

## Features

- React + TypeScript frontend
- Strudel REPL integration
- Vite for fast development and building

## Installation

```bash
bun install
```

## Development

Start the development server:

```bash
bun run dev
```

The app will be available at `http://localhost:5173` (or the port Vite assigns).

## Build

Build for production:

```bash
bun run build
```

## Usage

The app renders a Strudel editor component with a default code example:

```tsx
<strudel-editor code='s("bd sd")'></strudel-editor>
```

You can interact with the editor programmatically:

```typescript
const editor = document.querySelector('strudel-editor');
if (editor) {
  (editor as any).evaluate();
}
```

## Project Structure

```
player/
├── src/
│   ├── App.tsx              # Main React component
│   ├── App.css              # Component styles
│   ├── main.tsx             # React entry point
│   ├── index.css            # Global styles
│   └── strudel-editor.d.ts  # TypeScript declarations
├── public/                  # Static assets
├── index.html              # HTML template
└── package.json            # Dependencies
```

## Technologies

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **@strudel/repl** - Strudel web editor
- **@strudel/webaudio** - Strudel Web Audio support (includes AudioWorklets)

## AudioWorklet Configuration

The Vite configuration includes CORS headers required for AudioWorklets to work properly:
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Opener-Policy: same-origin`

If you encounter AudioWorklet errors (e.g., "Unknown AudioWorklet name 'supersaw-oscillator'"), ensure:
1. You're running the dev server (not just opening the HTML file)
2. The browser supports AudioWorklets (Chrome, Edge, or Firefox with flags)
3. The editor has time to initialize and load the worklet processors

The `strudel-editor` custom element should automatically load the necessary AudioWorklet processors when needed.
