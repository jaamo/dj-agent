# Strudel Web Editor Player

A simple static HTML demo that renders the Strudel web editor with proper AudioWorklet initialization.

## Usage

Simply open `demo.html` in your browser. For best results, serve it through a local HTTP server to avoid CORS issues:

```bash
# Using Python
python3 -m http.server 8000

# Using Node.js
npx serve .

# Using Bun
bunx serve .
```

Then visit `http://localhost:8000/demo.html` in your browser.

## Features

- Static HTML - no build step required
- Strudel REPL loaded from CDN
- AudioWorklet initialization handled automatically
- Dark theme styling

## How It Works

The demo:
1. Loads `@strudel/repl` from unpkg CDN
2. Imports `superdough` to access audio initialization functions
3. Automatically initializes audio context and loads AudioWorklets on first user interaction
4. Renders a Strudel editor with example code

## AudioWorklet Initialization

The demo includes code to properly initialize AudioWorklets, which is required for effects like `distort()`, `lpf()`, etc. The initialization happens automatically when you first interact with the page (click anywhere).

## License

MIT
