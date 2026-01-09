/**
 * Graph state for the DJ agent system
 */
export interface DJGraphState {
  // Strudel code from each sub-agent (flattened to top level)
  drummerCode: string;
  basistCode: string;
  arpeggiatorCode: string;
  fxCode: string;

  // Combined final Strudel code
  finalCode: string;

  // DJ's instructions/decisions
  djInstructions: string;

  // Current iteration/round
  iteration: number;

  // User input/request
  userRequest?: string;
}
