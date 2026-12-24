"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Clock } from "@/components/clock";
import { usePreference } from "@/lib/use-preference";
import {
  ART_HEIGHT,
  ART_WIDTH,
  createSnow,
  LIGHTS,
  SLEIGH,
  SILHOUETTE,
  STILL,
  type Flake,
  type Run,
  type Tone,
} from "./ascii-screen";
import styles from "./screen.module.css";

const TONE_CLASS: Record<Tone, string> = {
  dim: "text-(--term-dim)",
  green: "text-(--term-green)",
  gold: "text-(--term-gold)",
  red: "text-(--term-red)",
  blue: "text-(--term-blue)",
  white: "text-(--term-white)",
};

const CHAR_WIDTH = 0.6; // Geist Mono, in em
const LINE_HEIGHT = 1.15; // in em

/** Character cell in whole pixels, so every step lands on the pixel grid. */
type Grid = { columns: number; rows: number; cell: number; line: number };

/** Largest type that still leaves a small margin around the tree. */
function fit(width: number, height: number): Grid {
  const cell = Math.max(
    4,
    Math.floor(
      Math.min(
        12,
        width / (ART_WIDTH + 3),
        (height / ((ART_HEIGHT + 6) * LINE_HEIGHT)) * CHAR_WIDTH,
      ),
    ),
  );
  const line = Math.round((cell / CHAR_WIDTH) * LINE_HEIGHT);
  return {
    cell,
    line,
    columns: Math.floor(width / cell),
    rows: Math.floor(height / line),
  };
}

function Runs({ runs, grid }: { runs: Run[]; grid: Grid }) {
  return runs.map(({ row, column, text, tone }) => (
    <span
      key={`${row}:${column}`}
      className={`absolute flex justify-center ${TONE_CLASS[tone]}`}
      style={{
        left: column * grid.cell,
        top: row * grid.line,
        width: text.length * grid.cell,
      }}
    >
      {text}
    </span>
  ));
}

function SnowLayer({
  flakes,
  grid,
  beatsPerRow,
}: {
  flakes: Flake[];
  grid: Grid;
  beatsPerRow: number;
}) {
  return (
    <div
      className={`${styles.snow} absolute inset-x-0 top-0 text-(--snowflake) in-data-[snow=off]:invisible`}
      style={
        {
          height: grid.rows * grid.line * 2,
          "--rows": grid.rows,
          "--beats-per-row": beatsPerRow,
          "--cell": `${grid.cell}px`,
        } as CSSProperties
      }
    >
      {[0, grid.rows].flatMap((offset) =>
        flakes.map(({ row, column, ch }, i) => (
          <span
            key={`${offset}:${i}`}
            className="absolute flex justify-center"
            style={{
              left: column * grid.cell,
              top: (row + offset) * grid.line,
              width: grid.cell,
            }}
          >
            {ch}
          </span>
        )),
      )}
    </div>
  );
}

/** Crosses the screen behind the treetop, two characters per beat. */
function SleighLayer({ grid }: { grid: Grid }) {
  // Whole pixels keep the blocks sharp.
  const block = Math.max(2, Math.floor(grid.cell * 0.4));
  const width = Math.ceil((SLEIGH.width * block) / grid.cell); // in characters
  // Goes on past the edge, so that some time passes before the next round.
  const steps = Math.ceil((grid.columns + width + 24) / 2);
  return (
    <svg
      viewBox={`0 0 ${SLEIGH.width} ${SLEIGH.height}`}
      width={SLEIGH.width * block}
      height={SLEIGH.height * block}
      shapeRendering="crispEdges"
      className={`${styles.sleigh} absolute left-0`}
      style={
        {
          // Just below the rays of the star, which would cut pieces out of it.
          top: (Math.floor((grid.rows - ART_HEIGHT) / 2) + 6) * grid.line,
          "--from": `${-width * grid.cell}px`,
          "--to": `${(steps * 2 - width) * grid.cell}px`,
          "--steps": steps,
        } as CSSProperties
      }
    >
      <path d={SLEIGH.body} className="fill-(--term-sleigh)" />
      <path d={SLEIGH.nose} className="fill-(--term-red)" />
    </svg>
  );
}

/** Drawn once per grid; from then on only CSS moves its layers. */
const Picture = memo(function Picture({ grid }: { grid: Grid }) {
  const { heavy, light } = createSnow(grid.columns, grid.rows);
  const layer = (className: string, children: ReactNode) => (
    <div className={`absolute inset-0 ${className}`}>{children}</div>
  );

  return (
    <>
      <SnowLayer flakes={heavy} grid={grid} beatsPerRow={1} />
      <SnowLayer flakes={light} grid={grid} beatsPerRow={2} />
      <SleighLayer grid={grid} />
      <div
        className="absolute"
        style={{
          left: Math.floor((grid.columns - ART_WIDTH) / 2) * grid.cell,
          top: Math.floor((grid.rows - ART_HEIGHT) / 2) * grid.line,
          width: ART_WIDTH * grid.cell,
          height: ART_HEIGHT * grid.line,
        }}
      >
        {SILHOUETTE.map(({ row, column, text }) => (
          <div
            key={`${row}:${column}`}
            className="absolute bg-(--term-bg)"
            style={{
              left: column * grid.cell,
              top: row * grid.line,
              width: text.length * grid.cell,
              height: grid.line,
            }}
          />
        ))}
        {layer("", <Runs runs={STILL} grid={grid} />)}
        {layer(styles.lightsA, <Runs runs={LIGHTS[0]} grid={grid} />)}
        {layer(styles.lightsB, <Runs runs={LIGHTS[1]} grid={grid} />)}
      </div>
    </>
  );
});

export function Screen() {
  const [snow] = usePreference("snow");
  const [theme] = usePreference("theme");
  const ref = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState<Grid | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === 0 || height === 0) return;
      const next = fit(width, height);
      // Most size changes leave the grid as it is; then there is nothing to redraw.
      setGrid((current) =>
        current && JSON.stringify(current) === JSON.stringify(next)
          ? current
          : next,
      );
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="size-full">
      {grid && (
        <div
          aria-hidden="true"
          className={`${styles.screen} relative mx-auto overflow-hidden font-mono whitespace-pre select-none dark:[text-shadow:0_0_6px_color-mix(in_srgb,currentColor_45%,transparent)]`}
          style={{
            width: grid.columns * grid.cell,
            height: grid.rows * grid.line,
            fontSize: grid.cell / CHAR_WIDTH,
            lineHeight: `${grid.line}px`,
            fontVariantLigatures: "none",
          }}
        >
          {/* A new grid restarts every layer together, which keeps them in step. */}
          <Picture key={JSON.stringify(grid)} grid={grid} />
          <div className="absolute bottom-0 left-0 bg-(--term-bg) text-(--term-green)">
            <Clock className="block" />
            $ ./oh-my-tree --theme={theme} --snow={snow}
            <span className={styles.lightsA}>_</span>
          </div>
        </div>
      )}
    </div>
  );
}
