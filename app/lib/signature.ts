// Draws "Snehan" as one line: a noisy line chart first, which then bends into handwriting.
// The letter shapes come from EMS Allure (based on Allura, SIL Open Font License).

type Pair = [number, number];
/** x, y, and whether the pen is lifted here (between two letters). */
type InkPoint = { x: number; y: number; lifted: boolean };

/** Size on the page, in pixels. The <canvas> in SignatureName.tsx uses the same size. */
export const SIGNATURE_WIDTH = 270;
export const SIGNATURE_HEIGHT = 72;
/** The moment the name is finished, before the light first runs along it. */
export const SIGNATURE_DONE = 3.4;

const DOTS = 640;
const CHART_POINTS = 41;
const LINE = 2.3;
const LEFT = SIGNATURE_HEIGHT * 0.06;
const LIGHT_LENGTH = 90;
// --accent, and a paler version of it for highlights
const AMBER = "232,163,61";
const PALE = "255,226,170";

const LETTERS: Pair[][] = [
  // S
  [
    [83, 17], [86.5, 11.9], [86.5, 6.2], [79.6, 1.1], [61.7, 3.4], [40.8, 10.1],
    [30.7, 19.7], [30.3, 28.7], [42.3, 34.5], [61.3, 40.3], [73.7, 46.9], [78.7, 54.3],
    [78, 60.8], [73.7, 67.5], [62.1, 76.4], [43.5, 84.2], [18.2, 89.2], [5.4, 87.3],
    [1.2, 82.6], [0, 72.5], [4.3, 63.5], [12.1, 57], [20.9, 52.3], [33.8, 48.5],
  ],
  // n
  [
    [102.8, 48], [89.7, 85.3], [107.2, 65.5], [118, 53.9], [125.7, 49.3], [131.5, 46.9],
    [133.1, 50], [125.4, 64.4], [120.3, 76], [120.7, 82.6], [125, 86.5], [132.3, 85.3],
    [140, 79.9], [147.8, 72.2], [152.1, 65.9],
  ],
  // e
  [
    [164.2, 67.5], [174.3, 62.4], [182.8, 57.8], [187.1, 50.7], [185.5, 45.3],
    [178.2, 44.6], [163.8, 53.1], [158, 57.4], [151.8, 64.8], [147.9, 71.3], [147.1, 77.6],
    [149.8, 83], [159.9, 87.3], [177, 83], [182.4, 78.3], [190.2, 71.8], [194.8, 65.9],
  ],
  // h
  [
    [194.8, 65.9], [212.6, 49.6], [240.9, 29.1], [253.7, 13.9], [256.4, 2], [247.2, 0],
    [238.6, 6.9], [230.1, 16.3], [220.8, 32.1], [211.1, 50.4], [200.2, 84.5],
    [212.2, 70.2], [222.3, 57.4], [234, 49.6], [239, 47.3], [241.8, 50], [240.5, 56.3],
    [234.4, 65.9], [230.8, 79.1], [233.6, 86.1], [241.8, 86.1], [249.5, 80.7], [258, 72.5],
    [263.8, 65.9],
  ],
  // a
  [
    [328.7, 65.9], [324, 72.2], [317.7, 78.7], [308.5, 84.5], [301.1, 86.1], [297.7, 80.7],
    [299.1, 70.9], [304.2, 54.7], [301.9, 58.5], [289.4, 70.6], [276.3, 81.4],
    [265.4, 86.1], [260, 80.3], [260.8, 69.5], [272, 56.3], [286, 47.7], [296.1, 44.6],
    [306.2, 44.6], [307.6, 46.2],
  ],
  // n
  [
    [350.7, 48], [337.6, 85.3], [355.1, 65.5], [365.9, 53.9], [373.6, 49.3], [379.4, 46.9],
    [381, 50], [373.3, 64.4], [368.2, 76], [368.6, 82.6], [372.9, 86.5], [380.2, 85.3],
    [387.9, 79.9], [395.7, 72.2], [400, 65.9],
  ],
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** Rounds off the corners between the points (a Catmull-Rom curve). */
function smooth(points: Pair[], detail = 5): Pair[] {
  const curve: Pair[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const at = (axis: 0 | 1, t: number) =>
      0.5 *
      (2 * p1[axis] +
        (p2[axis] - p0[axis]) * t +
        (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t * t +
        (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t * t * t);
    for (let k = 0; k < detail; k++) curve.push([at(0, k / detail), at(1, k / detail)]);
  }
  curve.push(points[points.length - 1]);
  return curve;
}

/** The finished name as evenly spaced dots, and how wide it is. */
function writeName(): { ink: InkPoint[]; width: number } {
  const letters = LETTERS.map((letter) => smooth(letter));
  const all = letters.flat();
  const right = Math.max(...all.map(([x]) => x));
  const bottom = Math.max(...all.map(([, y]) => y));
  const scale = Math.min((SIGNATURE_WIDTH * 0.9) / right, (SIGNATURE_HEIGHT * 0.8) / bottom);
  const top = (SIGNATURE_HEIGHT - bottom * scale) / 2;

  let length = 0;
  const path: (InkPoint & { at: number })[] = [];
  letters.forEach((letter, l) =>
    letter.forEach(([px, py], i) => {
      const x = px * scale + LEFT;
      const y = py * scale + top;
      const last = path.at(-1);
      if (last) length += Math.hypot(x - last.x, y - last.y);
      path.push({ x, y, at: length, lifted: i === 0 && l > 0 });
    })
  );

  let j = 1;
  const ink = Array.from({ length: DOTS }, (_, i): InkPoint => {
    const at = (i / (DOTS - 1)) * length;
    while (j < path.length - 1 && path[j].at < at) j++;
    const a = path[j - 1];
    const b = path[j];
    const t = clamp((at - a.at) / (b.at - a.at || 1), 0, 1);
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), lifted: b.lifted };
  });
  return { ink, width: right * scale };
}

/** The same number of dots as a noisy line chart that slowly climbs. */
function plotChart(width: number): Pair[] {
  let noise = 0;
  const values = Array.from({ length: CHART_POINTS }, () => {
    noise = noise * 0.55 + (Math.random() - 0.5) * 0.9;
    return noise;
  });
  return Array.from({ length: DOTS }, (_, i): Pair => {
    const across = i / (DOTS - 1);
    const spot = across * (CHART_POINTS - 1);
    const from = Math.floor(spot);
    const value = mix(values[from], values[Math.min(CHART_POINTS - 1, from + 1)], spot - from);
    return [LEFT + across * width, SIGNATURE_HEIGHT * (0.62 - across * 0.24 - value * 0.26)];
  });
}

/** Returns a function that draws the picture for any moment, in seconds. */
export function createSignature() {
  const { ink, width } = writeName();
  const chart = plotChart(width);

  return (ctx: CanvasRenderingContext2D, seconds: number) => {
    ctx.clearRect(0, 0, SIGNATURE_WIDTH, SIGNATURE_HEIGHT);
    if (seconds < 0) return;

    const chartFade = clamp(seconds * 2, 0, 1) * (1 - ease((seconds - 1.7) / 0.7));
    const drawnTo = Math.floor(ease(seconds / 1.4) * (DOTS - 1));

    if (chartFade > 0) {
      ctx.strokeStyle = `rgba(139,147,163,${0.22 * chartFade})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const y = SIGNATURE_HEIGHT * (0.18 + i * 0.16);
        ctx.moveTo(LEFT, y);
        ctx.lineTo(LEFT + width, y);
      }
      ctx.stroke();
    }

    // Each dot travels from its place on the chart to its place in the name, left to right.
    const dots = ink.map(({ x, y, lifted }, i) => {
      const t = ease((seconds - 1.8 - (i / DOTS) * 0.7) / 0.9);
      return {
        x: mix(chart[i][0], x, t),
        y: mix(chart[i][1], y, t),
        // The line between two letters disappears as the name forms.
        joined: !lifted || t < 0.65,
      };
    });
    const trace = (from: number, to: number) => {
      ctx.beginPath();
      for (let i = from + 1; i <= to; i++) {
        if (!dots[i].joined) continue;
        if (i === from + 1 || !dots[i - 1].joined) ctx.moveTo(dots[i - 1].x, dots[i - 1].y);
        ctx.lineTo(dots[i].x, dots[i].y);
      }
      ctx.stroke();
    };

    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    // Two wide, faint lines make the glow. The thin one is the ink.
    for (const [thickness, strength] of [
      [LINE * 5, 0.07],
      [LINE * 2.6, 0.16],
      [LINE, 0.95],
    ]) {
      ctx.lineWidth = thickness;
      ctx.strokeStyle = `rgba(${AMBER},${strength})`;
      trace(0, drawnTo);
    }

    if (chartFade > 0) {
      ctx.fillStyle = `rgba(${PALE},${chartFade})`;
      for (let i = 0; i <= drawnTo; i += DOTS / (CHART_POINTS - 1)) {
        ctx.beginPath();
        ctx.arc(dots[i].x, dots[i].y, LINE * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // A light runs along the name every four seconds.
    if (seconds > SIGNATURE_DONE) {
      const front = Math.floor((((seconds - SIGNATURE_DONE) / 2.6) % 1.5) * DOTS);
      const to = Math.min(front, DOTS - 1);
      for (let layer = 0; layer < 5; layer++) {
        const from = Math.max(0, front - LIGHT_LENGTH + layer * 18);
        if (from >= to) continue;
        ctx.lineWidth = LINE * (0.8 + layer * 0.22);
        ctx.strokeStyle = `rgba(${PALE},${0.12 + layer * 0.1})`;
        trace(from, to);
      }
    }
    ctx.globalCompositeOperation = "source-over";
  };
}
