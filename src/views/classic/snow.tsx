import type { CSSProperties } from "react";
import styles from "./snow.module.css";

const SWAY = 14; // px to either side

// Enough for the widest screens; snow.module.css shows fewer on narrower ones.
const FLAKE_COUNT = 280;
const CRYSTAL_EVERY = 4; // the other flakes are plain dots

type Flake = { crystal: boolean; style: CSSProperties };

// Seeded rather than Math.random() so every build prerenders the same page.
function createFlakes(count: number): Flake[] {
  let seed = 1225;
  const between = (min: number, max: number) => {
    seed = (seed * 16807) % 2147483647;
    return min + (seed % (max - min + 1));
  };
  return Array.from({ length: count }, (_, i) => {
    const crystal = i % CRYSTAL_EVERY === 0;
    const dot = between(3, 8);
    // Crystals are larger, or their shape would not be seen.
    const size = crystal ? dot * 2 + 4 : dot;
    // Bigger flakes look closer, so they fall faster.
    const duration = 19 - dot + between(0, 4);
    const style = {
      // Even at the ends of its sway a flake stays inside the screen.
      left: `calc(${SWAY}px + (100% - ${2 * SWAY + size}px) * ${between(0, 1000) / 1000})`,
      width: size,
      height: size,
      opacity: between(5, 9) / 10,
      "--sway": `${SWAY}px`,
      "--duration": `${duration}s`,
      "--delay": `-${between(0, 200) / 10}s`,
      "--rest": `${between(0, 100)}vh`,
      ...(crystal && { "--spin": `${between(-90, 90)}deg` }),
    } as CSSProperties;
    return { crystal, style };
  });
}

const FLAKES = createFlakes(FLAKE_COUNT);

const ARM = "M0 0V-56M-14 -34L0 -24L14 -34M-13 -49L0 -40L13 -49";

/** The shape of the crystals, defined once and reused by each of them. */
function CrystalShape() {
  return (
    <svg className="absolute size-0" aria-hidden="true">
      <symbol id="snow-crystal" viewBox="-64 -64 128 128">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path key={angle} d={ARM} transform={`rotate(${angle})`} />
        ))}
      </symbol>
    </svg>
  );
}

/** Shown or hidden by data-snow on <html>, which the toolbar controls. */
export function Snow() {
  return (
    <>
      <CrystalShape />
      <div
        className="pointer-events-none visible fixed inset-0 overflow-hidden opacity-100 transition-[opacity,visibility] duration-1000 ease-in-out in-data-[snow=off]:invisible in-data-[snow=off]:opacity-0"
        aria-hidden="true"
      >
        {FLAKES.map(({ crystal, style }, i) =>
          crystal ? (
            <svg key={i} className={`${styles.flake} ${styles.crystal}`} style={style}>
              <use href="#snow-crystal" />
            </svg>
          ) : (
            <span key={i} className={`${styles.flake} ${styles.dot}`} style={style} />
          ),
        )}
      </div>
    </>
  );
}
