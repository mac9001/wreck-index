import type { FaqEntry, Wreck } from '../types';
import {
  basinsMap,
  causesMap,
  computeGreatCircleKm,
  dataset,
  erasMap,
  estimatePressureAtm,
  formatCoords,
  formatDepth,
  formatDepthShort,
  formatLength,
  formatLengthShort,
  formatNumber,
  formatSankYear,
  getDepthZone,
  statusesMap,
  vesselClassesMap,
} from './db';

const BASIN_GUIDES: Record<string, { overview: string; environment: string }> = {
  'north-atlantic': {
    overview:
      'The North Atlantic dominates recorded maritime history because two centuries of dense transatlantic passenger liners, wartime supply convoys, and early colonial treasure routes crisscrossed the same narrow corridor between Europe and North America.',
    environment:
      'Subpolar cold currents from Greenland clash with the warm Gulf Stream to spawn persistent advection fog, towering winter gales, and drifting Newfoundland icebergs—while abyssal depths from 3,000 m to 5,000 m swallow ships far beyond recreational reach.',
  },
  'south-atlantic': {
    overview:
      'Spanning the Río de la Plata estuary, Cape routes around southern Africa, and vast mid-ocean plains off Saint Helena, the South Atlantic hosts both iconic surface-raider actions and record-depth World War II merchant losses.',
    environment:
      'Broad open fetches between South America and Africa expose vessels to unpredictable subtropical squalls and isolate deep-water wreck fields thousands of kilometers from the nearest port or survey base.',
  },
  pacific: {
    overview:
      'Containing Earth’s deepest ocean trenches and widest naval aviation battlefields, the Pacific Ocean shelters the world’s deepest confirmed shipwrecks alongside pristine tropical lagoon dive museums in Micronesia and Vanuatu.',
    environment:
      'Western Pacific typhoons, volcanic island shelves, and the steep slopes of the Philippine Trench produce stark contrasts between sunlit 12–35 m coral wrecks and near-hadal 6,460–6,895 m abyssal battlefields.',
  },
  'indian-ocean': {
    overview:
      'For millennia the Indian Ocean connected East Africa, Arabia, India, Southeast Asia, and Australia through predictable seasonal monsoon trade winds—preserving Tang Dynasty dhows, European spice-fleet carracks, and WWII cruisers.',
    environment:
      'Treacherous uncharted coral reefs along Western Australia’s Abrolhos Islands, fierce summer tropical cyclones in the Coral Sea margins, and deep shelf drop-offs create both fragile shallow archaeological sites and isolated deep graves.',
  },
  'mediterranean-black': {
    overview:
      'Enclosed, largely tide-free, and central to ancient civilizations, the Mediterranean and Black Seas form Earth’s richest archive of Bronze Age, Hellenistic, and Roman maritime trade—complemented by dramatic 20th-century liners and supply ships.',
    environment:
      'Clear high-salinity Mediterranean water reveals rocky headlands and diveable cargo holds vividly, while below roughly 150 m the anoxic, hydrogen-sulfide-rich Black Sea suppresses wood-boring worms to preserve timber wrecks like MV Armenia remarkably intact.',
  },
  'north-baltic': {
    overview:
      'Strategic European chokepoints across the English Channel, Scapa Flow, and the Baltic Sea generated intense naval warfare from Tudor armadas and Sweden’s 17th-century empire through two World Wars.',
    environment:
      'Low salinity and cold bottom water in the Baltic prevent shipworm (Teredo navalis) infestation, explaining why wooden hulls like Vasa and Mars (Makalös) survive centuries with ornate carvings intact.',
  },
  'polar-waters': {
    overview:
      'Arctic and Antarctic waterways drew explorers pursuing the Northwest Passage and South Pole, followed by brutal World War II convoy runs and Cold War nuclear submarine patrols.',
    environment:
      'Crushing multi-year sea ice sinks even stout reinforced hulls, yet near-freezing temperatures below 0 °C act as a natural cold-storage museum keeping ropes, window glass, and structural decks exceptionally well preserved.',
  },
  'great-lakes-rivers': {
    overview:
      'North America’s inland seas and major navigable rivers carried vast quantities of iron ore, grain, lumber, and passengers across boom-era industrial corridors—turning sudden freshwater gales into national tragedies.',
    environment:
      'Absence of saltwater shipworms and cold year-round deep freshwater turn Lake Superior, Huron, Michigan, and Ontario into extraordinary preservation chambers where centuries-old masts still rise upright into clear darkness.',
  },
};

const CLASS_GUIDES: Record<string, { overview: string; engineering: string }> = {
  'ocean-liner': {
    overview:
      'Purpose-built passenger liners and modern cruise ships maximize speed, comfort, and high-capacity accommodation across scheduled ocean corridors or resort itineraries.',
    engineering:
      'Tall multi-deck superstructures, extensive interior hallways, and high watertight-bulkhead sensitivity mean side collisions, flooding, or rapid listing events carry severe evacuation consequences unless stability and lifeboat training keep pace.',
  },
  'battleship-cruiser': {
    overview:
      'Capital ships represent the pinnacle of armored naval steel construction, carrying heavy gun turrets, thick belt armor, and vast propulsion plants intended to survive direct shellfire.',
    engineering:
      'High-explosive ammunition magazines and dense compartmentalization explain why armor-piercing bombs or plunging salvoes can cause catastrophic instant detonations—yet surviving steel hulls endure remarkably well across ocean basins.',
  },
  'destroyer-escort': {
    overview:
      'Built for speed, anti-submarine screening, and torpedo assaults, destroyers and destroyer escorts sacrifice heavy armor plate for maneuverability and rapid-firing deck guns.',
    engineering:
      'Lighter scantlings allow rapid diving and acceleration, though direct heavy-cruiser or battleship gunfire rapidly overwhelms unarmored plating during close-range surface actions.',
  },
  submarine: {
    overview:
      'Submarines operate in a uniquely unforgiving medium where hull integrity, reactor safety, piping joints, and battery compartments leave almost no margin for emergency failure.',
    engineering:
      'Steel or titanium pressure hulls resist tremendous hydrostatic load down to rated test depths; once flooding forces descent below crush depth, catastrophic implosion occurs in milliseconds.',
  },
  'aircraft-carrier': {
    overview:
      'Aircraft carriers displaced battleships as the decisive capital ship of naval warfare by turning floating hulls into mobile airfields launching scout planes, fighters, and torpedo bombers.',
    engineering:
      'Expansive hangar decks packed with volatile aviation gasoline, ordnance carts, and fueling hoses make carriers acutely vulnerable to chain-reaction fires after even a handful of accurate dive-bomber strikes.',
  },
  'merchant-freighter': {
    overview:
      'Cargo steamers, iron-ore bulk carriers, supply ships, and vehicle Ro-Ro ferries form the economic backbone of global maritime transport across both oceans and inland seas.',
    engineering:
      'Wide open cargo holds, shifting bulk loads, and heavy deck hatches concentrate structural stress amidships during high seas—making hull-plate fatigue, bow-visor integrity, and cargo securing central to survivability.',
  },
  'age-of-sail-galleon': {
    overview:
      'Timber-hulled warships, Spanish treasure galleons, East Indiamen, and pirate frigates relied entirely on wind rigging, oak ribs, hemp lines, and iron or bronze broadside cannons.',
    engineering:
      'Top-heavy double gun decks, heavy ballast stones, and uncertain longitudinal navigation routinely exposed wooden vessels to sudden capsizing, hurricane lee shores, and reef groundings.',
  },
  'ancient-classical': {
    overview:
      'Bronze Age, Greek, Roman, Tang Dynasty, and Viking ships reveal how early mariners built seaworthy craft using mortise-and-tenon joinery, stitched coconut coir planking, or overlapping clinker oak strakes.',
    engineering:
      'Though modest in tonnage compared to modern steel ships, cargo loads of amphorae, raw copper ingots, stone columns, and porcelain preserve priceless snapshots of ancient trade networks.',
  },
  'polar-exploration': {
    overview:
      'Ice-strengthened exploration ships combined dense oak framing, iron-shod bows, and auxiliary steam propulsion to winter inside polar pack ice during uncharted geographical expeditions.',
    engineering:
      'Rounded hulls designed to lift upward under lateral pressure resist mild pack ice well, but sustained multi-year pressure ridges eventually crush beams and force overland sledge evacuations.',
  },
};

const CAUSE_GUIDES: Record<string, string> = {
  'torpedo-combat':
    'Hostile combat losses account for the largest cluster of twentieth-century deep-sea wrecks, reflecting global naval warfare spanning submarine wolfpacks, air-dropped torpedoes, armor-piercing bombs, and laid sea mines. Modern forensic sonar scans frequently reveal blast entry holes, collapsed gun turrets, and severed hulls confirming battle accounts.',
  'storm-weather':
    'Extreme weather overwhelms ships through compounding mechanisms: loss of propulsion, shifting cargo, deck-hatch flooding, rogue wave impact, and extreme hogging or sagging stresses. Historical storm tragedies directly catalyzed weather-forecasting networks, seasonal load-line marks, and wireless distress regulations.',
  'iceberg-collision':
    'Glacial icebergs and steel-on-steel ship collisions occur disproportionately where cold-current fogbanks cross congested shipping approaches. Sudden hull breaches along several adjacent compartments rapidly exceed reserve buoyancy, leaving crews far less time than fires or slow leaks.',
  'reef-grounding':
    'Before GPS and satellite bathymetry, uncharted coral heads, shifting sandbars, and coastal pinnacles tore open countless vessels following dead-reckoning errors. Because reef losses generally settle in shallow 5–55 m water, they dominate archaeological excavations and recreational wreck diving.',
  'explosion-fire':
    'Onboard fires and detonations rank among the fastest, most lethal hazards at sea—whether driven by coal dust, patched steam boilers, volatile aviation fuel, leaking torpedo propellants, or black-powder magazines. Rapid smoke and radiant heat frequently cut off muster stations before lifeboats launch.',
  'structural-foundering':
    'Structural foundering covers vessels whose primary hull envelope failed through brittle steel cracking, open gunports, bow-visor latch shearing, unstable center of gravity, crushing pack ice, or deep-diving crush-depth implosion—often driving sweeping engineering codes afterward.',
  scuttled:
    'Deliberately sunk hulls preserve intentional human decisions: denying warships to advancing enemies (Admiral Graf Spee, SMS Cöln), fortifying medieval fjords against raiders (Skuldelev ships), or establishing permanent reef sanctuaries after diplomatic incidents.',
};

const ERA_GUIDES: Record<string, string> = {
  'ancient-classical':
    'Dating prior to 500 CE, ancient maritime wrecks anchor Mediterranean archaeology. Amphora mounds stabilize hull timbers beneath protective seabed sand, allowing divers and ROVs to study lost trade routes, bronze sculpture workshops, and early gear-driven astronomy.',
  'medieval-viking':
    'Between 500 and 1500 CE, maritime networks linked Tang Dynasty China with Abbasid Iraq across Indian Ocean monsoons while clinker-built Viking longships connected Ireland, Norway, and Denmark across northern seas.',
  'age-of-sail':
    'From 1500 to 1850, globalized sail trade connected Europe, Africa, Asia, and the Americas with silver galleons, East India spice ships, and naval line-of-battle fleets—many lost to hurricanes, piracy, and naval blockades before accurate marine chronometers.',
  'steam-industrial':
    'The 1851–1913 industrial transition paired coal-fired boilers, screw propellers, and riveted iron or steel hulls with soaring passenger demand. Early ironclads, polar steamships, and transatlantic icons reshaped global speed records—and maritime law.',
  'world-wars':
    'Two global conflicts between 1914 and 1945 sent thousands of merchantmen, liners, submarines, carriers, and battleships to the ocean floor, leaving sovereign war graves scattered across virtually every navigable ocean basin.',
  'modern-era':
    'Post-1945 shipwrecks reflect Cold War nuclear deterrence, colossal bulk carriers on the Great Lakes, high-density passenger ferries, and mega-cruise tourism—tested by human error, aging steel fatigue, and evolving automated safety systems.',
};

const STATUS_GUIDES: Record<string, string> = {
  'located-deep-sea':
    'Confirmed deep-sea wrecks lie below standard diving capability and are documented through multibeam sonar, towed camera sleds, ROVs, or crewed submersibles. High pressure and darkness deter disturbance while demanding expensive oceanographic expeditions for repeat surveys.',
  'diveable-wreck':
    'Accessible shallow and technical wreck sites provide hands-on underwater classrooms for marine biologists, historians, and trained wreck divers. Mooring buoys and local marine-park permits reduce anchor damage while sustaining coastal dive economies.',
  'raised-museum':
    'Raising a sunken hull—whether for museum conservation like Vasa and Mary Rose, forensic recovery like MV Sewol, or coastal cleanup like Costa Concordia—represents one of maritime engineering’s most complex undertakings, often requiring years of structural stabilization.',
  'protected-grave':
    'Legally designated war graves, UNESCO Convention heritage zones, and national marine sanctuaries safeguard sites containing human remains or irreplaceable cultural heritage from looting, unpermitted salvage, and destructive fishing gear.',
  'location-approximate':
    'Unconfirmed wreck sites remain shrouded in mystery despite extensive historical accounts. Wide search sectors, deep abyssal bathymetry, silt burial, or shifting river channels challenge modern sonar hunters attempting positive visual identification.',
};

export const HOME_FAQS: FaqEntry[] = [
  {
    q: 'What is the deepest confirmed shipwreck in the world?',
    a: 'USS Samuel B. Roberts (DE-413), nicknamed "Sammy B," holds the record at 6,895 m (22,621 ft) on the Philippine Trench slope—imaged in June 2022 by Victor Vescovo’s submersible Limiting Factor, over 3 km deeper than RMS Titanic.',
  },
  {
    q: 'How many shipwrecks are cataloged in Wreck Index?',
    a: 'Wreck Index profiles exactly 100 landmark ocean, sea, and Great Lakes shipwrecks inside a normalized SQLite database spanning 8 marine basins, 9 vessel classes, 7 causes of loss, 6 historical eras, and 5 discovery statuses.',
  },
  {
    q: 'How does the Depth Profile Explorer scale shallow and deep wrecks together?',
    a: 'The interactive SVG profile supports both a true Linear scale (where 0 m to 7,200 m shows exact physical proportions beside the Eiffel Tower, Burj Khalifa, and Titanic) and a Logarithmic scale so shallow wrecks like USS Arizona (12 m), Vasa (32 m), and SS Thistlegorm (30 m) stay visually crisp.',
  },
  {
    q: 'Are great-circle voyage routes exact ship tracks?',
    a: 'No. On wreck detail maps, dashed bronze curves show the geodesic great-circle path connecting each vessel’s departure origin port to its final resting coordinates for quick geographic orientation rather than recreating storm detours or evasive naval zigzags.',
  },
  {
    q: 'Why are Great Lakes and Baltic wooden shipwrecks so well preserved?',
    a: 'Cold freshwater in the Great Lakes and low-salinity brackish water in the Baltic Sea exclude wood-boring saltwater shipworms (Teredo navalis), slowing decay so 17th- and 18th-century timber hulls like Vasa and HMS Ontario survive largely intact.',
  },
  {
    q: 'Are shipwrecks legally protected from salvage and diving?',
    a: 'Many are strictly protected. War graves (such as HMS Hood, Bismarck, USS Arizona, and HMS Royal Oak), sites covered by the 2001 UNESCO Convention (including RMS Titanic), and national sanctuaries like MS Estonia prohibit unauthorized salvage or wreck penetration.',
  },
];

export function buildWreckEditorial(wreck: Wreck) {
  const basinGuide = BASIN_GUIDES[wreck.basin_id] ?? { overview: '', environment: '' };
  const classGuide = CLASS_GUIDES[wreck.vessel_class_id] ?? { overview: '', engineering: '' };
  const causeGuide = CAUSE_GUIDES[wreck.cause_id] ?? '';
  const eraGuide = ERA_GUIDES[wreck.era_id] ?? '';
  const statusGuide = STATUS_GUIDES[wreck.status_id] ?? '';
  const zone = getDepthZone(wreck.depth_m);
  const pressure = estimatePressureAtm(wreck.depth_m);
  const routeKm = computeGreatCircleKm(wreck.origin_lat, wreck.origin_lon, wreck.wreck_lat, wreck.wreck_lon);
  const titanicRatio = wreck.depth_m / 3800;
  const eiffelRatio = wreck.depth_m / 330;
  const lengthMultiple = wreck.length_m / 109.7;
  const totalAboard = wreck.lives_lost + wreck.survivors;

  const basinPeers = dataset.wrecks.filter((w) => w.basin_id === wreck.basin_id);
  const classPeers = dataset.wrecks.filter((w) => w.vessel_class_id === wreck.vessel_class_id);
  const avgClassDepth = Math.round(
    classPeers.reduce((acc, w) => acc + w.depth_m, 0) / Math.max(1, classPeers.length)
  );

  const depthContext =
    wreck.depth_m >= 1000
      ? `Resting inside the ${zone.label} (${zone.range}) at ${formatDepth(wreck.depth_m)}, the wreck endures roughly ${pressure.toLocaleString('en-US')} atmospheres of hydrostatic pressure—equivalent to ${(titanicRatio * 100).toFixed(0)}% of RMS Titanic’s depth and ${eiffelRatio.toFixed(1)} stacked Eiffel Towers beneath the ocean surface.`
      : `At ${formatDepth(wreck.depth_m)} within the ${zone.label} (${zone.range}), ambient pressure measures approximately ${pressure.toLocaleString('en-US')} atm (${Math.round((wreck.depth_m / 330) * 100)}% of the Eiffel Tower’s height below the waterline). ${zone.description}`;

  const scaleContext = `Measuring ${formatLength(wreck.length_m)} overall (ranked #${wreck.length_rank} of ${dataset.counts.wrecks} profiled wrecks), ${wreck.name} spans roughly ${lengthMultiple.toFixed(1)} American football fields end to end with a documented tonnage of ${wreck.tonnage_label}. Across the ${classPeers.length} ${wreck.vessel_class_name.toLowerCase()} wrecks in Wreck Index—which average ${avgClassDepth.toLocaleString('en-US')} m resting depth—this site sits ${wreck.depth_m >= avgClassDepth ? 'deeper than' : 'shallower than'} the class norm.`;

  const discoveryContext =
    wreck.discovered_year !== null
      ? `Following its loss in ${formatSankYear(wreck.sank_year)}, ${wreck.discovery_gap_years === 0 ? 'the site was documented within the same calendar year.' : `roughly ${wreck.discovery_gap_years} years elapsed before positive confirmation or modern rediscovery in ${wreck.discovered_year}.`} ${wreck.discovery_note}`
      : `Despite historical logs placing the loss along the ${wreck.basin_name} route, exact hull coordinates remain unconfirmed. ${wreck.discovery_note}`;

  const voyageSummary = `The final voyage departed ${wreck.origin_name} bound for ${wreck.destination_name}, covering a direct great-circle span of approximately ${routeKm.toLocaleString('en-US')} km (${Math.round(routeKm * 0.621371).toLocaleString('en-US')} mi) to the loss position at ${formatCoords(wreck.wreck_lat, wreck.wreck_lon)}. ${wreck.voyage_note}`;

  const humanTollNote =
    totalAboard > 0
      ? `Historical records document ${formatNumber(wreck.lives_lost)} lives lost and ${formatNumber(wreck.survivors)} survivors (${Math.round((wreck.survivors / totalAboard) * 100)}% survival rate across roughly ${formatNumber(totalAboard)} tracked aboard).`
      : `This archaeological or uncrewed-loss record carries no verified individual fatality count (${wreck.lives_lost} recorded fatalities) because surviving historical manifests are absent or incomplete.`;

  return {
    zone,
    pressure,
    routeKm,
    depthContext,
    scaleContext,
    discoveryContext,
    voyageSummary,
    humanTollNote,
    basinGuide,
    classGuide,
    causeGuide,
    eraGuide,
    statusGuide,
    basinPeerCount: basinPeers.length,
    labels: {
      basin: basinsMap.get(wreck.basin_id)?.name ?? wreck.basin_name,
      vesselClass: vesselClassesMap.get(wreck.vessel_class_id)?.name ?? wreck.vessel_class_name,
      cause: causesMap.get(wreck.cause_id)?.name ?? wreck.cause_name,
      era: erasMap.get(wreck.era_id)?.name ?? wreck.era_name,
      status: statusesMap.get(wreck.status_id)?.name ?? wreck.status_name,
    },
  };
}

export function buildWreckFaqs(wreck: Wreck): FaqEntry[] {
  const zone = getDepthZone(wreck.depth_m);
  const pressure = estimatePressureAtm(wreck.depth_m);
  return [
    {
      q: `How deep is the wreck of ${wreck.name}?`,
      a: `${wreck.name} rests at approximately ${formatDepth(wreck.depth_m)}, ranking #${wreck.depth_rank} deepest out of ${dataset.counts.wrecks} vessels in Wreck Index. That lies inside the ${zone.label} (${zone.range}) under roughly ${pressure.toLocaleString('en-US')} atmospheres of pressure.`,
    },
    {
      q: `When and why did ${wreck.name} sink?`,
      a: `${wreck.name} was lost on ${wreck.sank_display} (${formatSankYear(wreck.sank_year)}). Its primary loss classification is ${wreck.cause_name}. ${wreck.summary}`,
    },
    {
      q: `Where is ${wreck.name} located on the map?`,
      a: `Its wreck coordinates lie in the ${wreck.basin_name} basin at ${formatCoords(wreck.wreck_lat, wreck.wreck_lon)}, after sailing from ${wreck.origin_name} toward ${wreck.destination_name}.`,
    },
    {
      q: `How many people died or survived the sinking of ${wreck.name}?`,
      a: `${wreck.lives_lost === 0 && wreck.survivors === 0 ? `Exact casualty manifests are unavailable for this ancient or unrecorded-loss vessel.` : `Historical sources cite roughly ${formatNumber(wreck.lives_lost)} lives lost and ${formatNumber(wreck.survivors)} survivors.`}`,
    },
    {
      q: `When was ${wreck.name} discovered, and can divers visit it?`,
      a: `${wreck.discovered_year !== null ? `Confirmed or rediscovered in ${wreck.discovered_year}. ` : `Exact wreck coordinates remain unconfirmed. `}Current status: ${wreck.status_name}. ${wreck.discovery_note}`,
    },
    {
      q: `How big was ${wreck.name}?`,
      a: `${wreck.name} measured ${formatLength(wreck.length_m)} long (#${wreck.length_rank} in this atlas) with a documented figure of ${wreck.tonnage_label}.`,
    },
  ];
}

export function buildGroupStats(items: Wreck[]) {
  const count = items.length;
  const maxDepth = count ? Math.max(...items.map((w) => w.depth_m)) : 0;
  const avgDepth = count ? Math.round(items.reduce((acc, w) => acc + w.depth_m, 0) / count) : 0;
  const totalLost = items.reduce((acc, w) => acc + w.lives_lost, 0);
  const protectedCount = items.filter((w) => w.unesco_or_protected).length;
  const diveableCount = items.filter((w) => w.status_id === 'diveable-wreck').length;
  return { count, maxDepth, avgDepth, totalLost, protectedCount, diveableCount };
}

export type GroupKind = 'basin' | 'class' | 'cause' | 'era' | 'status';

export function buildGroupEditorial(kind: GroupKind, id: string, title: string, items: Wreck[]): string[] {
  const stats = buildGroupStats(items);
  const deepest = [...items].sort((a, b) => b.depth_m - a.depth_m)[0];
  const longest = [...items].sort((a, b) => b.length_m - a.length_m)[0];
  const oldest = [...items].sort((a, b) => a.sank_year - b.sank_year)[0];

  const paragraphs: string[] = [];

  if (kind === 'basin' && BASIN_GUIDES[id]) {
    paragraphs.push(BASIN_GUIDES[id].overview);
    paragraphs.push(BASIN_GUIDES[id].environment);
  } else if (kind === 'class' && CLASS_GUIDES[id]) {
    paragraphs.push(CLASS_GUIDES[id].overview);
    paragraphs.push(CLASS_GUIDES[id].engineering);
  } else if (kind === 'cause' && CAUSE_GUIDES[id]) {
    paragraphs.push(CAUSE_GUIDES[id]);
  } else if (kind === 'era' && ERA_GUIDES[id]) {
    paragraphs.push(ERA_GUIDES[id]);
  } else if (kind === 'status' && STATUS_GUIDES[id]) {
    paragraphs.push(STATUS_GUIDES[id]);
  }

  if (items.length > 0) {
    paragraphs.push(
      `Across the ${stats.count} ${title.toLowerCase()} ${stats.count === 1 ? 'wreck' : 'wrecks'} profiled in Wreck Index, average resting depth reaches ${formatDepthShort(stats.avgDepth)} with a maximum depth of ${formatDepthShort(stats.maxDepth)} (${deepest.name}). Combined documented fatalities across this group total ${formatNumber(stats.totalLost)}, while ${stats.protectedCount} ${stats.protectedCount === 1 ? 'site carries' : 'sites carry'} formal war-grave, UNESCO, or marine sanctuary protection.`
    );
    paragraphs.push(
      `The longest hull represented is ${longest.name} at ${formatLengthShort(longest.length_m)} (${longest.tonnage_label}), and the earliest recorded loss dates to ${oldest.sank_display} (${oldest.name}). Use the Natural Earth atlas map above to inspect spatial clustering, or open any individual dossier to launch the interactive Depth Profile Explorer and inspect its great-circle departure voyage arc.`
    );
  }

  paragraphs.push(
    `Every entry in Wreck Index shares normalized SQLite metadata covering exact latitude/longitude, vessel class, cause of loss, historical era, discovery gap, and source-linked Wikipedia references—ensuring reliable side-by-side comparison inside the Wreck Comparer across centuries of maritime history.`
  );

  return paragraphs;
}

export function buildGroupFaqs(kind: GroupKind, title: string, items: Wreck[]): FaqEntry[] {
  const stats = buildGroupStats(items);
  const deepest = [...items].sort((a, b) => b.depth_m - a.depth_m)[0];
  const deadliest = [...items].sort((a, b) => b.lives_lost - a.lives_lost)[0];
  const oldest = [...items].sort((a, b) => a.sank_year - b.sank_year)[0];

  const faqs: FaqEntry[] = [
    {
      q: `How many ${title} shipwrecks are listed in Wreck Index?`,
      a: `There are currently ${stats.count} cataloged ${title} ${stats.count === 1 ? 'entry' : 'entries'} in our normalized database of 100 iconic world shipwrecks, including ${stats.protectedCount} protected sites and ${stats.diveableCount} diveable wreck designations.`,
    },
  ];

  if (deepest) {
    faqs.push({
      q: `Which ${title} wreck rests deepest underwater?`,
      a: `${deepest.name} sits deepest in this ${kind} category at ${formatDepth(deepest.depth_m)} (global depth rank #${deepest.depth_rank}).`,
    });
  }
  if (deadliest) {
    faqs.push({
      q: `Which ${title} sinking caused the greatest loss of life?`,
      a: `${deadliest.name} (${deadliest.sank_display}) records the largest casualty total in this group with roughly ${formatNumber(deadliest.lives_lost)} lives lost.`,
    });
  }
  if (oldest) {
    faqs.push({
      q: `What is the oldest shipwreck in the ${title} group?`,
      a: `The earliest loss here is ${oldest.name}, lost around ${oldest.sank_display} (${formatSankYear(oldest.sank_year)}).`,
    });
  }

  return faqs;
}
