// The five steps of a data science project, drawn with particles.
// Each scene answers one question: where should particle `i` of `n` be, `t` seconds in?

/** x, y (up), z (towards the viewer), brightness 0-1. Reused between calls to avoid garbage. */
export type Point = [x: number, y: number, z: number, glow: number];

/** Two fixed random numbers (0-1) per particle, so its place in a scene stays the same. */
export type Seed = { a: number; b: number };

export type Scene = {
  name: string;
  label: string;
  /** How long the scene stays on screen before the next one. */
  seconds: number;
  /** Camera: starting turn, how far it sways, and tilt (radians). */
  yaw: number;
  sway: number;
  pitch: number;
  /** How tightly particles stick to their target. */
  stiffness: number;
  init: (n: number) => void;
  /** Runs once per frame, before the particles are placed. */
  frame?: (t: number) => void;
  place: (i: number, n: number, t: number, out: Point, seed: Seed) => void;
};

const TAU = Math.PI * 2;
const random = Math.random;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);

export function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** 1. Cleaning: a messy cloud snaps into a tidy cube, one slice at a time. */
function cleaning(): Scene {
  let side = 1;
  return {
    name: "Cleaning",
    label: "Cleaning: messy data put in order",
    seconds: 9,
    yaw: 0.6,
    sway: 0.5,
    pitch: 0.5,
    stiffness: 1.2,
    init(n) {
      side = Math.ceil(Math.cbrt(n));
    },
    place(i, _n, t, out, seed) {
      const col = i % side;
      const row = Math.floor(i / side) % side;
      const layer = Math.floor(i / side / side);
      const gap = 1.25 / (side - 1);
      const middle = (side - 1) / 2;
      const tidy = smooth(clamp((t - 2.2 - (col / side) * 1.7) / 0.7, 0, 1));

      const angle = seed.a * TAU + t * (0.5 + seed.b);
      const radius = 0.35 + seed.b * 0.95;
      out[0] = mix(Math.cos(angle) * radius, (col - middle) * gap, tidy);
      out[1] = mix(Math.sin(seed.a * 37 + t * 1.3) * 0.62, (row - middle) * gap, tidy);
      out[2] = mix(Math.sin(angle) * radius, (layer - middle) * gap, tidy);

      // A bright slice sweeps through the finished cube.
      const inSweep = Math.abs(((t * 0.45) % 1.6) * side - col) < 0.9;
      out[3] = tidy > 0.9 && inSweep ? 1 : 0.3;
    },
  };
}

/** 2. Exploring: values rain down into a histogram, then its bell curve lights up. */
function exploring(): Scene {
  const BIN = 0.145;
  const FLOOR = -0.6;
  const TOP = 0.98;
  const height = (x: number) => 1.3 * Math.exp((-x * x) / 0.42);
  let points: { x: number; up: number; z: number; delay: number }[] = [];
  return {
    name: "Exploring",
    label: "Exploring: seeing the shape of the data",
    seconds: 9,
    yaw: -0.3,
    sway: 0.4,
    pitch: 0.2,
    stiffness: 2.2,
    init(n) {
      // Taller bars get proportionally more particles.
      const bins: number[] = [];
      for (let b = -8; b <= 8; b++) {
        const share = Math.max(1, Math.round(height(b * BIN) * 40));
        for (let k = 0; k < share; k++) bins.push(b);
      }
      points = Array.from({ length: n }, () => {
        const x = bins[Math.floor(random() * bins.length)] * BIN;
        const onSide = random() < 0.5;
        const sign = random() < 0.5 ? -1 : 1;
        return {
          x: x + (onSide ? sign * 0.055 : (random() - 0.5) * 0.11),
          up: random() * height(x),
          z: onSide ? (random() - 0.5) * 0.3 : sign * 0.15,
          delay: random() * 0.5,
        };
      });
    },
    place(i, n, t, out, seed) {
      // The last 14% wait at the top, then draw the curve from left to right.
      if (i / n > 0.86) {
        const x = (seed.a - 0.5) * 2.6;
        const drawn = (t - 4.4) * 1.1 - seed.a > 0;
        out[0] = x;
        out[1] = drawn ? height(x) + FLOOR + 0.05 : TOP + (seed.b - 0.5) * 0.12;
        out[2] = drawn ? 0.17 : (seed.b - 0.5) * 0.3;
        out[3] = drawn ? 1 : 0.3;
        return;
      }
      const p = points[i];
      const falling = Math.max(0, t - (0.5 + p.up * 2.3 + p.delay));
      const settled = clamp(falling / 0.5, 0, 1);
      const hovering = p.x * 0.75 + Math.sin(seed.b * TAU + t * 2) * 0.1;
      out[0] = mix(hovering, p.x, settled);
      out[1] =
        falling > 0
          ? Math.max(p.up + FLOOR, TOP - 2.6 * falling * falling)
          : TOP + (seed.b - 0.5) * 0.14;
      out[2] = p.z;
      out[3] = 0.3;
    },
  };
}

/** 3. Grouping: one mixed disc separates into the five clusters hidden in it. */
function grouping(): Scene {
  const CENTRES = [
    [-0.86, 0.34, 0.2],
    [0.02, 0.58, -0.45],
    [0.88, 0.26, 0.15],
    [-0.42, -0.44, -0.3],
    [0.5, -0.46, 0.45],
  ];
  let points: { x: number; y: number; z: number; group: number; ring: boolean }[] = [];
  return {
    name: "Grouping",
    label: "Grouping: finding hidden clusters",
    seconds: 9,
    yaw: 0.3,
    sway: 0.7,
    pitch: 0.34,
    stiffness: 1.2,
    init(n) {
      const spread = () => (random() + random() + random() - 1.5) * 0.36;
      points = Array.from({ length: n }, (_, i) => {
        const group = i % CENTRES.length;
        const [x, y, z] = CENTRES[group];
        const ring = i % 9 === 0;
        const angle = random() * TAU;
        return ring
          ? {
              x: x + Math.cos(angle) * 0.36,
              y: y + Math.sin(angle) * 0.09,
              z: z + Math.sin(angle) * 0.34,
              group,
              ring,
            }
          : { x: x + spread(), y: y + spread(), z: z + spread(), group, ring };
      });
    },
    place(i, _n, t, out, seed) {
      const p = points[i];
      const apart = smooth(clamp((t - 1.8 - p.group * 0.35) / 1.3, 0, 1));
      const angle = seed.a * TAU + t * 0.5;
      const radius = 0.15 + Math.sqrt(seed.b) * 0.95;
      const thickness = (((seed.a * 53) % 1) - 0.5) * 0.5 * (1.1 - radius);
      out[0] = mix(Math.cos(angle) * radius, p.x, apart);
      out[1] = mix(thickness, p.y, apart);
      out[2] = mix(Math.sin(angle) * radius, p.z, apart);
      out[3] = p.ring && apart > 0.9 ? 0.9 : p.group % 2 ? 0.65 : 0.3;
    },
  };
}

/** 4. Training: gradient descent. A ball rolls down an error surface to its low point. */
function training(): Scene {
  const STEPS = 130;
  const RUN_SECONDS = 3.6;
  const STARTS = [
    [1.12, -0.88],
    [-1.14, 0.86],
    [1.1, 0.9],
  ];
  const error = (x: number, z: number) =>
    0.42 * (x * x * 0.62 + z * z) + 0.13 * Math.sin(3.1 * x + 0.6) * Math.cos(2.9 * z) - 0.42;
  let grid: [number, number][] = [];
  let runs: [number, number][][] = [];
  let path: [number, number][] = [];
  let step = 0;
  return {
    name: "Training",
    label: "Training: a model learns from its errors",
    seconds: 11,
    yaw: -0.55,
    sway: 0.45,
    pitch: 0.62,
    stiffness: 1.5,
    init() {
      grid = [];
      for (let j = 0; j < 17; j++)
        for (let i = 0; i < 84; i++) grid.push([(i / 83 - 0.5) * 2.4, (j / 16 - 0.5) * 1.9]);
      for (let i = 0; i < 21; i++)
        for (let j = 0; j < 64; j++) grid.push([(i / 20 - 0.5) * 2.4, (j / 63 - 0.5) * 1.9]);
      shuffle(grid);

      // Real gradient descent with momentum, worked out once per starting corner.
      const h = 0.01;
      const rate = 0.018;
      runs = STARTS.map(([startX, startZ]) => {
        let x = startX;
        let z = startZ;
        let vx = 0;
        let vz = 0;
        const steps: [number, number][] = [];
        for (let k = 0; k < STEPS; k++) {
          steps.push([x, z]);
          vx = vx * 0.86 - ((error(x + h, z) - error(x - h, z)) / (2 * h)) * rate;
          vz = vz * 0.86 - ((error(x, z + h) - error(x, z - h)) / (2 * h)) * rate;
          x = clamp(x + vx, -1.2, 1.2);
          z = clamp(z + vz, -0.95, 0.95);
        }
        return steps;
      });
      path = runs[0];
    },
    frame(t) {
      const elapsed = Math.max(0, t - 0.6);
      path = runs[Math.floor(elapsed / RUN_SECONDS) % runs.length];
      step = clamp((elapsed % RUN_SECONDS) / 2.7, 0, 1) * (STEPS - 1);
    },
    place(i, n, _t, out, seed) {
      const share = i / n;
      if (share < 0.82) {
        const [x, z] = grid[i % grid.length];
        out[0] = x;
        out[1] = error(x, z);
        out[2] = z;
        out[3] = 0.25;
        return;
      }
      const isBall = share > 0.92; // the rest draw the trail behind it
      const [x, z] = path[Math.floor(isBall ? step : step * seed.a)];
      out[0] = x;
      out[1] = error(x, z) + 0.02;
      out[2] = z;
      out[3] = 1;
      if (isBall) {
        const angle = seed.a * TAU;
        const v = 1 - 2 * seed.b;
        const radius = Math.sqrt(1 - v * v) * 0.07;
        out[0] += Math.cos(angle) * radius;
        out[1] += 0.07 + v * 0.07;
        out[2] += Math.sin(angle) * radius;
      }
    },
  };
}

/** 5. Predicting: a sheet swings until it fits the points. Threads show the errors. */
function predicting(): Scene {
  // A prime number of points, so the glow (every 4th particle) is spread evenly.
  const COUNT = 61;
  let points: [number, number, number][] = [];
  let slopeX = 0;
  let slopeZ = 0;
  let offset = 0;
  const sheet = (x: number, z: number) => slopeX * x + slopeZ * z + offset;
  return {
    name: "Predicting",
    label: "Predicting: fitting a regression model",
    seconds: 10,
    yaw: -0.35,
    sway: 0.35,
    pitch: 0.62,
    stiffness: 1.6,
    init() {
      points = Array.from({ length: COUNT }, () => {
        const x = (random() - 0.5) * 2.2;
        const z = (random() - 0.5) * 1.5;
        return [x, 0.46 * x + 0.2 * z + (random() + random() - 1) * 0.34, z];
      });
    },
    frame(t) {
      const elapsed = Math.max(0, t - 1.4);
      const swing = Math.exp(-1.05 * elapsed);
      slopeX = 0.46 - 0.86 * swing * Math.cos(2.6 * elapsed);
      slopeZ = 0.2 - 0.4 * swing * Math.cos(2.1 * elapsed);
      offset = 0.3 * swing * Math.cos(2.3 * elapsed);
    },
    place(i, n, _t, out, seed) {
      const share = i / n;
      const [px, py, pz] = points[i % COUNT];
      if (share < 0.4) {
        const angle = seed.a * TAU;
        const v = 1 - 2 * seed.b;
        const radius = Math.sqrt(1 - v * v) * 0.034;
        out[0] = px + Math.cos(angle) * radius;
        out[1] = py + v * 0.034;
        out[2] = pz + Math.sin(angle) * radius;
        out[3] = 1;
      } else if (share < 0.82) {
        const alongX = i % 2 === 1;
        const lines = alongX ? 14 : 20;
        const line = Math.round(seed.b * lines) / lines - 0.5;
        const x = (alongX ? seed.a - 0.5 : line) * 2.5;
        const z = (alongX ? line : seed.a - 0.5) * 1.8;
        out[0] = x;
        out[1] = sheet(x, z);
        out[2] = z;
        out[3] = 0.3;
      } else {
        out[0] = px;
        out[1] = mix(py, sheet(px, pz), seed.a);
        out[2] = pz;
        out[3] = 0.4;
      }
    },
  };
}

/** What the page needs to know about each scene, in playing order. */
export const SCENES = [cleaning, exploring, grouping, training, predicting].map((make) => {
  const { name, label } = make();
  return { name, label };
});

/** Fresh scenes for one running stage. */
export function createScenes(n: number): Scene[] {
  const scenes = [cleaning(), exploring(), grouping(), training(), predicting()];
  scenes.forEach((s) => s.init(n));
  return scenes;
}
