export interface Layer {
  index: number;
  name: string;
  subtitle: string;
}

export interface Scene {
  id: string;
  name: string;
  layer: number;
  frames: number;
  /** Pola relatif terhadap base URL, `{n}` diganti nomor frame (1-based, di-pad). */
  pattern: string;
  pad: number;
  focus: [number, number];
}

export interface Manifest {
  version: number;
  width: number;
  height: number;
  fps: number;
  format: string;
  totalFrames: number;
  totalBytes: number;
  layers: Layer[];
  scenes: Scene[];
}
