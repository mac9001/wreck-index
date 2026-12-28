// Builds db/wrecks.sqlite (foreign keys + CHECK constraints enforced) and src/data/wrecks.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/wrecks.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE basins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE vessel_classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE causes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE wrecks (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  basin_id TEXT NOT NULL REFERENCES basins(id),
  vessel_class_id TEXT NOT NULL REFERENCES vessel_classes(id),
  cause_id TEXT NOT NULL REFERENCES causes(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  origin_name TEXT NOT NULL,
  origin_lat REAL NOT NULL CHECK (origin_lat BETWEEN -90 AND 90),
  origin_lon REAL NOT NULL CHECK (origin_lon BETWEEN -180 AND 180),
  wreck_lat REAL NOT NULL CHECK (wreck_lat BETWEEN -90 AND 90),
  wreck_lon REAL NOT NULL CHECK (wreck_lon BETWEEN -180 AND 180),
  destination_name TEXT NOT NULL,
  sank_year INTEGER NOT NULL,
  sank_display TEXT NOT NULL,
  discovered_year INTEGER,
  depth_m REAL NOT NULL CHECK (depth_m > 0),
  length_m REAL NOT NULL CHECK (length_m > 0),
  displacement_or_tonnage REAL NOT NULL CHECK (displacement_or_tonnage > 0),
  tonnage_label TEXT NOT NULL,
  lives_lost INTEGER NOT NULL CHECK (lives_lost >= 0),
  survivors INTEGER NOT NULL CHECK (survivors >= 0),
  unesco_or_protected INTEGER NOT NULL CHECK (unesco_or_protected IN (0, 1)),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  voyage_note TEXT NOT NULL,
  discovery_note TEXT NOT NULL
);
CREATE TABLE wreck_crosslinks (
  wreck_id TEXT NOT NULL REFERENCES wrecks(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('military', 'deepsea', 'landmark')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (wreck_id, target_site, target_slug)
);
`);

const tables = ['basins', 'vessel_classes', 'causes', 'eras', 'statuses', 'wrecks', 'wreck_crosslinks'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const basins = all('SELECT * FROM basins ORDER BY sort_order');
const vesselClasses = all('SELECT * FROM vessel_classes ORDER BY sort_order');
const causes = all('SELECT * FROM causes ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const wreckRows = all('SELECT * FROM wrecks ORDER BY rank');
const crossRows = all('SELECT * FROM wreck_crosslinks ORDER BY wreck_id, target_site, target_name');

if (wreckRows.length !== 100) {
  throw new Error(`Expected exactly 100 wrecks, found ${wreckRows.length}`);
}

const basinById = new Map(basins.map((b) => [b.id, b]));
const classById = new Map(vesselClasses.map((v) => [v.id, v]));
const causeById = new Map(causes.map((c) => [c.id, c]));
const eraById = new Map(eras.map((e) => [e.id, e]));
const statusById = new Map(statuses.map((s) => [s.id, s]));

const byDepth = [...wreckRows].sort((a, b) => b.depth_m - a.depth_m || a.rank - b.rank);
const depthRank = new Map(byDepth.map((w, i) => [w.id, i + 1]));

const byLength = [...wreckRows].sort((a, b) => b.length_m - a.length_m || a.rank - b.rank);
const lengthRank = new Map(byLength.map((w, i) => [w.id, i + 1]));

const byLoss = [...wreckRows].sort((a, b) => b.lives_lost - a.lives_lost || a.rank - b.rank);
const lossRank = new Map(byLoss.map((w, i) => [w.id, i + 1]));

const byAge = [...wreckRows].sort((a, b) => a.sank_year - b.sank_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((w, i) => [w.id, i + 1]));

const wrecks = wreckRows.map((w) => {
  const crosslinks = crossRows
    .filter((x) => x.wreck_id === w.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  const discoveryGap =
    w.discovered_year !== null && w.discovered_year >= w.sank_year ? w.discovered_year - w.sank_year : null;
  return {
    ...w,
    unesco_or_protected: Boolean(w.unesco_or_protected),
    basin_name: basinById.get(w.basin_id)?.name ?? w.basin_id,
    vessel_class_name: classById.get(w.vessel_class_id)?.name ?? w.vessel_class_id,
    cause_name: causeById.get(w.cause_id)?.name ?? w.cause_id,
    era_name: eraById.get(w.era_id)?.name ?? w.era_id,
    status_name: statusById.get(w.status_id)?.name ?? w.status_id,
    depth_rank: depthRank.get(w.id),
    length_rank: lengthRank.get(w.id),
    loss_rank: lossRank.get(w.id),
    age_rank: ageRank.get(w.id),
    discovery_gap_years: discoveryGap,
    crosslinks,
  };
});

// Ensure every lookup value is referenced at least once
for (const [label, list, key] of [
  ['basins', basins, 'basin_id'],
  ['vessel_classes', vesselClasses, 'vessel_class_id'],
  ['causes', causes, 'cause_id'],
  ['eras', eras, 'era_id'],
  ['statuses', statuses, 'status_id'],
]) {
  const used = new Set(wrecks.map((w) => w[key]));
  const unused = list.filter((x) => !used.has(x.id)).map((x) => x.id);
  if (unused.length > 0) {
    throw new Error(`Unused ${label}: ${unused.join(', ')}`);
  }
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    wrecks: wrecks.length,
    basins: basins.length,
    vessel_classes: vesselClasses.length,
    causes: causes.length,
    eras: eras.length,
    statuses: statuses.length,
    protected: wrecks.filter((w) => w.unesco_or_protected).length,
    located: wrecks.filter((w) => w.status_id !== 'location-approximate').length,
    diveable: wrecks.filter((w) => w.status_id === 'diveable-wreck').length,
    crosslinks: crossRows.length,
    total_lives_lost: wrecks.reduce((acc, w) => acc + w.lives_lost, 0),
  },
  basins,
  vessel_classes: vesselClasses,
  causes,
  eras,
  statuses,
  wrecks,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/wrecks.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/wrecks.sqlite and src/data/wrecks.json: ${wrecks.length} wrecks across ${basins.length} basins, ${vesselClasses.length} classes, ${causes.length} causes, ${eras.length} eras, ${statuses.length} statuses, ${crossRows.length} crosslinks.`
);
