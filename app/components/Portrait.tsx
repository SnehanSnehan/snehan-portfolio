"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import photo from "../images/snehan-portrait.jpg";
import TiltCard from "./TiltCard";

const COLUMNS = 40;
const ROWS = 50;
/** Seconds for the change to travel from the top left to the bottom right. */
const SWEEP = 0.9;
const DOT_TIME = 0.35;
const PHOTO_START = 0.8;
const PHOTO_TIME = 0.4;
const TOTAL = SWEEP + PHOTO_START + PHOTO_TIME;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Snehan's photo on the About page. It first shows as a grid of amber data points
 * (bigger where the photo is brighter), then each point opens into its piece of the photo.
 * The photo itself fades in through CSS (.portrait-photo), so it also shows without this effect.
 */
export default function Portrait() {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let timer = 0;
    let cancelled = false;
    let revealDone = false;
    // If the photo's fade-in finished before this code ran, its end event has already gone by.
    let photoShown = image.getAnimations().length === 0 && getComputedStyle(image).opacity === "1";
    const opened = performance.now();

    // True once the photo has begun to show: it is no longer fully transparent, or its fade-in is past its delay.
    const photoStarted = () =>
      Number(getComputedStyle(image).opacity) > 0 ||
      image
        .getAnimations()
        .some((a) => a.playState === "finished" || Number(a.currentTime ?? 0) >= Number(a.effect?.getTiming().delay ?? 0));

    // The reveal clears once it has finished and the photo behind it has fully faded in.
    const clearWhenReady = () => {
      if (revealDone && photoShown) canvas.width = 0;
    };
    const onPhotoShown = () => {
      photoShown = true;
      clearWhenReady();
    };
    image.addEventListener("animationend", onPhotoShown);

    image.decode().then(
      () => {
        // On a slow connection the photo is already fading in, so leave it alone.
        if (cancelled || performance.now() - opened > 600) return;
        // On a slow page load the photo can already be showing. Then the dots would hide it again, so skip them.
        if (photoStarted()) return;
        const frame = createReveal(image, canvas);
        if (!frame) return;
        const start = performance.now();
        // Safety net: the canvas always clears, even if the fade-in never reports its end.
        timer = window.setTimeout(() => {
          revealDone = photoShown = true;
          clearWhenReady();
        }, (TOTAL + 2) * 1000);
        let frames = 0;
        const tick = (now: number) => {
          const seconds = (now - start) / 1000;
          // Every other frame is smooth enough and halves the work. The finished frame is always drawn.
          if (frames++ % 2 === 0 || seconds >= TOTAL) frame(seconds);
          if (seconds < TOTAL) {
            raf = requestAnimationFrame(tick);
          } else {
            // The last frame stays up until the photo behind it has fully faded in.
            revealDone = true;
            clearWhenReady();
          }
        };
        raf = requestAnimationFrame(tick);
      },
      () => {}
    );

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      image.removeEventListener("animationend", onPhotoShown);
    };
  }, []);

  return (
    <TiltCard>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[7px] bg-surface">
        <Image
          ref={imageRef}
          src={photo}
          alt="Snehan, smiling, in a dark suit and tie in front of an old stone building"
          // About twice its real size on purpose: the browser gets extra pixels, so it stays sharp.
          sizes="480px"
          quality={95}
          preload
          className="portrait-photo h-full w-full object-cover"
        />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
    </TiltCard>
  );
}

/** Returns a function that draws the effect for any moment, in seconds. */
function createReveal(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const small = document.createElement("canvas").getContext("2d");
  if (!ctx || !small) return null;

  // The photo at one pixel per data point gives the brightness of each point.
  small.canvas.width = COLUMNS;
  small.canvas.height = ROWS;
  small.drawImage(image, 0, 0, COLUMNS, ROWS);
  const pixels = small.getImageData(0, 0, COLUMNS, ROWS).data;

  // One canvas pixel per CSS pixel keeps each frame light. The sharp photo is the image underneath.
  const ratio = 1;
  const width = (canvas.width = Math.round(canvas.clientWidth * ratio));
  const height = (canvas.height = Math.round(canvas.clientHeight * ratio));
  ctx.imageSmoothingQuality = "high";
  const cellW = width / COLUMNS;
  const cellH = height / ROWS;

  // The whole photo at the canvas's own size. Pieces are cut from this in canvas pixels,
  // because the size the browser reports for the image can differ from its real pixels.
  const full = document.createElement("canvas").getContext("2d");
  if (!full) return null;
  full.canvas.width = width;
  full.canvas.height = height;
  full.imageSmoothingQuality = "high";
  full.drawImage(image, 0, 0, width, height);

  return (seconds: number) => {
    if (seconds >= TOTAL) {
      // The finished frame is drawn at the screen's real density, straight from the photo, so it is as
      // sharp as the photo behind it. The size comes from the canvas's own box, as for the frames before.
      const sharpRatio = Math.min(2, window.devicePixelRatio || 1);
      const sharpW = (canvas.width = Math.round(canvas.clientWidth * sharpRatio));
      const sharpH = (canvas.height = Math.round(canvas.clientHeight * sharpRatio));
      ctx.imageSmoothingQuality = "high"; // resizing the canvas resets this
      ctx.drawImage(image, 0, 0, sharpW, sharpH);
      return;
    }
    ctx.fillStyle = "#1a2230"; // --surface
    ctx.fillRect(0, 0, width, height);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLUMNS; col++) {
        const t = seconds - ((col / COLUMNS + row / ROWS) / 2) * SWEEP;
        if (t <= 0) continue;
        const i = (row * COLUMNS + col) * 4;
        const grey = (pixels[i] * 0.3 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.11) / 255;
        const light = clamp((grey - 0.16) / 0.56); // more contrast, so the face reads clearly
        const x = (col + 0.5) * cellW;
        const y = (row + 0.5) * cellH;

        const open = ease(clamp((t - PHOTO_START) / PHOTO_TIME));
        if (open < 1) {
          ctx.fillStyle = light > 0.7 ? "#ffe2aa" : "#e8a33d"; // paler where the photo is bright
          ctx.beginPath();
          ctx.arc(x, y, ease(clamp(t / DOT_TIME)) * cellW * (0.08 + light * 0.46), 0, Math.PI * 2);
          ctx.fill();
        }
        if (open > 0) {
          // One extra pixel hides the seams between finished pieces.
          const w = cellW * open + (open === 1 ? 1 : 0);
          const h = cellH * open + (open === 1 ? 1 : 0);
          ctx.drawImage(
            full.canvas,
            col * cellW + (cellW * (1 - open)) / 2,
            row * cellH + (cellH * (1 - open)) / 2,
            cellW * open,
            cellH * open,
            x - (cellW * open) / 2,
            y - (cellH * open) / 2,
            w,
            h
          );
        }
      }
    }
  };
}
