export type CrosslinkSite = 'military' | 'deepsea' | 'landmark';

export interface LookupItem {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Crosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Wreck {
  rank: number;
  id: string;
  name: string;
  basin_id: string;
  basin_name: string;
  vessel_class_id: string;
  vessel_class_name: string;
  cause_id: string;
  cause_name: string;
  era_id: string;
  era_name: string;
  status_id: string;
  status_name: string;
  origin_name: string;
  origin_lat: number;
  origin_lon: number;
  wreck_lat: number;
  wreck_lon: number;
  destination_name: string;
  sank_year: number;
  sank_display: string;
  discovered_year: number | null;
  discovery_gap_years: number | null;
  depth_m: number;
  length_m: number;
  displacement_or_tonnage: number;
  tonnage_label: string;
  lives_lost: number;
  survivors: number;
  unesco_or_protected: boolean;
  wikipedia_slug: string;
  summary: string;
  voyage_note: string;
  discovery_note: string;
  depth_rank: number;
  length_rank: number;
  loss_rank: number;
  age_rank: number;
  crosslinks: Crosslink[];
}

export interface WrecksDataset {
  generatedAt: string;
  counts: {
    wrecks: number;
    basins: number;
    vessel_classes: number;
    causes: number;
    eras: number;
    statuses: number;
    protected: number;
    located: number;
    diveable: number;
    crosslinks: number;
    total_lives_lost: number;
  };
  basins: LookupItem[];
  vessel_classes: LookupItem[];
  causes: LookupItem[];
  eras: LookupItem[];
  statuses: LookupItem[];
  wrecks: Wreck[];
}

export interface FaqEntry {
  q: string;
  a: string;
}

export type ListMetricKey = 'depth_m' | 'lives_lost' | 'length_m' | 'sank_year' | 'displacement_or_tonnage';

export interface WreckListDef {
  id: string;
  eyebrow: string;
  title: string;
  shortTitle: string;
  shortDesc: string;
  metricKey: ListMetricKey;
  metricLabel: string;
  methodology: string;
  intro: string[];
  filterSort: (wrecks: Wreck[]) => Wreck[];
}
