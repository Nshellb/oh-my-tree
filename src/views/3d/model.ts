import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Tier = {
  top: number;
  bottom: number;
  radius: number;
  scallops: number;
  /** How often the string of lights goes around. Whole turns keep the hems it slips under at the back. */
  turns: number;
};

// Same proportions as the classic tree, in units of 100 of its pixels.
const TIERS: Tier[] = [
  { top: 3.24, bottom: 0.94, radius: 2.12, scallops: 14, turns: 2 },
  { top: 4.29, bottom: 2.22, radius: 1.7, scallops: 12, turns: 2 },
  { top: 5.24, bottom: 3.44, radius: 1.28, scallops: 10, turns: 1 },
  { top: 6.12, bottom: 4.62, radius: 0.86, scallops: 8, turns: 1 },
];
export const STAR_HEIGHT = 6.2; // its middle; the tip of the tree ends inside it
export const SCENE_HEIGHT = 7;
export const SCENE_RADIUS = 2.9;

const LIGHT_COLORS = ["#ffd45e", "#ff5a4a", "#6ccbff", "#fff3d1"];
const BAUBLE_COLORS = ["#d8343f", "#f0b43c", "#dfe6ec"];
const GIFTS = [
  { angle: 1.0, size: 0.84, box: "#c8323c", ribbon: "#ffe3a3" },
  { angle: 3.1, size: 0.66, box: "#3f7fb0", ribbon: "#f4f7fa" },
  { angle: 5.2, size: 0.74, box: "#e0a63a", ribbon: "#b3242e" },
];
const TAU = Math.PI * 2;

export type Dot = { position: Vector3; color: Color };

/** Radius and height of a tier's side, t from 0 (tip) to 1 (hem). */
function profile({ top, bottom, radius }: Tier, t: number) {
  const pull = 2 * (1 - t) * t;
  return {
    r: radius * (pull * 0.34 + t * t),
    y: top - (top - bottom) * (pull * 0.68 + t * t),
  };
}

/** Between two baubles the hem droops, as on the classic tree. */
function droop({ scallops }: Tier, t: number, angle: number) {
  return 0.17 * Math.abs(Math.sin((angle * scallops) / 2)) * t ** 8;
}

/** Skins rings of points from top to bottom; each ring closes on itself. */
function surface(
  rings: number,
  segments: number,
  point: (ring: number, angle: number) => { r: number; y: number },
  color: (ring: number) => Color,
) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < rings; i++) {
    const c = color(i);
    for (let j = 0; j < segments; j++) {
      const angle = (j / segments) * TAU;
      const { r, y } = point(i, angle);
      positions.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
      colors.push(c.r, c.g, c.b);
      if (i === rings - 1) continue;
      const a = i * segments + j;
      const b = i * segments + ((j + 1) % segments);
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function tierGeometries(tier: Tier) {
  const steps = [0, 0.2, 0.4, 0.6, 0.78, 0.9, 1];
  const segments = tier.scallops * 6;
  const dark = new Color("#0d4a2f");
  const light = new Color("#2f9a62");
  const outside = surface(
    steps.length,
    segments,
    (i, angle) => {
      const { r, y } = profile(tier, steps[i]);
      return { r, y: y - droop(tier, steps[i], angle) };
    },
    // Darker near the tip, which sits in the shade of the tier above.
    (i) => dark.clone().lerp(light, steps[i]),
  );
  const underside = surface(
    2,
    segments,
    (i, angle) =>
      i === 0
        ? { r: tier.radius, y: tier.bottom - droop(tier, 1, angle) }
        : { r: tier.radius * 0.1, y: tier.bottom + 0.3 },
    () => new Color("#0a3a25"),
  );
  return [outside, underside];
}

/** Gives a built-in shape one flat colour, so it can be merged with the rest. */
function paint(geometry: BufferGeometry, color: string) {
  const { r, g, b } = new Color(color);
  const count = geometry.getAttribute("position").count;
  const colors = Array.from({ length: count }, () => [r, g, b]).flat();
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.deleteAttribute("uv");
  return geometry;
}

function giftGeometries({ angle, size, box, ribbon }: (typeof GIFTS)[number]) {
  const h = size * 0.68;
  const band = size * 0.14;
  const bow = (side: 1 | -1) =>
    paint(new TorusGeometry(size * 0.13, size * 0.035, 6, 12), ribbon)
      .rotateZ(side * 0.5)
      .translate(side * size * 0.13, h + size * 0.12, 0);
  const parts = [
    paint(new BoxGeometry(size, h, size), box).translate(0, h / 2, 0),
    paint(new BoxGeometry(size * 1.08, h * 0.22, size * 1.08), box).translate(0, h * 0.9, 0),
    paint(new BoxGeometry(band, h * 1.03, size * 1.1), ribbon).translate(0, h * 0.515, 0),
    paint(new BoxGeometry(size * 1.1, h * 1.03, band), ribbon).translate(0, h * 0.515, 0),
    bow(1),
    bow(-1),
  ];
  return parts.map((part) =>
    part
      .rotateY(angle * 2)
      .translate(Math.cos(angle) * 1.55, 0, Math.sin(angle) * 1.55),
  );
}

const LIGHT_SPACING = 0.4;
const POINTS_PER_TURN = 40;

/** How far down the side of a tier (t) a height is. */
function sideAt(tier: Tier, height: number) {
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const middle = (low + high) / 2;
    if (profile(tier, middle).y > height) low = middle;
    else high = middle;
  }
  return low;
}

/**
 * The string of lights: one wire that winds down from the star to the lowest hem.
 * At the hem of a tier it slips underneath and goes on along the tier below. One
 * list of points per tier, from top to bottom.
 */
function createWire(): Vector3[][] {
  let angle = -Math.PI / 2; // at the back
  return TIERS.toReversed().map((tier, i, tiers) => {
    const from = i === 0 ? 0.12 : sideAt(tier, tiers[i - 1].bottom);
    const count = Math.round(tier.turns * POINTS_PER_TURN);
    return Array.from({ length: count }, (_, j) => {
      const t = from + (1 - from) * (j / (count - 1));
      const { r, y } = profile(tier, t);
      const point = new Vector3(
        Math.cos(angle) * (r + 0.03),
        y + 0.02 - droop(tier, t, angle),
        Math.sin(angle) * (r + 0.03),
      );
      angle += TAU / POINTS_PER_TURN;
      return point;
    });
  });
}

/** Everything that never moves, as one mesh: a single draw call. */
export function createStillGeometry() {
  const parts: BufferGeometry[] = [
    paint(new CylinderGeometry(SCENE_RADIUS, SCENE_RADIUS + 0.08, 0.1, 56), "#e6eff7").translate(0, -0.05, 0),
    paint(new CircleGeometry(1.9, 40), "#b9cddd").rotateX(-Math.PI / 2).translate(0, 0.006, 0),
    paint(new CylinderGeometry(0.27, 0.34, 1.3, 14), "#7a4c30").translate(0, 0.65, 0),
    ...TIERS.flatMap(tierGeometries),
    ...GIFTS.flatMap(giftGeometries),
    paint(
      new TubeGeometry(new CatmullRomCurve3(createWire().flat()), 400, 0.018, 4),
      "#f0c75e",
    ),
  ];
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}

export function createLights(): Dot[] {
  const lights: Dot[] = [];
  for (const points of createWire()) {
    // Evenly spaced along each tier; the hidden part under a hem stays unlit.
    let distance = LIGHT_SPACING / 2;
    points.slice(1).forEach((point, i) => {
      distance += point.distanceTo(points[i]);
      if (distance < LIGHT_SPACING) return;
      distance -= LIGHT_SPACING;
      const color = new Color(LIGHT_COLORS[lights.length % LIGHT_COLORS.length]);
      lights.push({ position: point, color });
    });
  }
  return lights;
}

export function createBaubles(): Dot[] {
  return TIERS.flatMap((tier, i) =>
    Array.from({ length: tier.scallops }, (_, j) => {
      const angle = (j / tier.scallops) * TAU;
      return {
        position: new Vector3(
          Math.cos(angle) * tier.radius,
          tier.bottom - 0.1,
          Math.sin(angle) * tier.radius,
        ),
        color: new Color(BAUBLE_COLORS[(i + j) % BAUBLE_COLORS.length]),
      };
    }),
  );
}
