import type { CSSProperties, ReactNode } from "react";

// The case is an artboard: every item keeps the coordinates of the Figma frame
// «Meren Coffee · история проекта» (d, 1440 wide) and has its own place on a phone (m, 375 wide).
// Desktop y counts from the top of the whole frame, phone y — from the top of the block.
type Coords = readonly [x: number, y: number, width?: number, height?: number];
type Size = readonly [desktop: number, phone: number];
type Place = { d: Coords; m: Coords };

// How an item moves. The item itself keeps its place from the layout; the motion runs on the layer
// inside it, so at rest the page is the Figma frame. See MerenMotion.tsx and meren-case.css.
export type Enter = "rise" | "text" | "left" | "right" | "pop" | "drop" | "deal" | "draw";
type Moving = {
  /** Comes in when scrolled into view. */
  enter?: Enter;
  /** Comes in with the first screen: plain CSS, so it runs before the scripts. */
  intro?: "rise" | "left" | "pop";
  /** Its turn in the group, in --motion-stagger steps. */
  step?: number;
  /** Endless quiet motion. */
  loop?: "glint" | "sway" | "float";
  /** Drifts against the scroll by this many layout pixels. */
  drift?: number;
};
const layerProps = ({ enter, intro, step = 0 }: Moving) => ({
  "data-enter": enter,
  "data-intro": intro,
  "data-step": step || undefined,
  style: intro && css({ "--step": step }),
});
const itemProps = ({ loop, drift }: Moving) => ({ "data-loop": loop, "data-drift": drift });

const placeVars = ({ d, m }: Place) => ({
  "--x": d[0],
  "--y": d[1],
  "--w": d[2],
  "--h": d[3],
  "--mx": m[0],
  "--my": m[1],
  "--mw": m[2],
  "--mh": m[3],
});
const css = (vars: Record<string, string | number | undefined>) => vars as CSSProperties;

export function Block({ y, h, mh, children }: { y: number; h: number; mh: number; children: ReactNode }) {
  return (
    <section className="meren-block" style={css({ "--oy": y, "--h": h, "--mh": mh })}>
      {children}
    </section>
  );
}

// A place from the layout for anything that is not a picture or a text.
export function Spot({ d, m, children }: Place & { children: ReactNode }) {
  return (
    <div className="meren-item" style={css(placeVars({ d, m }))}>
      {children}
    </div>
  );
}

export type Tone = "blue" | "pink" | "lilac" | "ink" | "yellow" | "grey" | "paper";

// A rounded colored panel; what is inside is cut by its corners.
export function Panel({ d, m, tone, radius, children }: Place & { tone: Tone; radius: number; children?: ReactNode }) {
  return (
    <div
      className={`meren-item meren-panel meren-panel--${tone}`}
      style={css({ ...placeVars({ d, m }), "--r": radius })}
    >
      <div className="meren-panel-origin" style={css({ "--ox": d[0], "--oy": d[1], "--mox": m[0], "--moy": m[1] })}>
        {children}
      </div>
    </div>
  );
}

// The rings behind the phones: center and the first radius, then an even step.
export function Orbits({
  center,
  phoneCenter,
  sizes,
}: {
  center: readonly [number, number];
  phoneCenter: readonly [number, number];
  sizes: readonly (readonly [number, number])[];
}) {
  return sizes.map(([width, height], index) => (
    <span
      aria-hidden="true"
      className="meren-item meren-orbit"
      data-ring={index}
      key={width}
      style={css(
        placeVars({
          d: [center[0] - width / 2, center[1] - height / 2, width, height],
          m: [phoneCenter[0] - width * 0.3, phoneCenter[1] - height * 0.3, width * 0.6, height * 0.6],
        }),
      )}
    />
  ));
}

type ArtProps = Place &
  Moving & {
    name: string;
    size: readonly [width: number, height: number];
    alt?: string;
    eager?: boolean;
    turn?: Size;
    front?: boolean;
    dealer?: boolean;
  };

// dealer marks the picture the "deal" items of the same block fly out of.
export function Art({ name, size, alt = "", eager = false, turn, front = false, dealer, d, m, ...moving }: ArtProps) {
  return (
    <span
      className={front ? "meren-item meren-item--front" : "meren-item"}
      data-dealer={dealer}
      {...itemProps(moving)}
      style={css({
        ...placeVars({ d, m }),
        "--turn": turn && `${turn[0]}deg`,
        "--mturn": turn && `${turn[1]}deg`,
      })}
    >
      <img
        className="meren-layer"
        src={`/assets/meren-app/${name}`}
        width={size[0]}
        height={size[1]}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        {...layerProps(moving)}
      />
    </span>
  );
}

type TextProps = Place & {
  as?: "h2" | "h3" | "p" | "span";
  look?: "display" | "title" | "body" | "label";
  size: Size;
  light?: boolean;
  center?: boolean;
  children: string;
};

// Headings come in by themselves, plain text stays still to be read.
// Line breaks in the text are the ones from the layout; on a phone plain text wraps by itself.
export function Text({ as: Tag = "p", look = "body", size, light, center, d, m, children }: TextProps) {
  const className = [
    "meren-item meren-text",
    `meren-text--${look}`,
    light && "meren-text--light",
    center && "meren-text--center",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag className={className} style={css({ ...placeVars({ d, m }), "--fs": size[0], "--mfs": size[1] })}>
      {look === "display" || look === "title" ? (
        <span className="meren-layer" data-enter="text">
          {children}
        </span>
      ) : (
        children
      )}
    </Tag>
  );
}

// A plain decorative shape (a line, a row of swatches), styled by its own class.
export function Shape({ d, m, name, children }: Place & { name: string; children?: ReactNode }) {
  return (
    <span aria-hidden="true" className={`meren-item meren-${name}`} style={css(placeVars({ d, m }))}>
      {children}
    </span>
  );
}

type PillProps = Place & Moving & { tone?: "ink" | "yellow" | "white"; turn?: number; children: string };

// With turn the place is the center of the pill, otherwise its corner.
export function Pill({ d, m, tone = "ink", turn, children, ...moving }: PillProps) {
  return (
    <span
      className={turn === undefined ? "meren-item" : "meren-item meren-item--loose"}
      {...itemProps(moving)}
      style={css({ ...placeVars({ d, m }), "--turn": turn && `${turn}deg` })}
    >
      <span className={`meren-layer meren-pill meren-pill--${tone}`} {...layerProps(moving)}>
        {children}
      </span>
    </span>
  );
}

const TICKER = ["avatar-grey.webp", "avatar-white.webp", "avatar-pink.webp", "avatar-wave.webp"];

// The endless band: two equal runs, the track moves by exactly one of them.
export function Ticker() {
  return (
    <div className="meren-ticker" aria-hidden="true">
      {[...TICKER, ...TICKER].map((avatar, index) => (
        <span className="meren-ticker-item" key={index}>
          <img src={`/assets/meren-app/${avatar}`} width={152} height={152} alt="" decoding="async" />
          <img src="/assets/meren-app/wordmark-yellow.svg" width={253} height={26} alt="" decoding="async" />
        </span>
      ))}
    </div>
  );
}
