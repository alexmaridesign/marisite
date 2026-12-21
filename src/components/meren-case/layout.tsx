import type { CSSProperties, ReactNode } from "react";

// The case is an artboard: every item keeps the coordinates of the Figma frame
// «Meren Coffee · история проекта» (d, 1440 wide) and has its own place on a phone (m, 375 wide).
// Desktop y counts from the top of the whole frame, phone y — from the top of the block.
type Spot = readonly [x: number, y: number, width?: number, height?: number];
type Size = readonly [desktop: number, phone: number];
type Place = { d: Spot; m: Spot };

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

export type Tone = "blue" | "pink" | "sand" | "lilac" | "ink" | "yellow" | "grey" | "paper";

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
  return sizes.map(([width, height]) => (
    <span
      aria-hidden="true"
      className="meren-item meren-orbit"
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

type ArtProps = Place & {
  name: string;
  size: readonly [width: number, height: number];
  alt?: string;
  eager?: boolean;
  turn?: Size;
  front?: boolean;
};

export function Art({ name, size, alt = "", eager = false, turn, front = false, d, m }: ArtProps) {
  return (
    <img
      className={front ? "meren-item meren-item--front" : "meren-item"}
      src={`/assets/meren-app/${name}`}
      width={size[0]}
      height={size[1]}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={css({
        ...placeVars({ d, m }),
        "--turn": turn && `${turn[0]}deg`,
        "--mturn": turn && `${turn[1]}deg`,
      })}
    />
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
      {children}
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

type PillProps = Place & { tone?: "ink" | "yellow" | "white"; turn?: number; children: string };

// With turn the place is the center of the pill, otherwise its corner.
export function Pill({ d, m, tone = "ink", turn, children }: PillProps) {
  return (
    <span
      className={`meren-item meren-pill meren-pill--${tone}${turn === undefined ? "" : " meren-pill--loose"}`}
      style={css({ ...placeVars({ d, m }), "--turn": turn && `${turn}deg` })}
    >
      {children}
    </span>
  );
}
