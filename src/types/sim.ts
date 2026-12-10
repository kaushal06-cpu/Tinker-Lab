export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type SimVarTuple = [
  key: string,
  label: string,
  min: number,
  max: number,
  step: number,
  def: number,
  unit: string,
];

export interface SimGoal {
  text: string;
  steps: string[];
  hints: string[];
  ok: (s: Record<string, any>, c: Record<string, any>) => boolean;
  miss: (s: Record<string, any>, c: Record<string, any>) => string;
}

export interface SimQuiz {
  q: string;
  o: string[];
  a: number;
  w: string;
}

export interface SimSound {
  w?: OscillatorType;
  a: number | ((s: Record<string, any>, c: Record<string, any>) => number);
  b: number | ((s: Record<string, any>, c: Record<string, any>) => number);
  l?: number;
  p?: number;
  d: number | ((s: Record<string, any>, c: Record<string, any>) => number);
  n?: number[];
  real?: number | boolean;
  vol?: (s: Record<string, any>, c: Record<string, any>) => number;
}

export interface DrawContext {
  clock: number;
  t0: number | null;
  el: number;
  dur: number;
  runClock: number;
  p: number;
  active: boolean;
  done: boolean;
  rm: boolean;
  ink: string;
  mu: string;
  ac: string;
  am: string;
  gr: string;
  sf: string;
  ok: string;
  no: string;
  ln: string;
}

export interface SimDef {
  id: string;
  topic: string;
  lvl: Difficulty;
  name: string;
  blurb: string;
  btn: string;
  dur?: number | ((s: Record<string, any>, c: Record<string, any>) => number);
  continuous?: boolean;
  idleAnim?: boolean;
  formula?: (s: Record<string, any>, c: Record<string, any>) => string;
  snd: SimSound;
  vars: SimVarTuple[];
  chk?: Record<string, string>;
  txt?: string;
  init?: Record<string, any>;
  lab?: (v: Record<string, any>) => string;
  act?: (v: Record<string, any>) => number | boolean;
  click?: (px: number, py: number, v: Record<string, any>) => number | boolean;
  calc: (s: Record<string, any>) => Record<string, any>;
  main: (c: Record<string, any>) => [string, number, string];
  read: (c: Record<string, any>) => Array<[string, string | number]>;
  idea: (s: Record<string, any>, c: Record<string, any>) => string;
  goal: SimGoal;
  predict: SimQuiz;
  quiz: SimQuiz[];
  draw: (x: CanvasRenderingContext2D, s: Record<string, any>, c: Record<string, any>, k: DrawContext) => void;
}

export interface SnapshotRecord {
  label: string;
  vars: Record<string, string>;
  readouts: Array<[string, string | number]>;
}

export interface MissionDef {
  id: string;
  title: string;
  summary: string;
  simIds: string[];
}
