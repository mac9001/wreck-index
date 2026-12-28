import { useId, useState } from 'react';
import { DEPTH_BENCHMARKS, estimatePressureAtm, formatDepth, formatDepthShort, getDepthZone } from '../data/db';
import type { Wreck } from '../types';

interface Props {
  wrecks: Wreck[];
  defaultScale?: 'linear' | 'log';
  heading?: string;
}

const SVG_W = 860;
const SVG_H = 500;
const PAD_TOP = 46;
const PAD_BOTTOM = 38;
const PAD_LEFT = 84;
const PAD_RIGHT = 24;
const MAX_DEPTH = 7200;

const ZONE_BANDS = [
  { label: 'Sunlight (0–200 m)', top: 0, bottom: 200, fill: 'rgba(34, 211, 238, 0.14)' },
  { label: 'Twilight (200–1,000 m)', top: 200, bottom: 1000, fill: 'rgba(6, 182, 212, 0.10)' },
  { label: 'Midnight (1,000–4,000 m)', top: 1000, bottom: 4000, fill: 'rgba(8, 70, 96, 0.18)' },
  { label: 'Abyssal (4,000–6,000 m)', top: 4000, bottom: 6000, fill: 'rgba(5, 36, 54, 0.28)' },
  { label: 'Hadal (6,000–7,200 m)', top: 6000, bottom: MAX_DEPTH, fill: 'rgba(3, 18, 28, 0.44)' },
];

export function DepthProfileExplorer({
  wrecks,
  defaultScale,
  heading = 'Depth Profile Explorer',
}: Props) {
  const shallowest = wrecks.length ? Math.min(...wrecks.map((w) => w.depth_m)) : 0;
  const initialScale = defaultScale ?? (shallowest < 300 ? 'log' : 'linear');
  const [scale, setScale] = useState<'linear' | 'log'>(initialScale);
  const uid = useId().replace(/:/g, '');
  const gradId = `ocean-grad-${uid}`;
  const headingId = `depth-head-${uid}`;

  const plotH = SVG_H - PAD_TOP - PAD_BOTTOM;

  function depthToY(d: number): number {
    const clamped = Math.max(0, Math.min(MAX_DEPTH, d));
    if (scale === 'linear') {
      return PAD_TOP + (clamped / MAX_DEPTH) * plotH;
    }
    const minLog = Math.log10(1);
    const maxLog = Math.log10(MAX_DEPTH + 1);
    const val = Math.log10(clamped + 1);
    return PAD_TOP + ((val - minLog) / (maxLog - minLog)) * plotH;
  }

  const ticks =
    scale === 'linear'
      ? [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]
      : [0, 10, 40, 100, 330, 1000, 3800, 7000];

  const primaryColors = ['#22d3ee', '#d4a56a'];

  return (
    <section className="panel-card depth-explorer" aria-labelledby={headingId}>
      <div className="depth-explorer-head">
        <div>
          <p className="eyebrow">True-Scale Ocean Column</p>
          <h2 id={headingId}>{heading}</h2>
          <p className="muted">
            Vertical profile comparing {wrecks.map((w) => w.name).join(' and ')} against dive limits,
            skyscrapers, submarine depth, Titanic, and USS Samuel B. Roberts.
          </p>
        </div>
        <div className="mode-switcher" role="group" aria-label="Depth chart scale">
          <button
            type="button"
            className={`tab-btn ${scale === 'linear' ? 'active' : ''}`}
            aria-pressed={scale === 'linear'}
            onClick={() => setScale('linear')}
          >
            Linear
          </button>
          <button
            type="button"
            className={`tab-btn ${scale === 'log' ? 'active' : ''}`}
            aria-pressed={scale === 'log'}
            onClick={() => setScale('log')}
          >
            Log Scale
          </button>
        </div>
      </div>

      <div className="depth-svg-wrap">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="depth-svg"
          role="img"
          aria-label={`Ocean depth profile chart (${scale} scale) comparing ${wrecks
            .map((w) => `${w.name} at ${formatDepthShort(w.depth_m)}`)
            .join(' and ')} against surface and deep-sea benchmarks`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e4a5e" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#082838" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#030b11" stopOpacity="0.98" />
            </linearGradient>
          </defs>

          {/* Sky / Surface cap */}
          <rect x={PAD_LEFT} y={8} width={SVG_W - PAD_LEFT - PAD_RIGHT} height={PAD_TOP - 8} fill="#0c202c" rx="6" />
          <rect
            x={PAD_LEFT}
            y={PAD_TOP}
            width={SVG_W - PAD_LEFT - PAD_RIGHT}
            height={plotH}
            fill={`url(#${gradId})`}
            stroke="rgba(148, 178, 194, 0.25)"
            strokeWidth="1"
          />

          {/* Zone bands */}
          {ZONE_BANDS.map((z) => {
            const y1 = depthToY(z.top);
            const y2 = depthToY(z.bottom);
            const h = Math.max(0, y2 - y1);
            return (
              <g key={z.label}>
                <rect x={PAD_LEFT} y={y1} width={SVG_W - PAD_LEFT - PAD_RIGHT} height={h} fill={z.fill} />
                {h > 22 && (
                  <text
                    x={SVG_W - PAD_RIGHT - 10}
                    y={y1 + 15}
                    textAnchor="end"
                    className="depth-zone-text"
                  >
                    {z.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Sea surface wave line */}
          <path
            d={`M${PAD_LEFT} ${PAD_TOP} Q ${PAD_LEFT + 90} ${PAD_TOP - 5} ${PAD_LEFT + 180} ${PAD_TOP} T ${PAD_LEFT + 360} ${PAD_TOP} T ${PAD_LEFT + 540} ${PAD_TOP} T ${SVG_W - PAD_RIGHT} ${PAD_TOP}`}
            stroke="#22d3ee"
            strokeWidth="2"
            fill="none"
          />
          <text x={PAD_LEFT + 10} y={PAD_TOP - 14} className="depth-surface-label">
            Sea Level (0 m)
          </text>

          {/* Depth axis ticks */}
          {ticks.map((t) => {
            const y = depthToY(t);
            return (
              <g key={t}>
                <line
                  x1={PAD_LEFT - 6}
                  x2={SVG_W - PAD_RIGHT}
                  y1={y}
                  y2={y}
                  stroke="rgba(148, 178, 194, 0.14)"
                  strokeDasharray="3 4"
                />
                <text x={PAD_LEFT - 12} y={y + 4} textAnchor="end" className="depth-axis-label">
                  {t.toLocaleString('en-US')} m
                </text>
              </g>
            );
          })}

          {/* Reference Benchmarks (left half of plot) */}
          {DEPTH_BENCHMARKS.map((b, idx) => {
            const y = depthToY(b.depthM);
            const barX = PAD_LEFT + 34 + idx * 52;
            const barH = Math.max(3, y - PAD_TOP);
            const isTallEnough = barH > 20;
            const labelOffsetY = idx % 2 === 0 ? -7 : 13;
            return (
              <g key={b.id}>
                <line
                  x1={PAD_LEFT}
                  x2={barX + 12}
                  y1={y}
                  y2={y}
                  stroke={b.color}
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <rect
                  x={barX}
                  y={PAD_TOP}
                  width="14"
                  height={barH}
                  rx="2"
                  fill={b.color}
                  fillOpacity="0.48"
                  stroke={b.color}
                  strokeWidth="1"
                />
                <circle cx={barX + 7} cy={y} r="3.5" fill={b.color} />
                <text
                  x={barX + 7}
                  y={Math.min(SVG_H - PAD_BOTTOM - 4, y + (isTallEnough ? labelOffsetY : 16))}
                  textAnchor="middle"
                  className="depth-bench-label"
                >
                  {b.id === 'liberty'
                    ? 'Liberty'
                    : b.id === 'eiffel'
                      ? 'Eiffel'
                      : b.id === 'sub'
                        ? 'Sub'
                        : b.id === 'burj'
                          ? 'Burj'
                          : b.id === 'titanic'
                            ? 'Titanic'
                            : b.id === 'sammy-b'
                              ? 'Sammy B'
                              : 'Scuba'}
                </text>
                <title>{`${b.label}: ${formatDepth(b.depthM)}`}</title>
              </g>
            );
          })}

          {/* Highlighted Selected Wreck(s) (right column area) */}
          {wrecks.slice(0, 2).map((w, idx) => {
            const y = depthToY(w.depth_m);
            const xBase = wrecks.length === 1 ? 560 : idx === 0 ? 500 : 660;
            const colColor = primaryColors[idx % primaryColors.length];
            const tagY = y > SVG_H - 96 ? y - 24 : y + 18;
            return (
              <g key={w.id}>
                <line
                  x1={PAD_LEFT}
                  x2={SVG_W - PAD_RIGHT}
                  y1={y}
                  y2={y}
                  stroke={colColor}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <line
                  x1={xBase}
                  x2={xBase}
                  y1={PAD_TOP}
                  y2={y}
                  stroke={colColor}
                  strokeWidth="3"
                  strokeOpacity="0.85"
                />
                {/* Stylized shipwreck hull diamond marker */}
                <circle cx={xBase} cy={y} r="10" fill={colColor} fillOpacity="0.22" stroke={colColor} strokeWidth="2" />
                <polygon
                  points={`${xBase},${y - 5} ${xBase + 6},${y} ${xBase},${y + 5} ${xBase - 6},${y}`}
                  fill={colColor}
                />
                <g transform={`translate(${Math.min(xBase + 16, SVG_W - PAD_RIGHT - 165)}, ${tagY - 14})`}>
                  <rect width="160" height="36" rx="6" fill="#071016" stroke={colColor} strokeWidth="1.2" />
                  <text x="8" y="14" className="depth-wreck-name" fill={colColor}>
                    {w.name.length > 22 ? `${w.name.slice(0, 20)}…` : w.name}
                  </text>
                  <text x="8" y="28" className="depth-wreck-val">
                    {formatDepthShort(w.depth_m)} &middot; ~{estimatePressureAtm(w.depth_m)} atm
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="depth-legend-grid">
        {wrecks.slice(0, 2).map((w, idx) => {
          const z = getDepthZone(w.depth_m);
          return (
            <div key={w.id} className="depth-stat-card">
              <span className={`swatch-dot ${idx === 1 ? 'swatch-bronze' : 'swatch-cyan'}`} aria-hidden="true" />
              <div>
                <strong>{w.name}</strong>
                <p className="muted">
                  {formatDepth(w.depth_m)} &middot; {z.label} ({z.range}) &middot;{' '}
                  {estimatePressureAtm(w.depth_m).toLocaleString('en-US')} atm hydrostatic pressure
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
