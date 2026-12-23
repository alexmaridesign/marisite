"use client";

import { useEffect, useRef } from "react";
import { motionMs } from "@/lib/motion-tokens";
import { SKETCHBOOK_PAGES, type SketchbookPage } from "./pages";

type Point = [number, number];
type Fold = { side: "top" | "bottom"; w: number; h: number };
type Outline = { points: Point[]; fold?: Fold };
type TornOptions = {
  rough?: number;
  wave?: number;
  steps?: number;
  corner?: "top" | "bottom" | null;
  cornerSize?: number;
  bite?: boolean;
  biteDepth?: number;
  dogEar?: "top" | "bottom" | null;
};
type WearOptions = TornOptions & { creases: number; blotches?: number };
type WearKind = "crumpled" | "torn" | "corner" | "bite" | "dogEar";
type BookPage = { type: "cover" } | { type: "intro" } | { type: "end" } | SketchbookPage;

const SKETCHBOOK_PAPERS = ["#f6f1e3", "#f6f1e3", "#f3ead9", "#f7dfe3", "#e3ecd9", "#dfe7f2", "#f6ecc4"];
const SKETCHBOOK_SHEETS = ["#f6f1e3", "#f2c6d0", "#cfe2c5", "#c9d7ec", "#f2e0a0", "#efe6d2", "#e7c9ea", "#fbf7ee"];
// Loose drawings stuffed between the pages, like on the photo of the closed notebook:
// only their torn edges show above, below and beside the page block.
const SKETCHBOOK_STUFFING = [
  "/assets/sketchbook/sketch-09-picnic.webp",
  "/assets/sketchbook/sketch-05-sea-rocks.webp",
  "/assets/sketchbook/sketch-17-book-stack.webp",
  "/assets/sketchbook/sketch-10-pink-outfit.webp",
];

// Shown at once on arrival; the other drawings load when the notebook is first opened.
const PRELOAD_LEAVES = 3;
const SIDE = -1; // Fore-edge view: before the cover.
const STACK_SHEETS = 8;
// The leaf is about 1.16 times taller than wide, so the fold is mirrored in real proportions.
const LEAF_RATIO = 1.16;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const element = (tag: string, className?: string, html?: string) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html) node.innerHTML = html;
  return node;
};

// Small seeded generator: the book looks the same on every visit.
const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};
type Rand = ReturnType<typeof seeded>;

// Outline of a worn sheet in % of its box. The spine edge (x = 0) stays straight.
// rough: fine jitter of the torn fibres; wave: slow waviness of a crumpled edge;
// steps: how many points per edge (more = finer tears); corner: a corner torn off ("top" / "bottom"),
// cornerSize scales it; bite: a chunk ripped out of the outer edge, biteDepth scales it;
// dogEar: a corner folded over ("top" / "bottom") — cut straight, the flap is drawn separately.
const tornOutline = (
  rand: Rand,
  {
    rough = 0.4,
    wave = 0,
    steps: stepCount,
    corner = null,
    cornerSize = 1,
    bite = false,
    biteDepth = 1,
    dogEar = null,
  }: TornOptions = {},
): Outline => {
  const points: Point[] = [];
  const steps = stepCount ?? (rough > 1 ? 16 : 9);
  const jitter = () => rand() * rough;
  // Two slow sine waves per edge: a crumpled sheet never has a straight line.
  const waviness = () => {
    const [p1, p2, f1, f2] = [rand() * Math.PI * 2, rand() * Math.PI * 2, 0.8 + rand() * 1.6, 2.5 + rand() * 3];
    return (t: number) =>
      (wave * ((Math.sin(p1 + t * f1 * Math.PI * 2) + 1) * 0.6 + (Math.sin(p2 + t * f2 * Math.PI * 2) + 1) * 0.4)) / 2;
  };
  const [topWave, rightWave, bottomWave] = [waviness(), waviness(), waviness()];
  const tear = () => ({ w: (8 + rand() * 12) * cornerSize, h: (6 + rand() * 9) * cornerSize });
  const fold = () => ({ w: 11 + rand() * 9, h: 8 + rand() * 8 });
  const top = corner === "top" ? tear() : dogEar === "top" ? fold() : null;
  const bottom = corner === "bottom" ? tear() : dogEar === "bottom" ? fold() : null;
  const topEnd = 100 - (top?.w ?? 0);
  const bottomEnd = 100 - (bottom?.w ?? 0);
  const rightStart = top?.h ?? 0;
  const rightEnd = 100 - (bottom?.h ?? 0);
  const biteAt = bite ? 22 + rand() * 46 : -1;
  const biteSize = (7 + rand() * 7) * Math.sqrt(biteDepth);
  // A torn-off corner is a ragged diagonal; a folded one is a clean crease.
  const cornerPoints = (from: Point, to: Point, folded: boolean) => {
    const out: Point[] = [];
    for (let i = 1; i < 6; i += 1) {
      const t = i / 6;
      const noise = folded ? 0 : (rand() - 0.5) * 2.4 * cornerSize;
      out.push([from[0] + (to[0] - from[0]) * t + noise, from[1] + (to[1] - from[1]) * t + noise]);
    }
    return out;
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    points.push([topEnd * t, jitter() + topWave(t)]);
  }
  if (top) points.push(...cornerPoints([topEnd, 0], [100, top.h], dogEar === "top"));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = rightStart + (rightEnd - rightStart) * t;
    const inBite = bite && Math.abs(y - biteAt) < biteSize;
    const depth = inBite ? Math.cos(((y - biteAt) / biteSize) * (Math.PI / 2)) * (4 + rand() * 3) * biteDepth : 0;
    const x = 100 - jitter() - rightWave(t) - depth;
    // At a whole corner the top or bottom edge already has the point: a second one would cross it in a loop.
    if ((i === 0 && !top) || (i === steps && !bottom)) continue;
    points.push([x, y]);
  }
  if (bottom) points.push(...cornerPoints([100, rightEnd], [bottomEnd, 100], dogEar === "bottom"));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    points.push([bottomEnd - bottomEnd * t, 100 - jitter() - bottomWave(t)]);
  }
  const outline: Outline = { points: points.map(([x, y]) => [clamp(x, 0, 100), clamp(y, 0, 100)]) };
  if (dogEar) {
    const flap = dogEar === "top" ? top : bottom;
    if (flap) outline.fold = { side: dogEar, ...flap };
  }
  return outline;
};

const clipPath = (points: Point[], mirror = false) =>
  `polygon(${points.map(([x, y]) => `${(mirror ? 100 - x : x).toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`;

// The folded-over corner: the cut-off triangle mirrored across the crease, in % of the leaf.
const foldFlap = ({ side, w, h }: Fold): Point[] => {
  const sy = side === "top" ? 1 : -1;
  const y0 = side === "top" ? 0 : 100;
  const a: Point = [100 - w, y0];
  const b: Point = [100, y0 + sy * h];
  const corner: Point = [100, y0];
  const toUnits = ([x, y]: Point): Point => [x / 100, (y / 100) * LEAF_RATIO];
  const [ax, ay] = toUnits(a);
  const [bx, by] = toUnits(b);
  const [px, py] = toUnits(corner);
  const [dx, dy] = [bx - ax, by - ay];
  const k = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
  const [fx, fy] = [ax + k * dx, ay + k * dy];
  const reflected: Point = [(2 * fx - px) * 100, ((2 * fy - py) / LEAF_RATIO) * 100];
  return [a, b, reflected];
};

// Every page of this old diary is worn its own way, and no two neighbours the same way:
// crumpled (wavy edges, creases), torn (ragged fibres), a corner torn off, a chunk ripped out,
// or a dog-eared corner.
const WEAR: Record<WearKind, (rand: Rand) => WearOptions> = {
  crumpled: (rand) => ({ rough: 0.7, wave: 2.4, steps: 14, creases: 4 + Math.floor(rand() * 3), blotches: 3 }),
  torn: () => ({ rough: 2.6, wave: 0.9, steps: 26, creases: 1 }),
  corner: (rand) => ({
    rough: 1.4,
    wave: 1.1,
    steps: 18,
    corner: rand() < 0.5 ? "top" : "bottom",
    cornerSize: 1.6,
    creases: 2,
  }),
  bite: () => ({ rough: 1.2, wave: 1, steps: 18, bite: true, biteDepth: 1.6, creases: 1 }),
  dogEar: (rand) => ({ rough: 0.9, wave: 1.3, steps: 14, dogEar: rand() < 0.6 ? "top" : "bottom", creases: 2 }),
};
const WEAR_KINDS = Object.keys(WEAR) as WearKind[];

// Creases and soft rubbed patches over the paper (and over the drawing, as on a real worn page).
const creaseLayers = (rand: Rand, creases: number, blotches = 0) => {
  const layers: string[] = [];
  for (let i = 0; i < creases; i += 1) {
    const angle = Math.round(rand() * 180);
    const at = 15 + rand() * 70;
    const dark = (0.05 + rand() * 0.06).toFixed(3);
    const light = (0.1 + rand() * 0.1).toFixed(3);
    layers.push(
      `linear-gradient(${angle}deg, transparent ${(at - 1.4).toFixed(1)}%, rgba(61, 58, 51, ${dark}) ${at.toFixed(1)}%, rgba(255, 255, 255, ${light}) ${(at + 0.5).toFixed(1)}%, transparent ${(at + 1.8).toFixed(1)}%)`,
    );
  }
  for (let i = 0; i < blotches; i += 1) {
    layers.push(
      `radial-gradient(ellipse at ${Math.round(rand() * 100)}% ${Math.round(rand() * 100)}%, rgba(61, 58, 51, 0.07), transparent ${Math.round(18 + rand() * 18)}%)`,
    );
  }
  return layers.join(", ");
};

// side: where the sheets lie; on the left everything is mirrored, the spine is on their right.
const buildStack = (stack: HTMLElement, seed: number, side: "left" | "right") => {
  const mirror = side === "left";
  const rand = seeded(seed);
  const sheets = Array.from({ length: STACK_SHEETS }, (_, index) => {
    const sheet = element("i", "book-sheet");
    const cornerRoll = rand();
    const outline = tornOutline(rand, {
      rough: 1 + rand() * 1.6,
      corner: cornerRoll < 0.25 ? "top" : cornerRoll < 0.5 ? "bottom" : null,
    });
    sheet.style.setProperty("--sheet-clip", clipPath(outline.points, mirror));
    sheet.style.setProperty("--sheet-color", SKETCHBOOK_SHEETS[(index + seed) % SKETCHBOOK_SHEETS.length] ?? "");
    // Every other sheet is a drawing; a random patch of it shows where it sticks out.
    if (index % 2 === 0) {
      const drawing = SKETCHBOOK_STUFFING[(index / 2 + seed) % SKETCHBOOK_STUFFING.length] ?? "";
      sheet.style.setProperty("--sheet-image", `url("${drawing}")`);
      sheet.style.setProperty("--sheet-focus", `${Math.round(rand() * 100)}% ${Math.round(rand() * 100)}%`);
    }
    // Negative insets push the sheet out past the page block, as far as on the photo.
    // Drawings stick out further than plain paper, so a plain sheet never hides them.
    const reach = index % 2 === 0 ? 1 : 0.45;
    sheet.style.setProperty("--sheet-top", `${(-1.5 - (2 + rand() * 5) * reach).toFixed(2)}%`);
    sheet.style.setProperty(`--sheet-${side}`, `${(-1 - (1.5 + rand() * 5) * reach).toFixed(2)}%`);
    sheet.style.setProperty("--sheet-bottom", `${(-1.2 - (1.5 + rand() * 4) * reach).toFixed(2)}%`);
    sheet.style.setProperty("--sheet-tilt", `${((rand() - 0.5) * (mirror ? -2.6 : 2.6)).toFixed(2)}deg`);
    return sheet;
  });
  stack.replaceChildren(...sheets);
};

const renderPage = (face: HTMLElement, page: BookPage | null) => {
  if (!page) return;
  if ("type" in page) {
    if (page.type === "cover") {
      face.classList.add("book-face--cover");
    } else if (page.type === "intro") {
      face.classList.add("book-face--inside");
      // The elastic band from the front of the cover, seen from inside: it runs top to bottom.
      face.append(element("span", "book-elastic"));
      face.append(
        element(
          "div",
          "book-note",
          "<strong>Рисую для&nbsp;брендов и&nbsp;для&nbsp;себя</strong><p>Здесь наброски, персонажи и&nbsp;иллюстрации разных лет. Листайте по&nbsp;клику, стрелками или свайпом.</p>",
        ),
      );
    } else {
      face.append(
        element(
          "div",
          "book-note",
          '<strong>Нужна иллюстрация или персонаж?</strong><p>Расскажите о&nbsp;задаче&nbsp;— нарисую под&nbsp;ваш бренд.</p><a class="process-button process-button--primary" href="/#brief-illustrations"><span>Заполнить бриф</span></a>',
        ),
      );
    }
    return;
  }
  const image = document.createElement("img");
  image.alt = page.alt;
  image.decoding = "async";
  image.draggable = false;
  image.dataset.src = page.src;
  if (page.fit) image.dataset.fit = page.fit;
  face.append(image);
};

// A stuffed notebook that turns from its fore-edge to its cover, opens and pages through the drawings.
// The DOM of leaves and loose sheets is built imperatively: per-leaf random wear, clip paths and
// CSS-transition-driven turns are not a Motion fit, and React would only get in their way.
export function Sketchbook() {
  const bookRef = useRef<HTMLDivElement>(null);
  const leavesRef = useRef<HTMLDivElement>(null);
  const stackRightRef = useRef<HTMLDivElement>(null);
  const stackLeftRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const book = bookRef.current;
    const leavesRoot = leavesRef.current;
    const stackRight = stackRightRef.current;
    const stackLeft = stackLeftRef.current;
    const prevButton = prevRef.current;
    const nextButton = nextRef.current;
    const counter = counterRef.current;
    const turnBox = book?.querySelector<HTMLElement>(".book-turn");
    if (!book || !leavesRoot || !stackRight || !stackLeft || !prevButton || !nextButton || !counter || !turnBox) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const abort = new AbortController();
    const { signal } = abort;
    const timers = new Set<number>();
    const later = (callback: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        callback();
      }, ms);
      timers.add(id);
    };

    let leaves: HTMLElement[] = [];
    let flipped = SIDE;
    let maxFlipped = 0;
    let liftSerial = 0;
    let openSerial = 0;
    let turnTimer = 0;
    let lastWear = "";

    const wearLeaf = (leaf: HTMLElement, index: number) => {
      const rand = seeded(index * 7919 + 13);
      const choices = WEAR_KINDS.filter((kind) => kind !== lastWear);
      const kind = choices[Math.floor(rand() * choices.length)] ?? "torn";
      lastWear = kind;
      const wear = WEAR[kind](rand);
      const outline = tornOutline(rand, wear);
      leaf.dataset.wear = kind;
      leaf.style.setProperty("--leaf-clip", clipPath(outline.points));
      leaf.style.setProperty("--leaf-clip-back", clipPath(outline.points, true));
      leaf.style.setProperty("--leaf-creases", creaseLayers(rand, wear.creases, wear.blotches));
      leaf.style.setProperty("--leaf-tilt", `${((rand() - 0.5) * 0.9).toFixed(2)}deg`);
      leaf.style.setProperty("--leaf-width", (1 - rand() * 0.035).toFixed(3));
      leaf.style.setProperty("--leaf-top", `${(rand() * 1.2).toFixed(2)}%`);
      leaf.style.setProperty("--leaf-bottom", `${(rand() * 1.2).toFixed(2)}%`);
      leaf.style.setProperty("--leaf-paper", SKETCHBOOK_PAPERS[Math.floor(rand() * SKETCHBOOK_PAPERS.length)] ?? "");
      if (outline.fold) {
        const flap = foldFlap(outline.fold);
        leaf.querySelectorAll(".book-face").forEach((face) => {
          const node = element("span", "book-fold");
          node.style.setProperty("--fold-clip", clipPath(flap, face.classList.contains("book-face--back")));
          face.append(node);
        });
      }
    };

    // The edges of buried pages stick out from under the open one, so a drawing that loads during
    // a turn flashes there. Hence all of them load as soon as the notebook starts to open.
    const loadImages = () => {
      leaves.forEach((leaf, index) => {
        if (flipped === SIDE && index > PRELOAD_LEAVES) return;
        leaf.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((image) => {
          image.src = image.dataset.src ?? "";
          const show = () => image.classList.add("is-ready");
          image.decode().then(show, show);
          delete image.dataset.src;
        });
      });
    };

    // The turn length lives in CSS (--motion-page, longer on phones).
    const pageTurnMs = () => motionMs("--motion-page", 900, book);
    const turnMs = () => motionMs("--motion-turn", 1000, book);

    // Turned leaves pile up on the left, unturned ones on the right; both loose-sheet stacks lie under them.
    const settle = (leaf: HTMLElement, index: number) => {
      leaf.style.zIndex = String(10 + 2 * (index < flipped ? index : leaves.length - index));
    };

    const sync = (movedIndex = -1) => {
      const serial = ++liftSerial;
      leaves.forEach((leaf, index) => {
        leaf.classList.toggle("is-flipped", index < flipped);
        if (index === movedIndex) {
          // Keep the turning leaf above both stacks until it lands.
          leaf.style.zIndex = String(1000 + (serial % 1000));
          // The loose sheets on the left turn over together with the first page, right under it.
          const carriesSheets = index === 1;
          if (carriesSheets) stackLeft.classList.add("is-lifted");
          const land = () => {
            if (leaf.dataset.lift !== String(serial)) return;
            delete leaf.dataset.lift;
            settle(leaf, index);
            if (carriesSheets) stackLeft.classList.remove("is-lifted");
          };
          leaf.dataset.lift = String(serial);
          if (reduceMotion) land();
          else later(land, pageTurnMs() + 40);
        } else if (!leaf.dataset.lift || reduceMotion) {
          settle(leaf, index);
        }
        // Faces of buried leaves stay out of the tab order and the accessibility tree.
        leaf.inert = index !== flipped && index !== flipped - 1;
      });
      stackLeft.classList.toggle("is-flipped", flipped > 1);
      book.classList.toggle("is-side", flipped === SIDE);
      book.classList.toggle("is-closed", flipped <= 0);
      book.classList.toggle("is-open", flipped > 0);
      prevButton.disabled = flipped === SIDE;
      nextButton.disabled = flipped === maxFlipped;
      counter.textContent = flipped === SIDE ? "Блокнот" : flipped === 0 ? "Обложка" : `${flipped} / ${maxFlipped}`;
      loadImages();
    };

    // Turning the notebook between its fore-edge and its cover.
    const endTurn = () => {
      clearTimeout(turnTimer);
      book.classList.remove("is-turning");
    };
    const turn = () => {
      book.classList.add("is-turning");
      clearTimeout(turnTimer);
      // The transition's own end is the signal; the timer only covers a transition that never ran.
      turnTimer = window.setTimeout(endTurn, reduceMotion ? 0 : turnMs() + 600);
    };
    turnBox.addEventListener(
      "transitionend",
      (event) => {
        if (event.target === turnBox && event.propertyName === "transform") endTurn();
      },
      { signal },
    );

    const go = (direction: number) => {
      const serial = ++openSerial;
      const next = clamp(flipped + direction, SIDE, maxFlipped);
      if (next === flipped) return;
      if (flipped === SIDE || next === SIDE) {
        const opening = next > flipped;
        flipped = next;
        turn();
        sync();
        // The first opening carries on by itself: fore-edge, cover, first pages.
        if (opening) {
          later(
            () => {
              if (serial === openSerial && flipped === 0) go(1);
            },
            reduceMotion ? 0 : turnMs() + 380,
          );
        }
        return;
      }
      const movedIndex = direction > 0 ? flipped : next;
      flipped = next;
      sync(movedIndex);
    };

    const build = () => {
      const pages: (BookPage | null)[] = [{ type: "cover" }, { type: "intro" }, ...SKETCHBOOK_PAGES];
      // The closing note must land on a right-hand page of the spread.
      if (pages.length % 2) pages.push(null);
      pages.push({ type: "end" });

      const sheets = pages.reduce<[BookPage | null, BookPage | null][]>((list, page, index) => {
        if (index % 2 === 0) list.push([page, pages[index + 1] ?? null]);
        return list;
      }, []);

      lastWear = "";
      leaves = sheets.map(([front, back], index) => {
        const leaf = element("div", `book-leaf${index === 0 ? " book-leaf--cover" : ""}`);
        const frontFace = element("div", "book-face book-face--front");
        const backFace = element("div", "book-face book-face--back");
        renderPage(frontFace, front);
        renderPage(backFace, back);
        leaf.append(frontFace, backFace);
        if (index > 0) wearLeaf(leaf, index);
        return leaf;
      });
      leavesRoot.replaceChildren(...leaves);
      buildStack(stackRight, 3, "right");
      buildStack(stackLeft, 5, "left");
      openSerial += 1;
      flipped = SIDE;
      maxFlipped = leaves.length - 1;
      sync();
    };

    let pointerStart: { x: number; y: number } | null = null;
    let swiped = false;
    const isControl = (event: Event) => event.target instanceof Element && event.target.closest("a, button");
    book.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        pointerStart = { x: event.clientX, y: event.clientY };
        swiped = false;
      },
      { signal },
    );
    book.addEventListener(
      "pointerup",
      (event) => {
        const start = pointerStart;
        pointerStart = null;
        if (!start || isControl(event)) return;
        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;
        // A horizontal drag turns the page; touch swipes never produce a click.
        if (Math.abs(deltaX) < 28 || Math.abs(deltaX) < Math.abs(deltaY)) return;
        swiped = true;
        go(deltaX < 0 ? 1 : -1);
      },
      { signal },
    );
    book.addEventListener(
      "pointercancel",
      () => {
        pointerStart = null;
      },
      { signal },
    );
    book.addEventListener(
      "click",
      (event) => {
        if (isControl(event)) return;
        if (swiped) {
          swiped = false;
          return;
        }
        if (event.detail === 0) return;
        if (flipped <= 0) {
          go(1);
          return;
        }
        // The footprint is the right-hand page: its left edge is the spine of the open spread.
        const rect = book.getBoundingClientRect();
        go(event.clientX > rect.left ? 1 : -1);
      },
      { signal },
    );
    book.addEventListener(
      "keydown",
      (event) => {
        if (event.target !== book) return;
        if (event.key === "ArrowRight" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          go(1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(-1);
        }
      },
      { signal },
    );
    prevButton.addEventListener("click", () => go(-1), { signal });
    nextButton.addEventListener("click", () => go(1), { signal });
    build();

    return () => {
      abort.abort();
      timers.forEach((id) => clearTimeout(id));
      clearTimeout(turnTimer);
      leavesRoot.replaceChildren();
      stackRight.replaceChildren();
      stackLeft.replaceChildren();
    };
  }, []);

  return (
    <>
      <div className="book-stage">
        <div
          className="book is-side is-closed"
          data-book=""
          ref={bookRef}
          tabIndex={0}
          role="group"
          aria-roledescription="блокнот"
          aria-label="Скетчбук Мари: листайте стрелками влево и вправо"
        >
          <div className="book-turn">
            <div className="book-body">
              <img
                className="book-photo"
                src="/assets/sketchbook/book-front.webp"
                alt=""
                width="570"
                height="816"
                decoding="async"
                draggable="false"
              />
              <div className="book-board" aria-hidden="true" />
              <div
                className="book-stack book-stack--right"
                data-book-stack="right"
                ref={stackRightRef}
                aria-hidden="true"
              />
              <span className="book-ribbon" aria-hidden="true" />
              <div className="book-leaves" data-book-leaves="" ref={leavesRef} />
              <div
                className="book-stack book-stack--left"
                data-book-stack="left"
                ref={stackLeftRef}
                aria-hidden="true"
              />
            </div>
            <img
              className="book-side"
              src="/assets/sketchbook/book-side.webp"
              alt=""
              width="252"
              height="810"
              decoding="async"
              draggable="false"
            />
          </div>
        </div>
      </div>

      <div className="book-controls" role="group" aria-label="Листать скетчбук">
        <button className="book-arrow" type="button" aria-label="Предыдущая страница" data-book-prev="" ref={prevRef}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span className="book-counter" aria-live="polite" data-book-counter="" ref={counterRef}>
          Блокнот
        </span>
        <button className="book-arrow" type="button" aria-label="Следующая страница" data-book-next="" ref={nextRef}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </>
  );
}
