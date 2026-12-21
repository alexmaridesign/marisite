"use client";

import { animate, inView, scroll } from "motion";
import { useEffect } from "react";
import { motionEase, motionSeconds, motionSpring } from "@/lib/motion-tokens";
import { onReducedMotionChange, prefersReducedMotion } from "@/lib/reduced-motion";
import type { Enter } from "./layout";

// Where a layer comes from, in layout pixels and degrees.
type Pose = { x?: number; y?: number; rotate?: number; scale?: number };
const POSES: Record<Exclude<Enter, "deal" | "draw">, Pose> = {
  rise: { y: 130, rotate: 5 },
  text: { y: 46 },
  left: { x: -190, rotate: -10 },
  right: { x: 190, rotate: 9 },
  pop: { scale: 0.6, rotate: -25 },
  drop: { y: -240, rotate: -16 },
};
const RING: Pose = { scale: 0.8 };
// The element is well inside the screen before it starts, so the motion is seen.
const VIEW = { margin: "0px 0px -14% 0px" } as const;

const transformOf = ({ x = 0, y = 0, rotate = 0, scale = 1 }: Pose) =>
  `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;

// Everything is visible without this script. It hides only what is still below the screen and
// brings it in on scroll; what is already on the screen or above it stays as it is.
function startMotion(board: HTMLElement): () => void {
  const unit = board.clientWidth / (window.matchMedia("(max-width: 760px)").matches ? 375 : 1440);
  const stagger = motionSeconds("--motion-stagger", 60);
  const fade = { duration: motionSeconds("--motion-ui", 220), ease: "linear" } as const;
  const enterSpring = { type: "spring", ...motionSpring("enter", { ms: 800, bounce: 0.22 }) } as const;
  const dropSpring = { type: "spring", ...motionSpring("drop", { ms: 760, bounce: 0.42 }) } as const;
  const drawing = {
    duration: motionSeconds("--motion-reveal", 600),
    ease: motionEase("--motion-ease", [0.22, 1, 0.36, 1]),
  };

  const poseOf = (layer: HTMLElement, trigger: Element): Pose => {
    const enter = layer.dataset.enter as Exclude<Enter, "draw"> | undefined;
    if (!enter) return RING;
    if (enter !== "deal") {
      const { x = 0, y = 0, ...rest } = POSES[enter];
      return { x: x * unit, y: y * unit, ...rest };
    }
    // Out of the phone of the same block.
    const to = trigger.getBoundingClientRect();
    const from = trigger.closest(".meren-block")?.querySelector("[data-dealer]")?.getBoundingClientRect() ?? to;
    return {
      x: from.left + from.width / 2 - to.left - to.width / 2,
      y: from.top + from.height / 2 - to.top - to.height / 2,
      rotate: -40,
      scale: 0.5,
    };
  };

  const stops: (() => void)[] = [];
  const enterOnView = (layer: HTMLElement, trigger: Element, step: number) => {
    if (trigger.getBoundingClientRect().top < window.innerHeight) return;
    const drawn = layer.dataset.enter === "draw";
    const pose = drawn ? {} : poseOf(layer, trigger);
    if (drawn) layer.style.clipPath = "inset(-20% 100% -20% 0%)";
    else {
      layer.style.opacity = "0";
      layer.style.transform = transformOf(pose);
    }
    const clear = () => ["opacity", "transform", "clip-path"].forEach((name) => layer.style.removeProperty(name));
    let controls: { stop(): void } | null = null;
    const unwatch = inView(
      trigger,
      () => {
        const delay = step * stagger;
        const playing = drawn
          ? animate(layer, { clipPath: ["inset(-20% 100% -20% 0%)", "inset(-20% 0% -20% 0%)"] }, { ...drawing, delay })
          : animate(
              layer,
              { opacity: [0, 1], transform: [transformOf(pose), transformOf({})] },
              {
                ...(["drop", "pop"].includes(layer.dataset.enter ?? "") ? dropSpring : enterSpring),
                delay,
                opacity: { ...fade, delay },
              },
            );
        controls = playing;
        // Motion writes the last frame after it reports the end, so clear one frame later.
        void playing.finished.then(() => requestAnimationFrame(clear));
      },
      VIEW,
    );
    stops.push(() => {
      unwatch();
      controls?.stop();
      clear();
    });
  };

  board.querySelectorAll<HTMLElement>("[data-enter]").forEach((layer) => {
    if (layer.parentElement) enterOnView(layer, layer.parentElement, Number(layer.dataset.step ?? 0));
  });
  board.querySelectorAll<HTMLElement>("[data-ring]").forEach((ring) => {
    const panel = ring.closest(".meren-panel");
    if (panel) enterOnView(ring, panel, Number(ring.dataset.ring));
  });
  // Exactly in its place when the item is in the middle of the screen.
  board.querySelectorAll<HTMLElement>("[data-drift]").forEach((item) => {
    const distance = Number(item.dataset.drift) * unit;
    const stop = scroll(
      (progress: number) => {
        item.style.translate = `0px ${((progress - 0.5) * distance).toFixed(1)}px`;
      },
      { target: item, offset: ["start end", "end start"] },
    );
    stops.push(() => {
      stop();
      item.style.removeProperty("translate");
    });
  });
  return () => stops.forEach((stop) => stop());
}

export function MerenMotion() {
  useEffect(() => {
    const board = document.querySelector<HTMLElement>(".meren-board");
    if (!board) return;
    let stop = prefersReducedMotion() ? null : startMotion(board);
    const unlisten = onReducedMotionChange((reduce) => {
      stop?.();
      stop = reduce ? null : startMotion(board);
    });
    return () => {
      unlisten();
      stop?.();
    };
  }, []);
  return null;
}
