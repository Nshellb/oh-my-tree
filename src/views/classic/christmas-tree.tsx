import { useId } from "react";
import styles from "./christmas-tree.module.css";

type Point = { x: number; y: number };
type Tier = { top: number; bottom: number; half: number; scallops: number };

const CENTER = 300;
const HEM_SAG = 26;

// Bottom tier first, so each higher tier is painted over the one below it.
const TIERS: Tier[] = [
  { top: 380, bottom: 610, half: 212, scallops: 7 },
  { top: 275, bottom: 482, half: 170, scallops: 6 },
  { top: 180, bottom: 360, half: 128, scallops: 5 },
  { top: 92, bottom: 242, half: 86, scallops: 4 },
];

const LIGHT_COLORS = ["#ffd45e", "#ff7a6b", "#8fd8ff", "#fff3d1"];
const BAUBLE_COLORS = ["#d8343f", "#f0b43c", "var(--silver)"];

const round = (n: number) => Math.round(n * 10) / 10;

/** Point on a quadratic curve, t from 0 to 1. */
function curve(a: Point, c: Point, b: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: round(u * u * a.x + 2 * u * t * c.x + t * t * b.x),
    y: round(u * u * a.y + 2 * u * t * c.y + t * t * b.y),
  };
}

const sideControl = ({ top, bottom, half }: Tier, side: 1 | -1): Point => ({
  x: round(CENTER + side * half * 0.34),
  y: round(top + (bottom - top) * 0.68),
});

const sidePoint = (tier: Tier, side: 1 | -1, t: number) =>
  curve(
    { x: CENTER, y: tier.top },
    sideControl(tier, side),
    { x: CENTER + side * tier.half, y: tier.bottom },
    t,
  );

/** Points where two scallops of the hem meet, left to right, ends included. */
function hemPoints({ bottom, half, scallops }: Tier): Point[] {
  return Array.from({ length: scallops + 1 }, (_, i) => {
    const offset = (2 * i) / scallops - 1;
    return {
      x: round(CENTER + offset * half),
      y: round(bottom + HEM_SAG * (1 - offset * offset)),
    };
  });
}

function tierPath(tier: Tier) {
  const hem = hemPoints(tier);
  const left = sideControl(tier, -1);
  const right = sideControl(tier, 1);
  const scallops = hem.slice(1).map((p, i) => {
    const mid = { x: (hem[i].x + p.x) / 2, y: (hem[i].y + p.y) / 2 + 26 };
    return `Q${round(mid.x)} ${round(mid.y)} ${p.x} ${p.y}`;
  });
  return [
    `M${CENTER} ${tier.top}`,
    `Q${left.x} ${left.y} ${hem[0].x} ${hem[0].y}`,
    ...scallops,
    `Q${right.x} ${right.y} ${CENTER} ${tier.top}`,
    "Z",
  ].join(" ");
}

function garland(tier: Tier) {
  const start = sidePoint(tier, -1, 0.74);
  const end = sidePoint(tier, 1, 0.86);
  const control = { x: CENTER, y: Math.max(start.y, end.y) + 26 };
  const count = tier.scallops + 1;
  return {
    path: `M${start.x} ${start.y} Q${control.x} ${control.y} ${end.x} ${end.y}`,
    lights: Array.from({ length: count }, (_, i) =>
      curve(start, control, end, (i + 0.5) / count),
    ),
  };
}

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return `${round(cx + radius * Math.cos(angle))},${round(cy + radius * Math.sin(angle))}`;
  }).join(" ");
}

function Bauble({ x, y, color }: Point & { color: string }) {
  return (
    <g>
      <rect x={x - 3} y={y - 1} width={6} height={6} rx={1.5} fill="#c99a3a" />
      <circle cx={x} cy={y + 15} r={11} fill={color} />
      <circle cx={x - 3.5} cy={y + 11} r={3} fill="#fff" opacity={0.6} />
    </g>
  );
}

function Gift({
  x,
  y,
  width,
  height,
  box,
  ribbon,
}: Point & { width: number; height: number; box: string; ribbon: string }) {
  const middle = x + width / 2;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={3} fill={box} />
      <rect x={middle - 5} y={y} width={10} height={height} fill={ribbon} />
      <rect x={x - 4} y={y - 4} width={width + 8} height={14} rx={3} fill={box} />
      <rect x={middle - 5} y={y - 4} width={10} height={14} fill={ribbon} />
      <path
        d={`M${middle} ${y - 4} q-22 -20 -20 -4 q2 6 20 4 q22 -20 20 -4 q-2 6 -20 4`}
        fill="none"
        stroke={ribbon}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  );
}

export function ChristmasTree({ className }: { className?: string }) {
  // The tree can be on the page twice, as the fallback of the 3D view.
  const id = useId();

  return (
    <svg
      viewBox="0 0 600 785"
      role="img"
      aria-label="전구와 장식을 달고 꼭대기에 별이 빛나는 크리스마스 트리"
      className={className}
    >
      <defs>
        <linearGradient id={`${id}-needles`} x1="0" x2="1">
          <stop offset="0" stopColor="#2f8f5b" />
          <stop offset="0.55" stopColor="#1f7448" />
          <stop offset="1" stopColor="#145436" />
        </linearGradient>
        <linearGradient id={`${id}-trunk`} x1="0" x2="1">
          <stop offset="0" stopColor="#8a5a3a" />
          <stop offset="1" stopColor="#573522" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffe08a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
        {TIERS.map((tier, i) => (
          <clipPath key={tier.top} id={`${id}-tier-${i}`}>
            <path d={tierPath(tier)} />
          </clipPath>
        ))}
      </defs>

      <ellipse cx={CENTER} cy={742} rx={286} ry={34} className="fill-(--snow-ground) transition-colors duration-700" />
      <ellipse cx={CENTER} cy={739} rx={180} ry={16} className="fill-(--snow-shade) transition-colors duration-700" />
      <rect x={270} y={600} width={60} height={138} rx={6} fill={`url(#${id}-trunk)`} />

      {TIERS.map((tier, i) => {
        const { path, lights } = garland(tier);
        const above = TIERS[i + 1];
        return (
          <g key={tier.top}>
            <path d={tierPath(tier)} fill={`url(#${id}-needles)`} />
            <g clipPath={`url(#${id}-tier-${i})`}>
              {above && (
                <path
                  d={tierPath(above)}
                  transform="translate(0 16)"
                  fill="#0a3521"
                  opacity={0.5}
                />
              )}
              <path d={path} fill="none" stroke="#f0c75e" strokeWidth={4} />
            </g>
            {lights.map((light, j) => (
              <g key={light.x}>
                <circle cx={light.x} cy={light.y} r={6.5} fill="#0f4a2e" />
                <circle
                  className={styles.light}
                  style={{ animationDelay: `${-((i * 5 + j * 3) % 8) * 0.35}s` }}
                  cx={light.x}
                  cy={light.y}
                  r={6.5}
                  fill={LIGHT_COLORS[(i + j) % LIGHT_COLORS.length]}
                />
              </g>
            ))}
            {hemPoints(tier)
              .slice(1, -1)
              .map((point, j) => (
                <Bauble
                  key={point.x}
                  {...point}
                  color={BAUBLE_COLORS[(i + j) % BAUBLE_COLORS.length]}
                />
              ))}
          </g>
        );
      })}

      <circle
        className={styles.glow}
        cx={CENTER}
        cy={84}
        r={74}
        fill={`url(#${id}-glow)`}
      />
      <polygon
        points={starPoints(CENTER, 84, 40, 18)}
        fill="#ffd45e"
        stroke="#ffd45e"
        strokeWidth={6}
        strokeLinejoin="round"
      />

      <Gift x={150} y={692} width={84} height={52} box="#c8323c" ribbon="#ffe3a3" />
      <Gift x={368} y={700} width={66} height={46} box="#3f7fb0" ribbon="var(--silver)" />
    </svg>
  );
}
