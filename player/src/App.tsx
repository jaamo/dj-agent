import { useEffect, useRef } from "react";
import "@strudel/repl";
import "@strudel/webaudio";
// @ts-ignore - superdough doesn't have type definitions
import { initAudioOnFirstClick } from "superdough";
import "./App.css";

function App() {
  const editorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Initialize audio context and load worklets on first user interaction
    // This is required for AudioWorklets to work properly
    initAudioOnFirstClick()
      .then(() => {
        console.log("Audio context and worklets initialized");
      })
      .catch((error: unknown) => {
        console.error("Error initializing audio:", error);
      });

    // Wait for the custom element to be defined and mounted
    const editor = document.querySelector("strudel-editor");
    if (editor) {
      editorRef.current = editor as HTMLElement;
    }
  }, []);

  return (
    <div className="app">
      <h1>Strudel Web Editor</h1>
      <strudel-editor code='$: s("compurhythm1000_bd!4").distort("1:.3").duck("2:3:4").duckattack(.2).duckdepth(0.8)'></strudel-editor>
    </div>
  );
}

export default App;
