import { clamp, createScenes, shuffle, type Point, type Scene, type Seed } from "./scenes";

// Draws the hero particles on one plain 2D canvas (no WebGL, so it works everywhere).
// Order of play: particles fly in and spell the headline, then become the scenes.

type Particle = Seed & {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  pull: number;
  curl: 1 | -1;
  size: number;
  bright: number;
  depth: number;
  glow: number;
};

type Phase = "scatter" | "headline" | "live";

type Options = {
  canvas: HTMLCanvasElement;
  /** The real <h1>. Hidden for about 1.5s while the particles spell it. */
  headline: HTMLElement;
  /** The box the shapes are drawn in, and the only place the pointer affects them. */
  frame: HTMLElement;
  /** Tells the page what is showing, so the caption and dots match. */
  onChange: (scene: number, word: string | null) => void;
};

const DESKTOP_PARTICLES = 3000;
const PHONE_PARTICLES = 900;
const STEP_MS = 1000 / 60;
const HEADLINE_MS = 1500;
const RELEASE_MS = 1750;
const FONT_WAIT_MS = 1200;
const SAFETY_MS = 3200;
const WORD_MS = 8000;
const POINTER_RADIUS = 85;
const BURST_RADIUS = 340;
/** The moment of each scene shown when nothing may move. */
const STILL_SECONDS = 6;
const OFFSCREEN = -10_000;
// --accent, and a paler version of it for highlights
const AMBER = "232,163,61";
const PALE = "255,226,170";

export class ParticleStage {
  private readonly canvas: HTMLCanvasElement;
  private readonly headline: HTMLElement;
  private readonly frame: HTMLElement;
  private readonly onChange: Options["onChange"];

  private ctx: CanvasRenderingContext2D | null = null;
  private width = 0;
  private height = 0;
  private particles: Particle[] = [];
  private scenes: Scene[] = [];
  private spark: HTMLCanvasElement | null = null;

  private phase: Phase = "scatter";
  private phaseStart = 0;
  private sceneIndex = 0;
  private sceneStart = 0;
  private word: string | null = null;
  private readonly words = new Map<string, Point[]>();
  private headlineDots: [number, number][] = [];
  private stiffness = 1;

  private pointerX = OFFSCREEN;
  private pointerY = OFFSCREEN;
  private raf = 0;
  private lastTick = 0;
  private carry = 0;
  private skipFrame = false;
  private visible = true;
  private reduced: boolean;
  private pausedAt: number | null = null;
  private destroyed = false;
  private wordTimer: ReturnType<typeof setTimeout> | undefined;
  private safetyTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly cleanups: (() => void)[] = [];

  constructor({ canvas, headline, frame, onChange }: Options) {
    this.canvas = canvas;
    this.headline = headline;
    this.frame = frame;
    this.onChange = onChange;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = motion.matches;

    this.resize();
    this.listen(motion);

    if (this.reduced) {
      this.phase = "live";
      this.drawStill();
    } else {
      this.playIntro();
    }
  }

  // ---- Called by the page ----

  showScene(index: number) {
    this.sceneIndex = index;
    this.setWord(null);
  }

  showWord(text: string) {
    if (!this.words.has(text)) this.words.set(text, this.wordPoints(text));
    this.setWord(text);
    this.wordTimer = setTimeout(() => this.hideWord(), WORD_MS);
  }

  hideWord() {
    if (this.word) this.setWord(null);
  }

  pause() {
    if (this.pausedAt !== null) return;
    this.pausedAt = performance.now();
    this.stop();
    this.finishIntro();
  }

  resume() {
    if (this.pausedAt === null) return;
    // Carry on from where the scene was, not from where it would have been.
    this.sceneStart += performance.now() - this.pausedAt;
    this.pausedAt = null;
    this.start();
  }

  destroy() {
    this.destroyed = true;
    this.stop();
    clearTimeout(this.wordTimer);
    clearTimeout(this.safetyTimer);
    this.cleanups.forEach((undo) => undo());
    this.headline.style.opacity = "";
    this.headline.style.transition = "";
  }

  // ---- Intro ----

  private playIntro() {
    this.headline.style.opacity = "0";
    this.phaseStart = performance.now();
    // Whatever goes wrong, the headline is never left hidden.
    this.safetyTimer = setTimeout(() => {
      this.headline.style.opacity = "1";
    }, SAFETY_MS);

    // next/font renames font families, so the name is read from the page, never typed in.
    const family = getComputedStyle(this.headline).fontFamily;
    const fonts = Promise.all([
      document.fonts.load(`600 48px ${family}`),
      document.fonts.load(`700 48px ${family}`),
    ]).catch(() => undefined);
    const timeout = new Promise((done) => setTimeout(done, FONT_WAIT_MS));
    Promise.race([fonts, timeout]).then(() => {
      if (this.destroyed || this.phase !== "scatter") return;
      this.headlineDots = this.traceHeadline();
      this.phase = "headline";
      this.phaseStart = performance.now();
    });
    this.start();
  }

  private finishIntro() {
    if (this.phase === "live") return;
    this.headline.style.opacity = "1";
    this.phase = "live";
    this.sceneStart = performance.now();
    if (this.isStill()) this.drawStill();
  }

  /** Finds the dots that make up the headline exactly where the browser wrapped it. */
  private traceHeadline(): [number, number][] {
    const node = this.headline.firstChild;
    const box = this.headline.getBoundingClientRect();
    const origin = this.canvas.getBoundingClientRect();
    const sample = document.createElement("canvas");
    sample.width = Math.ceil(box.width);
    sample.height = Math.ceil(box.height);
    const ctx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx || !(node instanceof Text) || !sample.width || !sample.height) return [];

    const style = getComputedStyle(this.headline);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = ctx.measureText("Hg");
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = metrics;
    for (const match of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const word = range.getBoundingClientRect();
      const baseline = word.top - box.top + (word.height - up - down) / 2 + up;
      ctx.fillText(match[0], word.left - box.left, baseline);
    }

    const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
    const dots: [number, number][] = [];
    for (let y = 0; y < sample.height; y += 2)
      for (let x = 0; x < sample.width; x += 2)
        if (pixels[(y * sample.width + x) * 4 + 3] > 120)
          dots.push([x + box.left - origin.left, y + box.top - origin.top]);
    return shuffle(dots);
  }

  private wordPoints(text: string): Point[] {
    const W = 640;
    const H = 200;
    const sample = document.createElement("canvas");
    sample.width = W;
    sample.height = H;
    const ctx = sample.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    const family = getComputedStyle(this.headline).fontFamily;
    const setSize = (size: number) => {
      ctx.font = `700 ${size}px ${family}`;
    };
    setSize(170);
    setSize(Math.min(170, (170 * 600) / ctx.measureText(text).width));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, 104);

    const pixels = ctx.getImageData(0, 0, W, H).data;
    const dots: [number, number][] = [];
    for (let y = 0; y < H; y += 2)
      for (let x = 0; x < W; x += 2)
        if (pixels[(y * W + x) * 4 + 3] > 130) dots.push([(x - W / 2) / 235, (H / 2 - y) / 235]);
    if (!dots.length) return [];
    return Array.from({ length: 3400 }, (_, i): Point => {
      const [x, y] = dots[Math.floor(Math.random() * dots.length)];
      // Three in four sit on the front face, the rest give the letters some depth.
      return i % 4 ? [x, y, 0.07, 0.7] : [x, y, (Math.random() - 0.5) * 0.3, 0.05];
    });
  }

  // ---- State ----

  private isStill() {
    return this.reduced || this.pausedAt !== null;
  }

  private setWord(word: string | null) {
    clearTimeout(this.wordTimer);
    this.word = word;
    this.onChange(this.sceneIndex, word);
    this.sceneStart = performance.now();
    if (this.isStill()) {
      if (this.pausedAt !== null) this.pausedAt = this.sceneStart;
      this.drawStill();
    } else {
      this.scatterALittle();
    }
  }

  private scatterALittle() {
    if (this.phase !== "live") return;
    for (const p of this.particles) {
      const angle = Math.random() * Math.PI * 2;
      const force = Math.random() * 7;
      p.vx += Math.cos(angle) * force;
      p.vy += Math.sin(angle) * force;
    }
  }

  private listen(motion: MediaQueryList) {
    const on = <E extends Event>(target: EventTarget, type: string, run: (e: E) => void) => {
      const handler = run as EventListener;
      target.addEventListener(type, handler);
      this.cleanups.push(() => target.removeEventListener(type, handler));
    };

    on(motion, "change", () => {
      this.reduced = motion.matches;
      if (this.reduced) {
        this.stop();
        this.finishIntro();
        this.drawStill();
      } else {
        this.start();
      }
    });

    // The pointer only nudges particles while it is over the graphic. They never follow it.
    on<PointerEvent>(this.frame, "pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const box = this.canvas.getBoundingClientRect();
      this.pointerX = e.clientX - box.left;
      this.pointerY = e.clientY - box.top;
    });
    on(this.frame, "pointerleave", () => {
      this.pointerX = this.pointerY = OFFSCREEN;
    });
    on<PointerEvent>(this.frame, "pointerdown", (e) => {
      if (this.isStill()) return;
      const box = this.canvas.getBoundingClientRect();
      this.burst(e.clientX - box.left, e.clientY - box.top);
    });

    const resize = new ResizeObserver(() => {
      this.resize();
      if (this.isStill()) this.drawStill();
    });
    resize.observe(this.canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.start();
      else this.stop();
    });
    visibility.observe(this.canvas);
    this.cleanups.push(
      () => resize.disconnect(),
      () => visibility.disconnect()
    );
  }

  private burst(x: number, y: number) {
    for (const p of this.particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const distance = Math.hypot(dx, dy) + 1;
      if (distance > BURST_RADIUS) continue;
      const force = (1 - distance / BURST_RADIUS) * 34;
      p.vx += (dx / distance) * force + (Math.random() - 0.5) * 6;
      p.vy += (dy / distance) * force + (Math.random() - 0.5) * 6;
    }
  }

  private resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    if (!this.width || !this.height) return;
    const phone = this.width < 700;
    const ratio = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5);
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.ctx = this.canvas.getContext("2d");
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (this.particles.length) return;

    const n = phone ? PHONE_PARTICLES : DESKTOP_PARTICLES;
    this.particles = Array.from({ length: n }, (_, i): Particle => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      targetX: 0,
      targetY: 0,
      a: Math.random(),
      b: Math.random(),
      pull: 0.03 + Math.random() * 0.055,
      curl: i % 2 ? 1 : -1,
      size: 0.7 + Math.random() * Math.random() * 0.9,
      bright: 0,
      depth: 0,
      glow: 0,
    }));
    this.scenes = createScenes(n);
    this.spark = makeSpark();
  }

  // ---- Animation loop ----

  private start() {
    if (this.raf || this.destroyed || !this.visible || this.isStill()) return;
    this.lastTick = 0;
    this.raf = requestAnimationFrame(this.tick);
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private readonly tick = (now: number) => {
    // Phones draw on every other frame (30 fps on a 60Hz screen). The steps
    // below are counted from the time passed, so the speed stays the same.
    if (this.width < 700) {
      this.skipFrame = !this.skipFrame;
      if (this.skipFrame) {
        this.raf = requestAnimationFrame(this.tick);
        return;
      }
    }
    this.advance(now);
    // Same speed on 60Hz and 120Hz screens; at most 3 steps after a slow frame.
    const elapsed = this.lastTick ? now - this.lastTick : STEP_MS;
    const steps = Math.min(3, Math.floor((this.carry + elapsed) / STEP_MS));
    this.carry = Math.min(STEP_MS, this.carry + elapsed - steps * STEP_MS);
    this.lastTick = now;
    this.aim(now);
    for (let i = 0; i < steps; i++) this.move();
    this.paint();
    this.raf = requestAnimationFrame(this.tick);
  };

  private advance(now: number) {
    if (this.phase === "headline") {
      const age = now - this.phaseStart;
      if (age > HEADLINE_MS) {
        this.headline.style.transition = "opacity 0.45s";
        this.headline.style.opacity = "1";
      }
      if (age > RELEASE_MS) {
        this.phase = "live";
        this.sceneStart = now;
        this.scatterALittle();
      }
    } else if (this.phase === "live" && !this.word) {
      const scene = this.scenes[this.sceneIndex];
      if (now - this.sceneStart > scene.seconds * 1000)
        this.showScene((this.sceneIndex + 1) % this.scenes.length);
    }
  }

  /** Decides where every particle wants to be. */
  private aim(now: number) {
    const scene = this.scenes[this.sceneIndex];
    if (!scene) return;

    if (this.phase === "scatter") {
      for (const p of this.particles) {
        p.targetX = p.x + p.vx * 8;
        p.targetY = p.y + p.vy * 8;
        p.bright = 0.3;
        p.depth = 0.5;
        p.glow = 0.8;
      }
      return;
    }
    if (this.phase === "headline" && this.headlineDots.length) {
      this.stiffness = 1;
      this.particles.forEach((p, i) => {
        [p.targetX, p.targetY] = this.headlineDots[i % this.headlineDots.length];
        p.bright = 0.8;
        p.depth = 0.9;
        p.glow = 0.14;
      });
      return;
    }

    const origin = this.canvas.getBoundingClientRect();
    const box = this.frame.getBoundingClientRect();
    const centreX = box.left - origin.left + box.width / 2;
    const centreY = box.top - origin.top + box.height / 2 - 8;
    const scale = Math.min(box.width / 2.75, box.height / 2);

    const points = this.word ? this.words.get(this.word) : undefined;
    const t = this.isStill() ? STILL_SECONDS : Math.max(0, (now - this.sceneStart) / 1000);
    const yaw = points
      ? Math.sin(this.isStill() ? 0 : now / 900) * 0.32
      : scene.yaw + Math.sin(t * 0.42) * scene.sway;
    const pitch = points ? 0.08 : scene.pitch;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    this.stiffness = points ? 1 : scene.stiffness;
    if (!points) scene.frame?.(t);

    const at: Point = [0, 0, 0, 0];
    const n = this.particles.length;
    for (let i = 0; i < n; i++) {
      const p = this.particles[i];
      if (points?.length) [at[0], at[1], at[2], at[3]] = points[i % points.length];
      else scene.place(i, n, t, at, p);

      // Turn the 3D point, then flatten it with a little perspective.
      const x = at[0] * cosY + at[2] * sinY;
      const z = -at[0] * sinY + at[2] * cosY;
      const y = at[1] * cosP - z * sinP;
      const near = at[1] * sinP + z * cosP;
      const zoom = (scale * 6) / (6 - near);
      p.targetX = centreX + x * zoom;
      p.targetY = centreY - y * zoom;
      p.bright = at[3];
      p.depth = clamp((near + 1.1) / 2.2, 0, 1);
      p.glow = points ? 0.13 : at[3] > 0.6 ? 0.4 : 0.1;
    }
  }

  private move() {
    const live = this.phase === "live";
    for (const p of this.particles) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const distance = Math.hypot(dx, dy);
      const pull = distance > 160 ? p.pull * 0.21 : p.pull * 0.85 * this.stiffness;
      p.vx += dx * pull;
      p.vy += dy * pull;
      if (distance > 110) {
        // Long journeys curve instead of going straight.
        p.vx -= (dy / distance) * p.curl * 0.9;
        p.vy += (dx / distance) * p.curl * 0.9;
      }
      if (live) {
        const ax = p.x - this.pointerX;
        const ay = p.y - this.pointerY;
        const gap = Math.hypot(ax, ay) + 0.1;
        if (gap < POINTER_RADIUS) {
          const push = (1 - gap / POINTER_RADIUS) * 5.2;
          p.vx += (ax / gap) * push;
          p.vy += (ay / gap) * push;
        }
      }
      p.vx *= 0.8;
      p.vy *= 0.8;
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  private paint() {
    const { ctx, spark } = this;
    if (!ctx || !spark) return;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = "lighter";

    // Streaks behind fast particles
    ctx.strokeStyle = `rgba(${AMBER},0.3)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const p of this.particles) {
      if (p.vx * p.vx + p.vy * p.vy < 22) continue;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8);
    }
    ctx.stroke();

    // Dots, drawn in six batches (2 colours x 3 depths) because that is much faster
    for (const pale of [false, true]) {
      [0.38, 0.66, 0.95].forEach((alpha, level) => {
        ctx.fillStyle = `rgba(${pale ? PALE : AMBER},${alpha})`;
        ctx.beginPath();
        for (const p of this.particles) {
          if (p.bright > 0.6 !== pale || Math.min(2, Math.floor(p.depth * 3)) !== level) continue;
          const r = p.size * (0.75 + p.depth * 0.6);
          ctx.rect(p.x - r, p.y - r, r * 2, r * 2);
        }
        ctx.fill();
      });
    }

    // A soft glow on every fourth particle
    for (let i = 0; i < this.particles.length; i += 4) {
      const p = this.particles[i];
      const r = 6 + p.size * 4;
      ctx.globalAlpha = Math.min(0.85, p.glow + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.05);
      ctx.drawImage(spark, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /** One finished picture with no movement: reduced motion, or paused. */
  private drawStill() {
    this.phase = "live";
    this.aim(0);
    for (const p of this.particles) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.vx = p.vy = 0;
    }
    this.paint();
  }
}

function makeSpark() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fade = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    fade.addColorStop(0, "rgba(255,205,120,0.75)");
    fade.addColorStop(0.3, `rgba(${AMBER},0.26)`);
    fade.addColorStop(1, `rgba(${AMBER},0)`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 32, 32);
  }
  return canvas;
}
