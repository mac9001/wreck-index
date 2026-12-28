import { Link } from 'react-router-dom';
import { formatDepthShort, formatNumber } from '../data/db';
import { getWreckMedia } from '../lib/media';
import type { Wreck } from '../types';

interface Props {
  wreck: Wreck;
}

function getHullPath(vesselClassId: string): string {
  switch (vesselClassId) {
    case 'submarine':
      return 'M6 19C6 15.5 14 14 26 14C34 14 40 15.5 42 18L42 21C40 23.5 34 25 26 25C14 25 6 22.5 6 19ZM19 14V10H25V14M22 10V7';
    case 'aircraft-carrier':
      return 'M4 17H44L41 24H8L4 17ZM14 17V12H22V17M10 15H38';
    case 'age-of-sail-galleon':
    case 'ancient-classical':
      return 'M6 19H42L37 26H11L6 19ZM18 19V7M28 19V9M18 9L25 14H18M28 11L34 16H28';
    case 'ocean-liner':
      return 'M4 21L9 16H39L44 21L41 26H7L4 21ZM14 16V11H18V16M21 16V11H25V16M28 16V11H32V16';
    case 'polar-exploration':
      return 'M6 21L10 16H38L42 21L38 26H10L6 21ZM19 16V8M29 16V10M14 16V12';
    default:
      return 'M4 21L8 16H39L44 21L40 26H8L4 21ZM15 16V12H21V16M25 16V11H30V16M11 16H13';
  }
}

export function WreckCard({ wreck }: Props) {
  const media = getWreckMedia(wreck.id);

  return (
    <article className="wreck-card">
      <div className="wreck-card-head">
        <div className="wreck-card-thumb" aria-hidden="true">
          {media ? (
            <img src={media.image640} alt="" loading="lazy" decoding="async" />
          ) : (
            <svg viewBox="0 0 48 32" width="44" height="29" fill="none">
              <path
                d={getHullPath(wreck.vessel_class_id)}
                stroke="#22d3ee"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M2 27Q12 24 24 27T46 27" stroke="#b8894f" strokeWidth="1.2" strokeOpacity="0.7" />
            </svg>
          )}
        </div>
        <span className="rank-chip mono">#{wreck.rank}</span>
        <span className="depth-chip mono">{formatDepthShort(wreck.depth_m)}</span>
      </div>

      <div className="wreck-card-body">
        <p className="eyebrow">{wreck.basin_name}</p>
        <h3>
          <Link to={`/wrecks/${wreck.id}/`}>{wreck.name}</Link>
        </h3>
        <p className="wreck-card-summary muted">{wreck.summary}</p>
      </div>

      <div className="wreck-card-meta">
        <span className="pill-tag">{wreck.vessel_class_name}</span>
        <span className="pill-tag bronze-pill">{wreck.sank_display}</span>
        {wreck.unesco_or_protected && <span className="pill-tag protected-pill">Protected</span>}
      </div>

      <dl className="wreck-card-stats">
        <div>
          <dt>Cause</dt>
          <dd>{wreck.cause_name}</dd>
        </div>
        <div>
          <dt>Lives Lost</dt>
          <dd className="mono">{formatNumber(wreck.lives_lost)}</dd>
        </div>
        <div>
          <dt>Depth Rank</dt>
          <dd className="mono">#{wreck.depth_rank}</dd>
        </div>
      </dl>
    </article>
  );
}
