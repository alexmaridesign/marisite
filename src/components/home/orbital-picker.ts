import type { CaseItem } from "@/data/cases";
import { caseBridge } from "@/lib/case-bridge";
import { spring } from "motion";
import { motionSpring } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import type { LensLaneFrame, LiquidGlassLens } from "./liquid-glass-lens";
import { createOrbitDecorationNode, type OrbitDecoration } from "./orbit-nodes";
import {
  clamp,
  getOrbitPosition,
  nearestEquivalentAngle,
  normalizeAngle,
  setNodePosition,
  type LaneId,
  type PositionOptions,
} from "./orbit-math";

type OrbitLane = {
  id: LaneId;
  root: HTMLElement;
  ringPath: SVGPathElement | null;
  lensRoot: HTMLElement;
  renderItem: (item: CaseItem, index: number) => HTMLElement;
  renderLensItem: (item: CaseItem, index: number) => HTMLElement;
  decorations: OrbitDecoration[];
  mirror?: boolean;
};

type Gesture = {
  pointerId: number;
  startX: number;
  startY: number;
  startAngle: number;
  startIndex: number;
  pixelsPerStep: number;
  tapIndex: number | null;
  allowVertical: boolean;
  axis: "x" | "y" | null;
  // Angle speed under the finger, radians per second, for the spring after release.
  speed: number;
  lastAngle: number;
  lastTime: number;
};

type PlacedDecoration = { node: HTMLElement; lensNode: HTMLElement; offset: number };

// A lane with its mounted nodes and the layout read for it by measureGeometry.
type LaneRuntime = {
  lane: OrbitLane;
  nodes: HTMLElement[];
  lensNodes: HTMLElement[];
  decorations: PlacedDecoration[];
  ringKey: string;
  frame: LensLaneFrame | null;
  position: PositionOptions;
  baseSize: number;
  decorationSize: number;
};

type PickerOptions = {
  surface: HTMLElement;
  spotlight: HTMLElement;
  values: readonly CaseItem[];
  lanes: OrbitLane[];
  lens: LiquidGlassLens;
  onChange: (index: number) => void;
  onPreview: (index: number) => void;
};

const AUTO_SPEED = 0.00115;

export class OrbitalPicker {
  selectedIndex = 0;
  autoPausedByUser = false;
  private readonly surface: HTMLElement;
  private readonly spotlight: HTMLElement;
  private readonly values: readonly CaseItem[];
  private readonly runtimes: LaneRuntime[];
  private readonly lens: LiquidGlassLens;
  private readonly onChange: (index: number) => void;
  private readonly onPreview: (index: number) => void;
  private readonly step: number;
  private readonly abort = new AbortController();
  private visualIndex = 0;
  private angle: number;
  private targetAngle: number | null;
  // Moves the angle to targetAngle; time in ms since settleStart.
  private settle: { next(time: number): { value: number; done: boolean } } | null = null;
  private settleStart = 0;
  private velocity = 0;
  private gesture: Gesture | null = null;
  private lastFrameTime = performance.now();
  private snapAfter = 0;
  private suppressPointerClick = false;
  private autoInViewport = true;
  private renderInViewport = true;
  private frame = 0;
  private settleUntil = performance.now() + 600;
  private geometryDirty = true;
  private measured = false;
  private pendingLightPointer: { clientX: number; clientY: number } | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;

  constructor({ surface, spotlight, values, lanes, lens, onChange, onPreview }: PickerOptions) {
    this.surface = surface;
    this.spotlight = spotlight;
    this.values = values;
    this.runtimes = lanes.map((lane) => ({
      lane,
      nodes: [],
      lensNodes: [],
      decorations: [],
      ringKey: "",
      frame: null,
      position: {},
      baseSize: 0,
      decorationSize: 0,
    }));
    this.lens = lens;
    this.onChange = onChange;
    this.onPreview = onPreview;
    this.step = (Math.PI * 2) / values.length;
    this.angle = this.angleForIndex(0);
    this.targetAngle = this.angle;

    this.mount();
    this.bind();
    this.update();
    this.wake();
  }

  private get autoSpeed(): number {
    return prefersReducedMotion() ? 0 : AUTO_SPEED;
  }

  dispose(): void {
    this.disposed = true;
    this.abort.abort();
    this.resizeObserver?.disconnect();
    this.suspendRendering();
    this.runtimes.forEach(({ lane }) => {
      lane.root.replaceChildren();
      lane.lensRoot.replaceChildren();
    });
  }

  private mount(): void {
    this.runtimes.forEach((runtime) => {
      const { lane } = runtime;
      lane.root.replaceChildren();
      lane.lensRoot.replaceChildren();
      runtime.nodes = [];
      runtime.lensNodes = [];
      runtime.decorations = [];

      this.values.forEach((value, index) => {
        const node = lane.renderItem(value, index);
        node.addEventListener("click", () => this.select(index), { signal: this.abort.signal });
        lane.root.append(node);
        runtime.nodes.push(node);

        const lensNode = lane.renderLensItem(value, index);
        lane.lensRoot.append(lensNode);
        runtime.lensNodes.push(lensNode);
      });

      lane.decorations.forEach((decoration) => {
        const node = createOrbitDecorationNode(decoration);
        lane.root.append(node);
        const lensNode = createOrbitDecorationNode(decoration, { lens: true });
        lane.lensRoot.append(lensNode);
        runtime.decorations.push({ node, lensNode, offset: decoration.offset });
      });
    });
  }

  private bind(): void {
    const { signal } = this.abort;
    const surface = this.surface;

    surface.addEventListener("pointerdown", (event) => this.onPointerDown(event), { signal });
    surface.addEventListener(
      "pointermove",
      (event) => {
        this.pendingLightPointer = { clientX: event.clientX, clientY: event.clientY };
        this.wake();
      },
      { signal },
    );
    window.addEventListener("pointermove", (event) => this.onPointerMove(event), { passive: false, signal });
    window.addEventListener("pointerup", (event) => this.onPointerUp(event), { signal });
    window.addEventListener(
      "pointercancel",
      (event) => {
        if (event.pointerId === this.gesture?.pointerId) this.cancelGesture();
      },
      { signal },
    );
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (event.pointerType === "touch" && !event.isPrimary) this.cancelGesture();
      },
      { signal },
    );
    surface.addEventListener(
      "lostpointercapture",
      (event) => {
        // Ignore a child handing its implicit touch capture to the shared surface.
        if (event.target === surface && event.pointerId === this.gesture?.pointerId) this.cancelGesture();
      },
      { signal },
    );
    window.addEventListener("blur", () => this.cancelGesture(), { signal });
    window.addEventListener(
      "resize",
      () => {
        this.cancelGesture();
        this.markGeometryDirty();
      },
      { signal },
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) this.suspendRendering();
        else this.markGeometryDirty();
      },
      { signal },
    );
    void document.fonts?.ready.then(() => {
      if (!this.disposed) this.markGeometryDirty();
    });
    if (typeof ResizeObserver === "function") {
      // Cached rects are re-read only when one of these boxes changes size.
      const geometryObserver = new ResizeObserver(() => this.markGeometryDirty());
      [surface, this.lens.root, this.spotlight, ...this.runtimes.map(({ lane }) => lane.root)].forEach((element) =>
        geometryObserver.observe(element),
      );
      this.resizeObserver = geometryObserver;
    }
    surface.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    surface.addEventListener(
      "click",
      (event) => {
        // Block the click generated after a swipe, including swipes over the CTA.
        // A new pointerdown clears suppression; keyboard activation stays available.
        if (!this.suppressPointerClick || event.detail === 0) return;
        event.preventDefault();
        event.stopPropagation();
      },
      { capture: true, signal },
    );
    surface.addEventListener(
      "pointerleave",
      () => {
        this.pendingLightPointer = null;
        this.lens.resetPointer();
      },
      { signal },
    );
    surface.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey || this.gesture || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

        event.preventDefault();
        this.pauseAutoByUser();
        const deltaUnit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        const delta = -event.deltaX * deltaUnit * 0.00045;
        this.targetAngle = null;
        this.angle += delta;
        this.velocity = clamp(this.velocity + delta * 0.16, -0.032, 0.032);
        this.snapAfter = performance.now() + 280;
        this.wake();
      },
      { passive: false, signal },
    );
    surface.addEventListener(
      "keydown",
      (event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        const target = event.target;
        if (!(target instanceof Node)) return;
        const runtime = this.runtimes.find(({ lane }) => lane.root.contains(target));
        if (!runtime) return;

        event.preventDefault();
        const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
        const currentIndex = this.targetAngle === null ? this.nearestIndex() : this.selectedIndex;
        const nextIndex = (currentIndex + direction + this.values.length) % this.values.length;
        this.select(nextIndex);
        requestAnimationFrame(() => runtime.nodes[nextIndex]?.focus({ preventScroll: true }));
      },
      { signal },
    );
  }

  private angleForIndex(index: number): number {
    return -index * this.step;
  }

  nearestIndex(angle = this.angle): number {
    let active = 0;
    let best = Infinity;

    this.values.forEach((_, index) => {
      const distance = Math.abs(normalizeAngle(angle + index * this.step));
      if (distance < best) {
        best = distance;
        active = index;
      }
    });

    return active;
  }

  /** `velocity` is the angle speed it starts with, radians per second (a swipe or a throw). */
  select(index: number, { immediate = false, velocity = 0 }: { immediate?: boolean; velocity?: number } = {}): void {
    this.pauseAutoByUser();
    const target = nearestEquivalentAngle(this.angleForIndex(index), this.angle);
    this.velocity = 0;
    this.snapAfter = 0;
    this.commit(index);

    if (immediate || prefersReducedMotion()) {
      this.angle = target;
      this.targetAngle = null;
      if (this.canRender()) this.update();
      this.wake();
      return;
    }

    this.targetAngle = target;
    this.settle = spring({
      keyframes: [this.angle, target],
      velocity,
      ...motionSpring("orbit", { ms: 560, bounce: 0.2 }),
      restDelta: 0.0005,
      restSpeed: 0.005,
    });
    this.settleStart = performance.now();
    this.wake();
  }

  // velocity is per frame at 60 fps; the spring takes it per second.
  private snapToNearest(): void {
    this.select(this.nearestIndex(), { velocity: this.velocity * 60 });
  }

  pauseAutoByUser(): void {
    this.autoPausedByUser = true;
  }

  setAutoInViewport(isVisible: boolean): void {
    this.autoInViewport = isVisible;
    if (!isVisible) this.autoPausedByUser = false;
    this.wake();
  }

  private canRender(): boolean {
    return this.renderInViewport && !document.hidden && !caseBridge.dialog()?.isOpen();
  }

  suspendRendering(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pendingLightPointer = null;
  }

  setRenderInViewport(isVisible: boolean): void {
    this.renderInViewport = isVisible;
    if (isVisible) this.markGeometryDirty();
    else this.suspendRendering();
  }

  wake(): void {
    this.settleUntil = performance.now() + (prefersReducedMotion() ? 0 : 600);
    if (this.disposed || !this.canRender() || this.frame) return;
    this.lastFrameTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private commit(index: number): void {
    if (index === this.selectedIndex) return;
    this.selectedIndex = index;
    this.onChange(index);
    // The spotlight text changed; re-read on the next frame (no wake: may run inside a frame).
    this.geometryDirty = true;
  }

  /** The system setting just turned reduced motion on: stop at the chosen card at once. */
  applyReducedMotion(): void {
    this.cancelGesture();
    const index = this.targetAngle !== null ? this.selectedIndex : this.nearestIndex();
    this.angle = nearestEquivalentAngle(this.angleForIndex(index), this.angle);
    this.targetAngle = null;
    this.velocity = 0;
    this.snapAfter = 0;
    this.commit(index);
    this.wake();
  }

  private nodeAtPointer(event: PointerEvent): number | null {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest("[data-spotlight], a, button:not(.orbit-node)")) return null;

    const directNode = target.closest<HTMLElement>(".orbit-node");
    const hitSlop = event.pointerType === "touch" ? 12 : 3;
    const node =
      this.runtimes
        .flatMap(({ nodes }) => nodes)
        .filter((candidate) => {
          const rect = candidate.getBoundingClientRect();
          const opacity = Number.parseFloat(getComputedStyle(candidate).opacity);

          return (
            opacity > 0.35 &&
            rect.width > 0 &&
            rect.height > 0 &&
            event.clientX >= rect.left - hitSlop &&
            event.clientX <= rect.right + hitSlop &&
            event.clientY >= rect.top - hitSlop &&
            event.clientY <= rect.bottom + hitSlop
          );
        })
        .sort((first, second) => {
          const firstRect = first.getBoundingClientRect();
          const secondRect = second.getBoundingClientRect();
          const firstDistance = Math.hypot(
            event.clientX - (firstRect.left + firstRect.width / 2),
            event.clientY - (firstRect.top + firstRect.height / 2),
          );
          const secondDistance = Math.hypot(
            event.clientX - (secondRect.left + secondRect.width / 2),
            event.clientY - (secondRect.top + secondRect.height / 2),
          );

          return firstDistance - secondDistance;
        })[0] ?? (directNode && this.surface.contains(directNode) ? directNode : null);

    return node ? Number(node.dataset.index) : null;
  }

  private onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this.gesture) return;

    this.suppressPointerClick = false;
    const target = event.target instanceof Element ? event.target : null;
    this.gesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startAngle: this.angle,
      startIndex: this.targetAngle === null ? this.nearestIndex() : this.selectedIndex,
      pixelsPerStep: clamp(this.surface.clientWidth * 0.24, 88, 160),
      tapIndex: this.nodeAtPointer(event),
      allowVertical: Boolean(target?.closest(".orbit-lane")),
      axis: null,
      speed: 0,
      lastAngle: this.angle,
      lastTime: event.timeStamp,
    };
  }

  private onPointerMove(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    if (!gesture.axis) {
      if (Math.hypot(deltaX, deltaY) < 10) return;
      this.suppressPointerClick = true;
      const vertical = Math.abs(deltaY) > Math.abs(deltaX);
      // The side lanes own vertical swipes; the middle still scrolls the page.
      if (vertical && !gesture.allowVertical) {
        this.resetGesture();
        return;
      }
      gesture.axis = vertical ? "y" : "x";
      this.pauseAutoByUser();
      this.targetAngle = null;
      this.velocity = 0;
      this.snapAfter = 0;
      this.surface.setPointerCapture(event.pointerId);
    }

    if (event.cancelable) event.preventDefault();
    // One gesture previews at most one neighbouring case, with no release inertia.
    const delta = gesture.axis === "y" ? deltaY : deltaX;
    this.angle = gesture.startAngle + clamp(delta / gesture.pixelsPerStep, -1, 1) * this.step;
    const elapsed = event.timeStamp - gesture.lastTime;
    if (elapsed > 0) {
      gesture.speed = ((this.angle - gesture.lastAngle) / elapsed) * 1000;
      gesture.lastAngle = this.angle;
      gesture.lastTime = event.timeStamp;
    }
    this.wake();
  }

  private resetGesture(): Gesture | null {
    const gesture = this.gesture;
    this.gesture = null;
    if (gesture && this.surface.hasPointerCapture(gesture.pointerId)) {
      this.surface.releasePointerCapture(gesture.pointerId);
    }
    return gesture;
  }

  cancelGesture(): void {
    const gesture = this.resetGesture();
    if (!gesture) return;
    this.suppressPointerClick = true;
    if (gesture.axis) this.select(gesture.startIndex);
  }

  private onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== this.gesture?.pointerId) return;
    const gesture = this.resetGesture();
    if (!gesture) return;

    if (gesture.axis) {
      const delta = gesture.axis === "y" ? event.clientY - gesture.startY : event.clientX - gesture.startX;
      const threshold = Math.max(32, gesture.pixelsPerStep * 0.28);
      const direction = Math.abs(delta) >= threshold ? (delta < 0 ? 1 : -1) : 0;
      // A finger that stopped before lifting hands over no speed.
      const velocity = event.timeStamp - gesture.lastTime > 80 ? 0 : gesture.speed;
      this.select((gesture.startIndex + direction + this.values.length) % this.values.length, { velocity });
    } else if (gesture.tapIndex !== null && Number.isInteger(gesture.tapIndex)) {
      this.suppressPointerClick = true;
      this.select(gesture.tapIndex);
    }
  }

  private updateRing(runtime: LaneRuntime): void {
    const { lane, position } = runtime;
    if (!lane.ringPath) return;

    const geometryKey = `${window.innerWidth}:${position.centerDrop}:${position.focusX}`;
    if (runtime.ringKey === geometryKey) return;

    // Trace the visible half of the actual card route, including the pull
    // toward the glass slot. Rebuild only when the layout changes.
    const points = Array.from({ length: 181 }, (_, index) => {
      const baseAngle = -Math.PI / 2 + (index / 180) * Math.PI;
      const angle = lane.mirror ? Math.PI - baseAngle : baseAngle;
      const { x, y } = getOrbitPosition(angle, lane.id, position);
      return `${index === 0 ? "M" : "L"}${x.toFixed(3)},${y.toFixed(3)}`;
    });
    lane.ringPath.setAttribute("d", points.join(" "));
    runtime.ringKey = geometryKey;
  }

  private markGeometryDirty(): void {
    this.geometryDirty = true;
    this.wake();
  }

  // Read layout once per change, not per frame. All rects come from one read and
  // are only compared with each other, so page scroll and the reveal shift cancel out.
  private measureGeometry(): void {
    this.geometryDirty = false;
    this.measured = true;
    const lensFrame = this.lens.readFrame();
    this.runtimes.forEach((runtime) => {
      const { lane } = runtime;
      const frame = lensFrame ? this.lens.readLane(lane.root, lensFrame) : null;
      const rect = frame?.laneRect ?? lane.root.getBoundingClientRect();
      const sizes = { laneWidth: rect.width, laneHeight: rect.height };
      runtime.frame = frame;
      runtime.baseSize = runtime.nodes[0]?.offsetHeight || 0;
      runtime.decorationSize = runtime.decorations[0]?.node.offsetHeight || 0;
      runtime.position = frame
        ? {
            centerDrop:
              ((frame.lensRect.top + frame.lensRect.height / 2 - (frame.laneRect.top + frame.laneRect.height / 2)) /
                frame.laneRect.height) *
              100,
            focusX: ((frame.slotCenter - frame.laneRect.left) / frame.laneRect.width) * 100,
            ...sizes,
          }
        : { centerDrop: null, focusX: undefined, ...sizes };
    });
  }

  private update(): void {
    this.lens.reduceMotion = prefersReducedMotion();
    const nextVisualIndex = this.nearestIndex();
    if (this.geometryDirty || !this.measured) this.measureGeometry();
    if (nextVisualIndex !== this.visualIndex) {
      this.visualIndex = nextVisualIndex;
      this.onPreview(nextVisualIndex);
      this.geometryDirty = true;
    }
    this.runtimes.forEach((runtime) => this.updateRing(runtime));

    this.runtimes.forEach(({ lane, nodes, lensNodes, decorations, frame, position, baseSize, decorationSize }) => {
      nodes.forEach((node, index) => {
        const orbitAngle = lane.mirror ? Math.PI - (this.angle + index * this.step) : this.angle + index * this.step;
        const isActive = index === nextVisualIndex;
        const state = setNodePosition(node, orbitAngle, lane.id, position);
        this.lens.maskSourceNode(node, state, frame, baseSize);
        node.classList.toggle("is-active", isActive);
        node.setAttribute("aria-pressed", String(isActive));
        node.tabIndex = isActive ? 0 : -1;
        const lensNode = lensNodes[index];
        if (lensNode) this.lens.syncNode(lensNode, state, frame, isActive, baseSize);
      });

      decorations.forEach(({ node, lensNode, offset }) => {
        // A fixed half-step offset keeps each icon in the same gap as the cards rotate.
        const decorationAngle = this.angle + offset;
        const orbitAngle = lane.mirror ? Math.PI - decorationAngle : decorationAngle;
        const state = setNodePosition(node, orbitAngle, lane.id, position);
        this.lens.maskSourceNode(node, state, frame, decorationSize);
        this.lens.syncNode(lensNode, state, frame, false);
      });
    });
  }

  private tick = (now: number): void => {
    this.frame = 0;
    if (!this.canRender()) return;
    const reduceMotion = prefersReducedMotion();
    const previousAngle = this.angle;
    const delta = Math.min(2, (now - this.lastFrameTime) / 16.67 || 1);
    // A finger on the orbit holds the spring where it is; it goes on from there on release.
    if (this.gesture) this.settleStart += now - this.lastFrameTime;
    this.lastFrameTime = now;
    const autoSpeed = this.autoSpeed;

    if (!this.gesture) {
      if (this.targetAngle !== null) {
        const state = this.settle?.next(Math.max(0, now - this.settleStart));
        this.angle = state?.value ?? this.targetAngle;

        if (!state || state.done) {
          this.angle = this.targetAngle;
          this.targetAngle = null;
          this.settle = null;
          this.velocity = 0;
          this.commit(this.nearestIndex());
        }
      } else if (this.snapAfter && now > this.snapAfter && Math.abs(this.velocity) < 0.018) {
        this.snapAfter = 0;
        this.snapToNearest();
      } else if (!reduceMotion && Math.abs(this.velocity) > 0.0006) {
        this.angle += this.velocity * delta;
        this.velocity *= Math.pow(0.84, delta);
      } else if (autoSpeed && this.autoInViewport && !this.autoPausedByUser) {
        this.angle += autoSpeed * delta;
        this.velocity = 0;
      } else if (this.snapAfter && now > this.snapAfter) {
        this.snapAfter = 0;
        this.snapToNearest();
      }
    }

    if (this.angle !== previousAngle || this.gesture) this.settleUntil = now + (reduceMotion ? 0 : 600);
    this.update();
    if (this.pendingLightPointer) {
      this.lens.trackPointer(this.pendingLightPointer);
      this.pendingLightPointer = null;
    }
    const hasMotion =
      Boolean(this.gesture) ||
      this.targetAngle !== null ||
      Boolean(this.snapAfter) ||
      Math.abs(this.velocity) > 0.0006 ||
      Boolean(autoSpeed && this.autoInViewport && !this.autoPausedByUser);
    if (hasMotion || now < this.settleUntil) {
      this.frame = requestAnimationFrame(this.tick);
    }
  };
}
