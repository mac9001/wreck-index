import type { ListMetricKey, Wreck, WreckListDef } from '../types';
import { dataset, formatDepthShort, formatLengthShort, formatNumber, formatSankYear } from './db';

export const WRECK_LISTS: WreckListDef[] = [
  {
    id: 'deepest-wrecks',
    eyebrow: 'Hadal & Abyssal',
    title: 'Deepest Confirmed Shipwrecks',
    shortTitle: 'Deepest Wrecks',
    shortDesc: 'Ten visually confirmed ocean wrecks resting from 4,791 m to 6,895 m—deeper than most bathypelagic marine life.',
    metricKey: 'depth_m',
    metricLabel: 'Depth',
    methodology: 'Ranked descending by confirmed seabed depth in meters, excluding unlocated approximate sites.',
    intro: [
      'Deep-ocean shipwreck exploration transformed in the late 2010s and early 2020s with autonomous underwater vehicles (AUVs), synthetic-aperture sonar, and full-ocean-depth crewed submersibles. Vessels lost during World War II across the Philippine Sea and South Atlantic sit far deeper than RMS Titanic (3,800 m) inside crushing hydrostatic pressures exceeding 500 to 680 atmospheres.',
      'Cold temperatures near 1–2 °C and limited dissolved oxygen slow biological decay at abyssal depths, leaving paint markings, riveted hull numbers, and deck equipment extraordinarily crisp decades after sinking.',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter((w) => w.status_id !== 'location-approximate')
        .sort((a, b) => b.depth_m - a.depth_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'greatest-loss-of-life',
    eyebrow: 'Maritime Tragedies',
    title: 'Greatest Loss of Life at Sea',
    shortTitle: 'Deadliest Sinkings',
    shortDesc: 'The ten highest-casualty sinkings in Wreck Index, spanning wartime refugee liners, peacetime ferries, and capital ships.',
    metricKey: 'lives_lost',
    metricLabel: 'Lives Lost',
    methodology: 'Ranked descending by widely cited historical fatality estimates.',
    intro: [
      'History’s deadliest maritime losses rarely resemble gradual Hollywood abandonments. Extreme overcrowding on wartime evacuation liners such as MV Wilhelm Gustloff and MV Armenia, night ferry collisions like MV Doña Paz, and instantaneous magazine detonations aboard HMS Hood and Yamato left passengers and crews only minutes to react.',
      'These tragedies directly drove international safety reform—from lifeboat capacity mandates following RMS Titanic and wireless watch standards after RMS Republic to modern Ro-Ro ferry bow-visor certification after MS Estonia.',
    ],
    filterSort: (wrecks) =>
      [...wrecks].sort((a, b) => b.lives_lost - a.lives_lost || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'famous-ocean-liners',
    eyebrow: 'Passenger Classics',
    title: 'Famous Ocean Liners & Cruise Ships',
    shortTitle: 'Ocean Liners',
    shortDesc: 'Iconic passenger vessels ranked by hull length, from Titanic and Britannic to Costa Concordia and Andrea Doria.',
    metricKey: 'length_m',
    metricLabel: 'Hull Length',
    methodology: 'Filtered to ocean-liner class vessels and ranked descending by overall hull length in meters.',
    intro: [
      'Steel-hulled passenger liners embodied national pride, speed records, and gilded engineering across the twentieth century. Whether lost to North Atlantic icebergs, wartime torpedoes, thick fog collisions, or coastal rock pinnacles, these massive vessels capture public imagination like no other category of shipwreck.',
      'Comparing Costa Concordia (290.2 m) beside Olympic-class sisters Titanic and Britannic (269.1 m) illustrates how modern cruise architecture expanded hull beam and superstructure height dramatically over the past century.',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter((w) => w.vessel_class_id === 'ocean-liner')
        .sort((a, b) => b.length_m - a.length_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'wwii-capital-ships',
    eyebrow: 'Naval Warfare',
    title: 'Iconic WWII Capital Ships',
    shortTitle: 'WWII Capital Ships',
    shortDesc: 'Ten legendary World War II battleships, battlecruisers, and heavy cruisers ranked by displacement.',
    metricKey: 'displacement_or_tonnage',
    metricLabel: 'Displacement',
    methodology: 'Filtered to world-wars battleships and cruisers (1939–1945) ranked descending by standard displacement tonnage.',
    intro: [
      'Between 1939 and 1945, heavy armor and massive naval rifles clashed decisively with rising carrier aviation. The losses of HMS Prince of Wales and Repulse off Malaya, Yamato and Musashi in the Pacific, and Bismarck and Hood in the North Atlantic closed the era of the big-gun dreadnought.',
      'Nearly every vessel listed here carries sovereign war-grave protection, honoring thousands of sailors entombed beneath steel hulls scattered from 12 m inside Pearl Harbor to nearly 5,500 m in the Philippine Sea.',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter(
          (w) =>
            w.vessel_class_id === 'battleship-cruiser' &&
            w.sank_year >= 1939 &&
            w.sank_year <= 1945
        )
        .sort((a, b) => b.displacement_or_tonnage - a.displacement_or_tonnage || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'great-lakes-wrecks',
    eyebrow: 'Freshwater Inland Seas',
    title: 'Great Lakes & River Wrecks',
    shortTitle: 'Great Lakes & Rivers',
    shortDesc: 'Cold freshwater bulk carriers, steamboats, schooners, and warships preserved across North America’s inland waters.',
    metricKey: 'length_m',
    metricLabel: 'Hull Length',
    methodology: 'Filtered to the great-lakes-rivers basin and ordered descending by hull length.',
    intro: [
      'Unlike saltwater oceans, the North American Great Lakes lack wood-boring shipworms and maintain near-freezing bottom temperatures year-round. As a result, timber schooners such as HMS Ontario (1780) and SS Rouse Simmons (1912) remain standing upright with masts and rigging remarkably intact over centuries.',
      'Late-autumn cyclones crossing Lake Superior, Huron, and Michigan repeatedly overwhelm steel ore freighters—creating legendary maritime mysteries led by SS Edmund Fitzgerald, SS Carl D. Bradley, and SS Daniel J. Morrell.',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter((w) => w.basin_id === 'great-lakes-rivers')
        .sort((a, b) => b.length_m - a.length_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'ancient-and-treasure',
    eyebrow: 'Antiquity & Bullion',
    title: 'Ancient & Treasure Galleon Wrecks',
    shortTitle: 'Ancient & Galleons',
    shortDesc: 'The ten oldest documented shipwrecks in Wreck Index, from Bronze Age Uluburun to Spanish silver galleons.',
    metricKey: 'sank_year',
    metricLabel: 'Year Lost',
    methodology: 'Filtered to ancient-classical and age-of-sail-galleon classes ordered chronologically from oldest to newest.',
    intro: [
      'Ancient Mediterranean trade hulls and early modern Spanish treasure galleons act as sealed archaeological time capsules. Because storms ended each voyage instantaneously, cargo holds preserve contemporary metallurgy, ceramics, astronomical instruments, and coinage untouched by centuries of land reuse.',
      'From the 3,300-year-old copper and tin ingots of Uluburun to the brass gears of the Antikythera mechanism and the billion-dollar bullion of San José, these wrecks anchor global maritime archaeology.',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter((w) => w.vessel_class_id === 'ancient-classical' || w.vessel_class_id === 'age-of-sail-galleon')
        .sort((a, b) => a.sank_year - b.sank_year || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'polar-exploration',
    eyebrow: 'Arctic & Antarctic',
    title: 'Polar & High-Latitude Wrecks',
    shortTitle: 'Polar Wrecks',
    shortDesc: 'Expedition vessels, Arctic battleships, and nuclear submarines resting in Weddell Sea ice, the Northwest Passage, and the Barents Sea.',
    metricKey: 'depth_m',
    metricLabel: 'Depth',
    methodology: 'Includes all polar-waters and polar-exploration wrecks (8) plus the highest-latitude sub-polar ocean casualties, ordered by polar classification and absolute latitude.',
    intro: [
      'Few marine environments rival polar seas for historical drama and archaeological preservation. Crushing multi-year pack ice claimed Ernest Shackleton’s Endurance, Sir John Franklin’s HMS Erebus and HMS Terror, and HMS Investigator—yet those same frigid waters repelled wood-eating organisms, keeping masts, helms, and cabin windows intact.',
      'Beyond heroic sail-and-steam expeditions, the northern Denmark Strait, Barents Sea, and Norwegian Sea also hold iconic wartime and Cold War tragedies including HMS Hood, KMS Scharnhorst, K-141 Kursk, and titanium-hulled K-278 Komsomolets.',
    ],
    filterSort: (wrecks) =>
      [...wrecks]
        .sort((a, b) => {
          const ap = a.basin_id === 'polar-waters' || a.vessel_class_id === 'polar-exploration' ? 1 : 0;
          const bp = b.basin_id === 'polar-waters' || b.vessel_class_id === 'polar-exploration' ? 1 : 0;
          if (bp !== ap) return bp - ap;
          return Math.abs(b.wreck_lat) - Math.abs(a.wreck_lat) || b.depth_m - a.depth_m;
        })
        .slice(0, 10),
  },
  {
    id: 'shallow-diveable-wrecks',
    eyebrow: 'Scuba Classics',
    title: 'Best Shallow Diveable Wrecks',
    shortTitle: 'Diveable Wrecks',
    shortDesc: 'Ten iconic wreck sites reachable between 15 m and 73 m—spanning Red Sea cargo ships, Chuuk Lagoon, Cyprus, and Vanuatu.',
    metricKey: 'depth_m',
    metricLabel: 'Depth',
    methodology: 'Filtered to diveable-wreck status between 15 m and 80 m depth, ranked descending by hull length to highlight monumental dives.',
    intro: [
      'World-famous scuba wrecks blend dramatic maritime history with thriving artificial-reef ecology. From the upright WWII tanks and motorcycles inside Egypt’s SS Thistlegorm to the massive intact troopship SS President Coolidge and truck-laden MS Zenobia, shallow coastal losses turn industrial steel into living marine classrooms.',
      'Diving depth governs accessibility sharply: sites under 40 m welcome certified recreational divers, while technical trimix expeditions descend carefully to SS Andrea Doria (73 m) or HMHS Britannic (120 m, permit only).',
    ],
    filterSort: (wrecks) =>
      wrecks
        .filter((w) => w.status_id === 'diveable-wreck' && w.depth_m >= 15 && w.depth_m <= 80)
        .sort((a, b) => b.length_m - a.length_m || a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, WreckListDef>(WRECK_LISTS.map((l) => [l.id, l]));

export function getListWrecks(listId: string): Wreck[] {
  const def = listsMap.get(listId);
  if (!def) return [];
  return def.filterSort(dataset.wrecks);
}

export function formatListMetric(wreck: Wreck, key: ListMetricKey): string {
  if (key === 'depth_m') return formatDepthShort(wreck.depth_m);
  if (key === 'lives_lost') return formatNumber(wreck.lives_lost);
  if (key === 'length_m') return formatLengthShort(wreck.length_m);
  if (key === 'sank_year') return formatSankYear(wreck.sank_year);
  return wreck.tonnage_label;
}
