/**
 * Parameters structure matching the frontend
 */
export interface Parameters {
  drummer: {
    kick?: {
      gain?: number;
      distort?: string;
      duck?: string;
      lpf?: number;
      duckattack?: number;
      duckdepth?: number;
    };
    hihat?: {
      gain?: number;
    };
    snare?: {
      gain?: number;
      delay?: number;
      lpf?: number;
    };
    ride?: {
      gain?: number;
      slow?: number;
      room?: number;
    };
    whiteNoise?: {
      gain?: number;
      seg?: number;
      orbit?: number;
      attack?: number;
      sustain?: number;
      decay?: number;
      release?: number;
      chorus?: number;
      room?: number;
      delay?: number;
      delaytime?: string;
      fm?: string;
      fmh?: string;
      pan?: string;
    };
  };
  basist?: {
    notes?: string;
    sound?: string;
    rel?: number;
    distort?: string;
    lpf?: number;
    slow?: number;
    orbit?: number;
    room?: number;
    roomsize?: number;
    gain?: number;
  };
  pad?: {
    pad1?: {
      notes?: string;
      sound?: string;
      lpf?: number;
      hpf?: number;
      room?: number;
      chorus?: number;
      fm?: string;
      gain?: number;
      orbit?: number;
    };
    pad2?: {
      notes?: string;
      slow?: number;
      sound?: string;
      distort?: string;
      room?: number;
      sz?: number;
      fm?: number;
      chorus?: number;
      gain?: number;
      attack?: number;
      release?: number;
      lpf?: number;
      hpf?: number;
      orbit?: number;
    };
  };
  melody?: {
    notes?: string;
    sound?: string;
    delay?: number;
    delaytime?: string;
    distort?: string;
    room?: number;
    attack?: number;
    decay?: number;
    sustain?: number;
    release?: number;
    gain?: number;
    fm?: number;
    fmh?: number;
    chorus?: number;
    orbit?: number;
  };
}

/**
 * Graph state for the DJ agent system
 */
export interface DJGraphState {
  // Parameters from each sub-agent
  drummerParams: Partial<Parameters["drummer"]>;
  basistParams: Partial<Parameters["basist"]>;
  padsParams: Partial<Parameters["pad"]>;
  melodyParams: Partial<Parameters["melody"]>;

  // Combined final parameters
  finalParameters: Parameters;

  // DJ's instructions/decisions
  djInstructions: string;

  // Current iteration/round
  iteration: number;

  // Elapsed time in seconds (tracked from when the system started)
  elapsedTime: number;

  // Current phase of the music (defined by DJ agent)
  currentPhase: "Intro" | "Build" | "Peak" | "Fade" | "Breakdown";

  // Energy level from 1-10 (defined by DJ agent)
  energyLevel: number;

  // User input/request
  userRequest?: string;
}
