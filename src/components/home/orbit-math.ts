export type LaneId = "left" | "right";

export type PositionOptions = {
  stickToRing?: boolean;
  centerDrop?: number | null;
  focusX?: number;
  laneWidth?: number;
  laneHeight?: number;
};

export type OrbitState = {
  x: number;
  y: number;
  opacity: number;
  z: number;
  tilt: number;
  scale: number;
  focus: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function normalizeAngle(value: number): number {
  return Math.atan2(Math.sin(value), Math.cos(value));
}

export function nearestEquivalentAngle(target: number, current: number): number {
  return current + normalizeAngle(target - current);
}

export function getOrbitPosition(angle: number, lane: LaneId, options: PositionOptions = {}) {
  const { stickToRing = false, centerDrop: alignedCenterDrop, focusX } = options;
  const viewportWidth = window.innerWidth;
  const radius = stickToRing && viewportWidth > 820 ? 50 : viewportWidth <= 520 ? 44 : 48;
  const activeAngle = lane === "right" ? Math.PI : 0;
  const distance = Math.abs(normalizeAngle(angle - activeAngle));
  const focus = Math.max(0, 1 - distance / (Math.PI * 0.72));
  const focusEase = focus * focus;
  const centerPull = stickToRing ? 0 : viewportWidth <= 520 ? 3.8 : 6;
  const centerDrop = stickToRing
    ? 0
    : typeof alignedCenterDrop === "number" && Number.isFinite(alignedCenterDrop)
      ? alignedCenterDrop
      : viewportWidth <= 820
        ? 0.45
        : 1;
  const direction = lane === "left" ? 1 : -1;
  const alignedPull =
    typeof focusX === "number" && Number.isFinite(focusX) ? focusX - (50 + direction * radius) : direction * centerPull;
  const x = 50 + Math.cos(angle) * radius + alignedPull * focusEase;
  const y = 50 + Math.sin(angle) * radius + centerDrop * focusEase;

  return { x, y, focus, focusEase };
}

export function setNodePosition(
  node: HTMLElement,
  angle: number,
  lane: LaneId,
  positionOptions: PositionOptions = {},
): OrbitState {
  const { x, y, focus, focusEase } = getOrbitPosition(angle, lane, positionOptions);
  const viewportWidth = window.innerWidth;
  const depth = 0.45 + focus * 0.55;
  const minScale = viewportWidth <= 520 ? 0.34 : viewportWidth <= 820 ? 0.38 : 0.42;
  const maxScale = viewportWidth <= 520 ? 0.72 : viewportWidth <= 820 ? 0.8 : 0.86;
  const scale = minScale + focusEase * (maxScale - minScale);
  const opacity = 0.22 + focus * 0.78;
  const z = Math.round(4 + depth * 22);
  const baseTilt = -12 + Math.sin(angle) * 10;
  const tilt = baseTilt * (1 - focus);

  // Position by transform only (CSS pins left/top to 0), so frames never trigger layout.
  const { laneWidth = 0, laneHeight = 0 } = positionOptions;
  node.style.opacity = opacity.toFixed(3);
  node.style.zIndex = String(z);
  node.style.transform = `translate3d(${((x / 100) * laneWidth).toFixed(2)}px, ${((y / 100) * laneHeight).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${tilt}deg) scale(${scale.toFixed(3)})`;

  return { x, y, opacity, z, tilt, scale, focus };
}
