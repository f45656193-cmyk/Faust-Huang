import type { CompetitionAbility } from "./competition-abilities";

const center = { x: 180, y: 142 };
const radius = 94;
const axisCount = 7;

function point(index: number, distance: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axisCount;
  return { x: center.x + Math.cos(angle) * distance, y: center.y + Math.sin(angle) * distance };
}

function polygonPoints(distances: number[]): string {
  return distances.map((distance, index) => {
    const { x, y } = point(index, distance);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

export function CompetitionRadar({ abilities }: { abilities: CompetitionAbility[] }) {
  const distances = abilities.map(({ value }) => radius * Math.max(0, Math.min(100, value ?? 0)) / 100);
  return (
    <figure className="competition-radar">
      <svg viewBox="0 0 360 280" aria-hidden="true">
        {[25, 50, 75, 100].map((level) => (
          <polygon key={level} className="radar-grid" points={polygonPoints(Array(axisCount).fill(radius * level / 100))} />
        ))}
        {abilities.map(({ label, value }, index) => {
          const tip = point(index, radius);
          const captions = point(index, radius + 15);
          return (
            <g key={label} className={value === null ? "radar-locked" : undefined}>
              <line className="radar-grid" x1={center.x} y1={center.y} x2={tip.x} y2={tip.y} />
              <text x={captions.x} y={captions.y}
                textAnchor={captions.x > center.x + 18 ? "start" : captions.x < center.x - 18 ? "end" : "middle"}
                dominantBaseline="middle">
                {label}
                {value === null && <tspan x={captions.x} dy="1.3em">未解锁</tspan>}
              </text>
            </g>
          );
        })}
        <polygon className="radar-area" points={polygonPoints(distances)} />
        {abilities.map(({ label, value }, index) => {
          const { x, y } = point(index, distances[index]);
          return value === null ? null : <circle key={label} className="radar-point" cx={x} cy={y} r="3" />;
        })}
      </svg>
      <figcaption>七维能力 · 刻度 0–100</figcaption>
    </figure>
  );
}
