/**
 * Text-mode picture of the tree, split into layers that never change: the still
 * part, the two states of the lights, and the snow. Animating is left to CSS.
 */
export type Tone = "dim" | "green" | "gold" | "red" | "blue" | "white";
type Cell = { ch: string; tone: Tone };
/** Lights of group 0 are lit in the first state, those of group 1 in the second. */
type ArtCell = Cell & { light?: 0 | 1 };
/** Characters of one colour, placed on the grid. */
export type Run = { row: number; column: number; text: string; tone: Tone };
export type Flake = { row: number; column: number; ch: string };

export const ART_WIDTH = 47;
const CENTER = 23;
// Distance from the trunk to the edge of each row, one list per tier.
const TIERS = [
  [1, 2, 4, 6],
  [3, 5, 7, 9, 11],
  [6, 8, 10, 12, 15],
  [9, 11, 13, 15, 17, 20],
];
/** How a light looks while off. */
function unlit({ ch }: Cell): Cell {
  if (ch === "★") return { ch: "☆", tone: "gold" };
  // Bulbs keep their round shape; the rays of the star shrink to dots.
  return { ch: "O@".includes(ch) ? ch : ".", tone: "dim" };
}

const BULB_TONES: Tone[] = ["gold", "red", "blue", "white"];
const FOLIAGE = "^,'~^`.,";
// The star on top, as distances from the trunk. Stars are two columns apart
// because the character is about twice as wide as a letter.
const STAR_ROWS = [[], [], [0], [-2, 0, 2], [-1, 1]];
// Light around the star: [row, distance from the trunk, text]. The near and far
// rays light up in turn, so the glow seems to spread outwards.
const NEAR_RAYS: [number, number, string][] = [
  [1, -4, "\\"],
  [1, 0, "|"],
  [1, 4, "/"],
  [3, -6, "-"],
  [3, 6, "-"],
  [4, -5, "/"],
  [4, 5, "\\"],
];
const FAR_RAYS: [number, number, string][] = [
  [0, -7, "\\"],
  [0, 0, "|"],
  [0, 7, "/"],
  [3, -9, "--"],
  [3, 8, "--"],
  [5, -8, "/"],
  [5, 8, "\\"],
];
const HEAVY_FLAKES = "*•o";
const LIGHT_FLAKES = ".°•";

/** Small seeded generator (0 to 1), so the picture is the same every time. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function buildArt(): (ArtCell | undefined)[][] {
  const random = createRandom(1225);
  const art: (ArtCell | undefined)[][] = [];
  const addRow = () => {
    const row: (ArtCell | undefined)[] = Array(ART_WIDTH).fill(undefined);
    art.push(row);
    return row;
  };
  const write = (
    row: (ArtCell | undefined)[],
    column: number,
    text: string,
    tone: Tone,
    light?: 0 | 1,
  ) => {
    [...text].forEach((ch, i) => {
      if (ch !== " ") row[column + i] = { ch, tone, light };
    });
  };

  STAR_ROWS.forEach((offsets, r) => {
    const row = addRow();
    // Neighbours take turns, so filled and hollow stars are always mixed.
    offsets.forEach((offset, i) =>
      write(row, CENTER + offset, "★", "gold", (r + i) % 2 ? 1 : 0),
    );
  });

  TIERS.forEach((tier, t) => {
    tier.forEach((half, r) => {
      const row = addRow();
      const last = r === tier.length - 1;
      const garland = r === tier.length - 2;
      write(row, CENTER - half, "/", "green");
      write(row, CENTER + half, "\\", "green");
      for (let x = 1 - half; x < half; x++) {
        const column = CENTER + x;
        const step = x + half;
        if (garland && step % 4 === 2) {
          const n = (step - 2) / 4;
          write(row, column, "O", BULB_TONES[(n + t) % 4], n % 2 ? 1 : 0);
        } else if (garland) {
          write(row, column, step % 2 ? "-" : "~", "gold");
        } else if (last) {
          write(row, column, "_", "green");
        } else if (r > 0 && random() < 0.1) {
          const tone = BULB_TONES[Math.floor(random() * 4)];
          write(row, column, "@", tone, random() < 0.5 ? 0 : 1);
        } else {
          const ch = FOLIAGE[Math.floor(random() * FOLIAGE.length)];
          write(row, column, ch, random() < 0.6 ? "dim" : "green");
        }
      }
    });
  });

  // After the tiers, because the lowest rays reach down beside the treetop.
  [NEAR_RAYS, FAR_RAYS].forEach((rays, group) => {
    rays.forEach(([row, offset, text]) =>
      write(art[row], CENTER + offset, text, "gold", group ? 1 : 0),
    );
  });

  const base = [addRow(), addRow(), addRow()];
  // Like the stars, squares are about two columns wide.
  base.forEach((row) => write(row, CENTER - 2, "|■ ■|", "gold"));
  write(base[0], 9, "_\\/_", "gold");
  write(base[1], 8, "[_||_]", "red");
  write(base[2], 8, "[_||_]", "red");
  write(base[1], 33, "_\\/_", "white");
  write(base[2], 32, "[_||_]", "blue");
  write(addRow(), 0, "~".repeat(ART_WIDTH), "white");
  return art;
}

const ART = buildArt();
export const ART_HEIGHT = ART.length;

/** Joins neighbouring cells into runs. `pick` returns undefined to leave a gap. */
function toRuns(pick: (cell: ArtCell) => Cell | undefined): Run[] {
  const runs: Run[] = [];
  ART.forEach((cells, row) => {
    cells.forEach((artCell, column) => {
      const cell = artCell && pick(artCell);
      if (!cell) return;
      const { ch, tone } = cell;
      const last = runs.at(-1);
      // Symbols may come from a fallback font of another width, so they stand alone.
      const joins =
        last &&
        last.row === row &&
        last.column + last.text.length === column &&
        last.tone === tone &&
        ch <= "~" &&
        last.text[0] <= "~";
      if (joins) last.text += ch;
      else runs.push({ row, column, text: ch, tone });
    });
  });
  return runs;
}

export const STILL = toRuns((cell) =>
  cell.light === undefined ? cell : undefined,
);
export const LIGHTS = ([0, 1] as const).map((state) =>
  toRuns((cell) => {
    if (cell.light === undefined) return undefined;
    return cell.light === state ? cell : unlit(cell);
  }),
);
/** The area the picture covers, which hides the snow behind it. */
export const SILHOUETTE = toRuns(() => ({ ch: " ", tone: "green" }));

/** Outline of Santa and Rudolph in small blocks; "o" is the red nose. */
const SLEIGH_ART = [
  "........##..................#..#..",
  "......#####.................#.##..",
  ".....#.####..................##...",
  ".###...#####.................####.",
  "#####.######.................####o",
  "######.############.........###...",
  "#.#####.####...#..#############...",
  "#.##########..##.....#.#######....",
  "###############.......########....",
  ".#############.......##.#..#.##...",
  "...#.....#....#.....#..#....#..#..",
  ".#############....................",
];

/** Outline of all the blocks drawn with one letter, as an SVG path. */
function blocks(letter: string) {
  return SLEIGH_ART.flatMap((line, y) =>
    [...line].map((ch, x) => (ch === letter ? `M${x} ${y}h1v1h-1z` : "")),
  ).join("");
}

export const SLEIGH = {
  width: SLEIGH_ART[0].length,
  height: SLEIGH_ART.length,
  body: blocks("#"),
  nose: blocks("o"),
};

export function createSnow(columns: number, rows: number) {
  const random = createRandom(2412);
  const heavy: Flake[] = [];
  const light: Flake[] = [];
  const count = Math.round((columns * rows) / 40);
  for (let i = 0; i < count; i++) {
    const [flakes, characters] =
      random() < 0.4 ? [heavy, HEAVY_FLAKES] : [light, LIGHT_FLAKES];
    flakes.push({
      // The last column stays free: the snow sways one cell to the right.
      column: Math.floor(random() * (columns - 1)),
      row: Math.floor(random() * rows),
      ch: characters[i % characters.length],
    });
  }
  return { heavy, light };
}
