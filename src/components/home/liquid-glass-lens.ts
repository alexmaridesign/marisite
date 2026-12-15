import { clamp, type OrbitState } from "./orbit-math";

type LensFrame = { lensRect: DOMRect; spotlightRect: DOMRect };
export type LensLaneFrame = LensFrame & { laneRect: DOMRect; slotWidth: number; slotCenter: number };

type NodeMotion = {
  x: number;
  y: number;
  tilt: number;
  scale: number;
  stretchX: number;
  stretchY: number;
  opacity: number;
  focus: number;
};

type LensOptions = {
  root: HTMLElement;
  spotlight: HTMLElement;
  magnification?: number;
  distortionAmount?: number;
  opacity?: number;
  blurAmount?: number;
  borderRadius?: string;
};

export class LiquidGlassLens {
  readonly root: HTMLElement;
  /** Set by the picker once per frame; with reduced motion the lens nodes follow without easing. */
  reduceMotion = false;
  private readonly spotlight: HTMLElement;
  private readonly magnification: number;
  private readonly distortionAmount: number;
  private readonly nodeMotion = new WeakMap<HTMLElement, NodeMotion>();

  constructor({
    root,
    spotlight,
    magnification = 1.12,
    distortionAmount = 12,
    opacity = 1,
    blurAmount = 14,
    borderRadius = "clamp(24px, 2.6vw, 34px)",
  }: LensOptions) {
    this.root = root;
    this.spotlight = spotlight;
    this.magnification = magnification;
    this.distortionAmount = distortionAmount;

    root.style.setProperty("--lens-opacity", String(opacity));
    root.style.setProperty("--lens-blur", `${blurAmount}px`);
    root.style.setProperty("--lens-radius", borderRadius);
  }

  readFrame(): LensFrame | null {
    const lensRect = this.root.getBoundingClientRect();
    if (!lensRect.width || !lensRect.height) return null;

    return { lensRect, spotlightRect: this.spotlight.getBoundingClientRect() };
  }

  readLane(laneRoot: HTMLElement, frame: LensFrame): LensLaneFrame | null {
    const laneRect = laneRoot.getBoundingClientRect();
    if (!laneRect.width || !laneRect.height) return null;

    const { lensRect, spotlightRect } = frame;
    const isLeft = laneRect.left + laneRect.width / 2 < lensRect.left + lensRect.width / 2;
    const slotLeft = isLeft ? lensRect.left : spotlightRect.right;
    const slotRight = isLeft ? spotlightRect.left : lensRect.right;
    const slotWidth = slotRight - slotLeft;
    const slotCenter = slotLeft + slotWidth / 2;

    return { ...frame, laneRect, slotWidth, slotCenter };
  }

  maskSourceNode(node: HTMLElement, state: OrbitState, frame: LensLaneFrame | null, baseSize: number): void {
    if (!frame || !baseSize) return;

    const { laneRect, lensRect } = frame;
    const sourceX = laneRect.left + (state.x / 100) * laneRect.width;
    const sourceY = laneRect.top + (state.y / 100) * laneRect.height;
    const tilt = (state.tilt * Math.PI) / 180;
    const transformedSize = baseSize * state.scale * (Math.abs(Math.cos(tilt)) + Math.abs(Math.sin(tilt)));
    const halfSize = transformedSize / 2;
    const sourceLeft = sourceX - halfSize;
    const sourceRight = sourceX + halfSize;
    const sourceTop = sourceY - halfSize;
    const sourceBottom = sourceY + halfSize;
    const overlapsLens =
      sourceRight > lensRect.left &&
      sourceLeft < lensRect.right &&
      sourceBottom > lensRect.top &&
      sourceTop < lensRect.bottom;
    let clipPath = "";

    if (overlapsLens) {
      if (sourceTop >= lensRect.top && sourceBottom <= lensRect.bottom) {
        clipPath = "inset(50% 0 50% 0)";
      } else if (sourceTop < lensRect.top && sourceBottom <= lensRect.bottom) {
        const visibleFraction = clamp((lensRect.top - sourceTop) / transformedSize, 0, 1);
        // Only cut at the lens edge; leave room for the card's outer shadow.
        clipPath = `inset(-200% -200% ${((1 - visibleFraction) * 100).toFixed(2)}% -200%)`;
      } else if (sourceTop >= lensRect.top && sourceBottom > lensRect.bottom) {
        const hiddenFraction = clamp((lensRect.bottom - sourceTop) / transformedSize, 0, 1);
        clipPath = `inset(${(hiddenFraction * 100).toFixed(2)}% -200% -200% -200%)`;
      } else {
        clipPath = "inset(50% 0 50% 0)";
      }
    }

    node.style.clipPath = clipPath;
    node.style.setProperty("-webkit-clip-path", clipPath);
  }

  syncNode(node: HTMLElement, state: OrbitState, frame: LensLaneFrame | null, isActive: boolean, baseSize = 0): void {
    if (!frame) return;

    const { laneRect, lensRect } = frame;
    const sourceX = laneRect.left + (state.x / 100) * laneRect.width;
    const sourceY = laneRect.top + (state.y / 100) * laneRect.height;
    const rawX = sourceX - lensRect.left;
    const rawY = sourceY - lensRect.top;
    const centerX = lensRect.width / 2;
    const centerY = lensRect.height / 2;
    const normalX = (rawX - centerX) / centerX;
    const rawNormalY = (rawY - centerY) / centerY;
    const rawDistance = Math.sqrt(normalX * normalX * 0.58 + rawNormalY * rawNormalY * 1.52);
    const focus = clamp(1 - rawDistance, 0, 1);
    const glassEase = focus * focus * (3 - 2 * focus);
    const edgeBand = 16 * focus * focus * (1 - focus) * (1 - focus);
    const centerLock = glassEase * 0.16;
    const opticalRawY = rawY + (centerY - rawY) * centerLock;
    const normalY = (opticalRawY - centerY) / centerY;
    // Keep the focused card centered in its window beside the text panel.
    const orbitFocus = Math.pow(state.focus, 6);
    const refractedX =
      rawX +
      (-normalX * edgeBand * this.distortionAmount + Math.sin(normalY * Math.PI) * edgeBand * 2.4) *
        (baseSize ? 1 - orbitFocus : 1);
    const refractedY =
      opticalRawY - normalY * edgeBand * this.distortionAmount * 0.65 + Math.cos(normalX * Math.PI) * edgeBand * 1.2;
    const tilt = state.tilt * (1 - glassEase * 0.68);
    const lensGrowth = Math.max(glassEase, orbitFocus);
    const magnification =
      baseSize && frame.slotWidth > 0
        ? Math.min(this.magnification, Math.max(0, frame.slotWidth - 12) / baseSize)
        : this.magnification;
    const baseScale = clamp(state.scale + (magnification - state.scale) * lensGrowth, state.scale, magnification);
    const stretchX = 1 + edgeBand * (0.02 + Math.abs(normalX) * 0.05);
    const stretchY = 1 + edgeBand * (0.02 + Math.abs(normalY) * 0.05);
    const compensatedScale = baseScale / Math.max(stretchX, stretchY);
    const opacity = clamp(state.opacity + (1 - state.opacity) * glassEase, state.opacity, 1);
    const previous = this.nodeMotion.get(node) ?? {
      x: refractedX,
      y: refractedY,
      tilt,
      scale: compensatedScale,
      stretchX,
      stretchY,
      opacity,
      focus,
    };
    const ease = this.reduceMotion ? 1 : 0.24;
    const motion: NodeMotion = {
      x: refractedX,
      y: refractedY,
      tilt: previous.tilt + (tilt - previous.tilt) * ease,
      scale: previous.scale + (compensatedScale - previous.scale) * ease,
      stretchX: previous.stretchX + (stretchX - previous.stretchX) * ease,
      stretchY: previous.stretchY + (stretchY - previous.stretchY) * ease,
      opacity: previous.opacity + (opacity - previous.opacity) * ease,
      focus: previous.focus + (focus - previous.focus) * ease,
    };
    this.nodeMotion.set(node, motion);

    node.style.opacity = motion.opacity.toFixed(3);
    node.style.zIndex = String(state.z + 20);
    node.style.transform = `translate3d(${motion.x.toFixed(2)}px, ${motion.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${motion.tilt.toFixed(2)}deg) scale(${motion.scale.toFixed(3)}) scaleX(${motion.stretchX.toFixed(3)}) scaleY(${motion.stretchY.toFixed(3)})`;
    node.style.filter = `saturate(${(1.04 + motion.focus * 0.07).toFixed(3)}) brightness(${(1.01 + motion.focus * 0.02).toFixed(3)}) contrast(1.02)`;
    node.classList.toggle("is-active", isActive);
  }

  trackPointer({ clientX, clientY }: { clientX: number; clientY: number }): void {
    const rect = this.root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = clamp((clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((clientY - rect.top) / rect.height, 0, 1);
    this.root.style.setProperty("--lens-light-x", `${(x * 100).toFixed(1)}%`);
    this.root.style.setProperty("--lens-light-y", `${(y * 100).toFixed(1)}%`);
    this.root.style.setProperty("--lens-shift-x", `${((x - 0.5) * 8).toFixed(2)}px`);
    this.root.style.setProperty("--lens-shift-y", `${((y - 0.5) * 5).toFixed(2)}px`);
  }

  resetPointer(): void {
    this.root.style.setProperty("--lens-light-x", "50%");
    this.root.style.setProperty("--lens-light-y", "0%");
    this.root.style.setProperty("--lens-shift-x", "0px");
    this.root.style.setProperty("--lens-shift-y", "0px");
  }
}
