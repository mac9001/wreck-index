import rawData from './wrecks.json';
import type { CrosslinkSite, LookupItem, Wreck, WrecksDataset } from '../types';

export const dataset = rawData as WrecksDataset;

export const basinsMap = new Map<string, LookupItem>(dataset.basins.map((b) => [b.id, b]));
export const vesselClassesMap = new Map<string, LookupItem>(dataset.vessel_classes.map((v) => [v.id, v]));
export const causesMap = new Map<string, LookupItem>(dataset.causes.map((c) => [c.id, c]));
export const erasMap = new Map<string, LookupItem>(dataset.eras.map((e) => [e.id, e]));
export const statusesMap = new Map<string, LookupItem>(dataset.statuses.map((s) => [s.id, s]));
export const wrecksMap = new Map<string, Wreck>(dataset.wrecks.map((w) => [w.id, w]));

export const MILITARY_SITE_URL = (
  import.meta.env.VITE_MILITARY_SITE_URL ?? 'https://militaryindex.mainindex.fun'
).replace(/\/$/, '');

export const DEEPSEA_SITE_URL = (
  import.meta.env.VITE_DEEPSEA_SITE_URL ?? 'https://deepindex.mainindex.fun'
).replace(/\/$/, '');

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'military') return `${MILITARY_SITE_URL}/platforms/${slug}/`;
  if (site === 'deepsea') return `${DEEPSEA_SITE_URL}/species/${slug}/`;
  return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'military') return 'Military Index';
  if (site === 'deepsea') return 'Deep Sea Creatures';
  return 'World Landmarks';
}

export interface DepthZoneInfo {
  id: string;
  label: string;
  range: string;
  description: string;
}

export function getDepthZone(depthM: number): DepthZoneInfo {
  if (depthM <= 40) {
    return {
      id: 'recreational',
      label: 'Recreational Scuba Zone',
      range: '0–40 m',
      description: 'Sunlight penetrates reliably; hulls support coral ecosystems and open-water sport divers.',
    };
  }
  if (depthM <= 200) {
    return {
      id: 'epipelagic',
      label: 'Shelf / Technical Zone',
      range: '41–200 m',
      description: 'Sunlit to twilight continental shelf demanding mixed-gas technical diving or ROV imaging.',
    };
  }
  if (depthM <= 1000) {
    return {
      id: 'mesopelagic',
      label: 'Twilight (Mesopelagic)',
      range: '201–1,000 m',
      description: 'Dim blue light fades quickly below 200 m; cold temperatures and currents slow hull decay.',
    };
  }
  if (depthM <= 4000) {
    return {
      id: 'bathypelagic',
      label: 'Midnight (Bathypelagic)',
      range: '1,001–4,000 m',
      description: 'Perpetual darkness and crushing pressure near 100–400 atmospheres; reachable only via ROV or submersible.',
    };
  }
  if (depthM <= 6000) {
    return {
      id: 'abyssopelagic',
      label: 'Abyssal Zone',
      range: '4,001–6,000 m',
      description: 'Near-freezing ocean floor plains above 400–600 atm where steel corrosion slows into iron-oxide rusticles.',
    };
  }
  return {
    id: 'hadal',
    label: 'Hadal Trench Slope',
    range: '> 6,000 m',
    description: 'Extreme ocean trench depths exceeding 600 atmospheres, accessible only to full-ocean-depth submersibles.',
  };
}

export function formatDepth(m: number): string {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatDepthShort(m: number): string {
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

export function formatLength(m: number): string {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatLengthShort(m: number): string {
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

export function formatSankYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return `${year} CE`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

export function estimatePressureAtm(depthM: number): number {
  return Math.round((1 + depthM / 10.06) * 10) / 10;
}

export function computeGreatCircleKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getWreckStandings(wreck: Wreck) {
  const byBasin = dataset.wrecks
    .filter((w) => w.basin_id === wreck.basin_id)
    .sort((a, b) => b.depth_m - a.depth_m || a.rank - b.rank);
  const byClass = dataset.wrecks
    .filter((w) => w.vessel_class_id === wreck.vessel_class_id)
    .sort((a, b) => b.length_m - a.length_m || a.rank - b.rank);
  return {
    depthRank: wreck.depth_rank,
    lengthRank: wreck.length_rank,
    lossRank: wreck.loss_rank,
    ageRank: wreck.age_rank,
    basinRank: byBasin.findIndex((w) => w.id === wreck.id) + 1,
    basinTotal: byBasin.length,
    classRank: byClass.findIndex((w) => w.id === wreck.id) + 1,
    classTotal: byClass.length,
  };
}

export function getGlobalAverages() {
  const n = dataset.wrecks.length || 1;
  const avgDepth = Math.round(dataset.wrecks.reduce((acc, w) => acc + w.depth_m, 0) / n);
  const maxDepth = Math.max(...dataset.wrecks.map((w) => w.depth_m));
  const avgLength = Math.round(dataset.wrecks.reduce((acc, w) => acc + w.length_m, 0) / n);
  return { avgDepth, maxDepth, avgLength };
}

export const DEPTH_BENCHMARKS = [
  { id: 'scuba', label: 'Rec. Scuba Limit', depthM: 40, color: '#22d3ee' },
  { id: 'liberty', label: 'Statue of Liberty', depthM: 93, color: '#94b2c2' },
  { id: 'eiffel', label: 'Eiffel Tower', depthM: 330, color: '#d4a56a' },
  { id: 'sub', label: 'Nuclear Sub Depth', depthM: 450, color: '#38bdf8' },
  { id: 'burj', label: 'Burj Khalifa', depthM: 828, color: '#eab308' },
  { id: 'titanic', label: 'RMS Titanic', depthM: 3800, color: '#06b6d4' },
  { id: 'sammy-b', label: 'USS Samuel B. Roberts', depthM: 6895, color: '#b8894f' },
] as const;
