import { describe, expect, it } from 'vitest';
import {
  basinsMap,
  causesMap,
  computeGreatCircleKm,
  dataset,
  erasMap,
  estimatePressureAtm,
  formatCoords,
  formatDepth,
  formatLength,
  formatSankYear,
  getDepthZone,
  statusesMap,
  vesselClassesMap,
  wrecksMap,
} from './db';
import { WRECK_LISTS } from './lists';

const REQUIRED_WRECKS = [
  'rms-titanic',
  'rms-lusitania',
  'hmhs-britannic',
  'ss-edmund-fitzgerald',
  'uss-arizona',
  'bismarck',
  'yamato',
  'endurance',
  'vasa',
  'mary-rose',
  'uss-indianapolis',
  'uss-samuel-b-roberts',
  'uss-johnston',
  'hms-hood',
  'ss-andrea-doria',
  'ms-estonia',
  'costa-concordia',
  'mv-wilhelm-gustloff',
  'queen-annes-revenge',
  'nuestra-senora-de-atocha',
  'antikythera-wreck',
  'uluburun-shipwreck',
  'hms-terror',
  'hms-erebus',
  'ss-sultana',
  'rms-empress-of-ireland',
  'ss-eastland',
  'uss-yorktown-cv5',
  'hms-prince-of-wales',
  'hms-repulse',
  'sms-dresden',
  'ss-thistlegorm',
  'usat-liberty',
  'ss-yongala',
  'hmas-sydney',
  'rms-laconia',
  'uss-monitor',
  'h-l-hunley',
  'uss-maine',
  'batavia',
  'whydah-gally',
  'san-jose-1708',
  'flor-de-la-mar',
  'skuldelev-ships',
  'oseberg-ship',
  'k-141-kursk',
  'uss-thresher',
  'uss-scorpion',
  'mv-dona-paz',
  'ss-central-america',
];

describe('Wreck Index normalized dataset', () => {
  it('contains exactly 100 unique shipwrecks ranked 1..100', () => {
    expect(dataset.wrecks).toHaveLength(100);
    expect(dataset.counts.wrecks).toBe(100);
    const ids = new Set(dataset.wrecks.map((w) => w.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.wrecks.map((w) => w.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all required iconic shipwrecks', () => {
    for (const id of REQUIRED_WRECKS) {
      expect(wrecksMap.has(id), `Missing required wreck: ${id}`).toBe(true);
    }
  });

  it('covers 8 basins, 9 classes, 7 causes, 6 eras, and 5 statuses with zero unused lookups', () => {
    expect(dataset.basins).toHaveLength(8);
    expect(dataset.vessel_classes).toHaveLength(9);
    expect(dataset.causes).toHaveLength(7);
    expect(dataset.eras).toHaveLength(6);
    expect(dataset.statuses).toHaveLength(5);

    expect(new Set(dataset.wrecks.map((w) => w.basin_id)).size).toBe(8);
    expect(new Set(dataset.wrecks.map((w) => w.vessel_class_id)).size).toBe(9);
    expect(new Set(dataset.wrecks.map((w) => w.cause_id)).size).toBe(7);
    expect(new Set(dataset.wrecks.map((w) => w.era_id)).size).toBe(6);
    expect(new Set(dataset.wrecks.map((w) => w.status_id)).size).toBe(5);
  });

  it('enforces foreign keys, numeric bounds, coordinates, and rankings', () => {
    for (const w of dataset.wrecks) {
      expect(basinsMap.has(w.basin_id)).toBe(true);
      expect(vesselClassesMap.has(w.vessel_class_id)).toBe(true);
      expect(causesMap.has(w.cause_id)).toBe(true);
      expect(erasMap.has(w.era_id)).toBe(true);
      expect(statusesMap.has(w.status_id)).toBe(true);

      expect(w.depth_m).toBeGreaterThan(0);
      expect(w.length_m).toBeGreaterThan(0);
      expect(w.displacement_or_tonnage).toBeGreaterThan(0);
      expect(w.lives_lost).toBeGreaterThanOrEqual(0);
      expect(w.survivors).toBeGreaterThanOrEqual(0);
      expect(w.origin_lat).toBeGreaterThanOrEqual(-90);
      expect(w.origin_lat).toBeLessThanOrEqual(90);
      expect(w.origin_lon).toBeGreaterThanOrEqual(-180);
      expect(w.origin_lon).toBeLessThanOrEqual(180);
      expect(w.wreck_lat).toBeGreaterThanOrEqual(-90);
      expect(w.wreck_lat).toBeLessThanOrEqual(90);
      expect(w.wreck_lon).toBeGreaterThanOrEqual(-180);
      expect(w.wreck_lon).toBeLessThanOrEqual(180);
      expect(w.depth_rank).toBeGreaterThanOrEqual(1);
      expect(w.depth_rank).toBeLessThanOrEqual(100);
      expect(w.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 8 Top 10 lists with 10 unique entries each', () => {
    expect(WRECK_LISTS).toHaveLength(8);
    for (const def of WRECK_LISTS) {
      const items = def.filterSort(dataset.wrecks);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslink targets', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(25);
    for (const w of dataset.wrecks) {
      for (const link of w.crosslinks) {
        expect(['military', 'deepsea', 'landmark']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }
  });

  it('formats units, coordinates, pressure, depth zones, and great-circle distances', () => {
    expect(formatDepth(3800)).toContain('3,800 m');
    expect(formatDepth(3800)).toContain('12,467 ft');
    expect(formatLength(269.1)).toContain('269.1 m');
    expect(formatSankYear(1912)).toBe('1912 CE');
    expect(formatSankYear(-65)).toBe('65 BCE');
    expect(formatCoords(41.726, -49.948)).toBe('41.726° N, 49.948° W');
    expect(estimatePressureAtm(3800)).toBeGreaterThan(370);
    expect(getDepthZone(6895).id).toBe('hadal');
    expect(getDepthZone(30).id).toBe('recreational');
    expect(computeGreatCircleKm(50.897, -1.404, 41.726, -49.948)).toBeGreaterThan(3500);
  });
});
