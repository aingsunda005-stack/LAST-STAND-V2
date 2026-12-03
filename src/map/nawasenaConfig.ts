export type RegionType = 'Kota' | 'Desa' | 'Hutan' | 'Pelabuhan';

export type BuildingArchetype =
  | 'Rumah Kecil'
  | 'Rumah Besar'
  | 'Apartemen'
  | 'Gedung Perkantoran'
  | 'Gudang'
  | 'Rumah Sakit'
  | 'Sekolah'
  | 'Toko'
  | 'Pabrik'
  | 'Menara Komunikasi';

export interface Vec2 {
  x: number;
  z: number;
}

export interface NawasenaLocation {
  id: string;
  name: string;
  region: RegionType;
  biomeLabel: string;
  center: Vec2;
  radius: number;
  baseElevation: number;
  color: string;
  description: string;
}

export interface RoadSegment {
  id: string;
  kind: 'main' | 'village' | 'mountain' | 'dirt' | 'bridge' | 'runway';
  width: number;
  points: Vec2[];
}

export const MAP_SIZE_METERS = 4000;
export const CHUNK_SIZE_METERS = 500;
export const CHUNK_GRID_COUNT = 8; // 8 x 8 = 64 chunks covering 4000x4000m
export const WATER_LEVEL_Y = -2.2;

export const CRYSTAL_LAKE_CENTER: Vec2 = { x: 2050, z: 2320 };
export const CRYSTAL_LAKE_RADIUS = 235;

export const NAWASENA_LOCATIONS: NawasenaLocation[] = [
  {
    id: 'nawasena_city',
    name: 'Nawasena City',
    region: 'Kota',
    biomeLabel: 'Metropolitan Urban',
    center: { x: 1320, z: 1450 },
    radius: 360,
    baseElevation: 4.5,
    color: '#60A5FA',
    description: 'Kota besar dengan gedung bertingkat, rumah sakit, sekolah, apartemen, dan jalan raya.',
  },
  {
    id: 'black_harbor',
    name: 'Black Harbor',
    region: 'Pelabuhan',
    biomeLabel: 'Deepwater Port',
    center: { x: 3050, z: 3250 },
    radius: 340,
    baseElevation: 2.0,
    color: '#38BDF8',
    description: 'Pelabuhan kargo, dermaga kayu, kapal kontainer, gudang, dan yard peti kemas.',
  },
  {
    id: 'green_valley',
    name: 'Green Valley',
    region: 'Desa',
    biomeLabel: 'Village & Rice Terraces',
    center: { x: 960, z: 2720 },
    radius: 320,
    baseElevation: 5.0,
    color: '#FBBF24',
    description: 'Desa asri, persawahan terasering, rumah penduduk, dan jalan pedesaan.',
  },
  {
    id: 'iron_base',
    name: 'Iron Base',
    region: 'Kota',
    biomeLabel: 'Military Fortress',
    center: { x: 2460, z: 1660 },
    radius: 300,
    baseElevation: 11.0,
    color: '#94A3B8',
    description: 'Kompleks militer berbenteng dengan barak, gudang amunisi, helipad, dan menara radar.',
  },
  {
    id: 'shadow_forest',
    name: 'Shadow Forest',
    region: 'Hutan',
    biomeLabel: 'Dense Jungle',
    center: { x: 2850, z: 1080 },
    radius: 380,
    baseElevation: 14.0,
    color: '#34D399',
    description: 'Hutan hujan tropis lebat dengan kanopi pohon LOD, jalur tanah, dan pos rimba.',
  },
  {
    id: 'frost_peak',
    name: 'Frost Peak',
    region: 'Hutan',
    biomeLabel: 'Alpine Mountain',
    center: { x: 2040, z: 620 },
    radius: 340,
    baseElevation: 74.0,
    color: '#E2E8F0',
    description: 'Puncak pegunungan tinggi berbatu dan bersalju dengan jalur menanjak dan stasiun puncak.',
  },
  {
    id: 'rust_factory',
    name: 'Rust Factory',
    region: 'Pelabuhan',
    biomeLabel: 'Heavy Industrial',
    center: { x: 3280, z: 2140 },
    radius: 310,
    baseElevation: 7.5,
    color: '#FB923C',
    description: 'Kawasan industri berat dengan pabrik cerobong asap, tangki baja, dan gudang logistik.',
  },
  {
    id: 'sunset_beach',
    name: 'Sunset Beach',
    region: 'Desa',
    biomeLabel: 'Tropical Resort Coast',
    center: { x: 780, z: 3400 },
    radius: 330,
    baseElevation: 1.8,
    color: '#F472B6',
    description: 'Pantai pasir keemasan, resort tepi laut, toko pantai, dan pohon kelapa tropis.',
  },
  {
    id: 'red_canyon',
    name: 'Red Canyon',
    region: 'Desa',
    biomeLabel: 'Mining Gorge & Cliffs',
    center: { x: 680, z: 1680 },
    radius: 330,
    baseElevation: 18.0,
    color: '#EF4444',
    description: 'Tebing ngarai merah terakota, area tambang terbuka, gudang tambang, dan jalur berbatu.',
  },
  {
    id: 'sky_terminal',
    name: 'Sky Terminal',
    region: 'Kota',
    biomeLabel: 'Island Airport',
    center: { x: 1720, z: 3240 },
    radius: 360,
    baseElevation: 3.5,
    color: '#818CF8',
    description: 'Bandara pulau dengan landasan pacu aspal, terminal penumpang, hanggar besar, dan menara ATC.',
  },
  {
    id: 'crystal_lake',
    name: 'Crystal Lake',
    region: 'Hutan',
    biomeLabel: 'Emerald Crater Lake',
    center: { x: 2050, z: 2320 },
    radius: 310,
    baseElevation: 2.5,
    color: '#2DD4BF',
    description: 'Danau kristal jernih di jantung pulau dengan permukiman tepi air dan jembatan penghubung.',
  },
  {
    id: 'echo_ridge',
    name: 'Echo Ridge',
    region: 'Hutan',
    biomeLabel: 'Observatory Highland',
    center: { x: 3360, z: 1380 },
    radius: 300,
    baseElevation: 56.0,
    color: '#A78BFA',
    description: 'Dataran tinggi timur dengan kubah observatorium astronomi dan menara komunikasi.',
  },
];

export const NAWASENA_ROADS: RoadSegment[] = [
  // Primary Ring Highway connecting major districts
  {
    id: 'highway_ring_west',
    kind: 'main',
    width: 18,
    points: [
      { x: 1320, z: 1450 }, // Nawasena City
      { x: 1120, z: 2080 },
      { x: 960, z: 2720 }, // Green Valley
      { x: 1180, z: 3240 },
      { x: 1720, z: 3240 }, // Sky Terminal
    ],
  },
  {
    id: 'highway_ring_south',
    kind: 'main',
    width: 18,
    points: [
      { x: 1720, z: 3240 }, // Sky Terminal
      { x: 2350, z: 3260 },
      { x: 3050, z: 3250 }, // Black Harbor
    ],
  },
  {
    id: 'highway_ring_east',
    kind: 'main',
    width: 18,
    points: [
      { x: 3050, z: 3250 }, // Black Harbor
      { x: 3220, z: 2680 },
      { x: 3280, z: 2140 }, // Rust Factory
      { x: 2880, z: 1840 },
      { x: 2460, z: 1660 }, // Iron Base
    ],
  },
  {
    id: 'highway_ring_north',
    kind: 'main',
    width: 18,
    points: [
      { x: 2460, z: 1660 }, // Iron Base
      { x: 1880, z: 1540 },
      { x: 1320, z: 1450 }, // Nawasena City
    ],
  },
  // Central Cross-Island Bridge Road (Nawasena City -> Crystal Lake -> Iron Base / Rust Factory)
  {
    id: 'highway_central_cross',
    kind: 'main',
    width: 16,
    points: [
      { x: 1320, z: 1450 },
      { x: 1660, z: 1960 },
      { x: 1860, z: 2290 },
      { x: 2260, z: 2290 }, // Crosses Crystal Lake bridge
      { x: 2800, z: 2220 },
      { x: 3280, z: 2140 },
    ],
  },
  // Northern Mountain & Forest Spur
  {
    id: 'mountain_frost_road',
    kind: 'mountain',
    width: 13,
    points: [
      { x: 1320, z: 1450 },
      { x: 1580, z: 1020 },
      { x: 2040, z: 620 }, // Frost Peak
      { x: 2480, z: 860 },
      { x: 2850, z: 1080 }, // Shadow Forest
    ],
  },
  {
    id: 'mountain_echo_road',
    kind: 'mountain',
    width: 13,
    points: [
      { x: 2460, z: 1660 }, // Iron Base
      { x: 2920, z: 1520 },
      { x: 3360, z: 1380 }, // Echo Ridge
    ],
  },
  // Village & Beach Coastal Roads
  {
    id: 'village_sunset_road',
    kind: 'village',
    width: 12,
    points: [
      { x: 960, z: 2720 }, // Green Valley
      { x: 840, z: 3060 },
      { x: 780, z: 3400 }, // Sunset Beach
      { x: 1240, z: 3420 },
      { x: 1720, z: 3240 }, // Sky Terminal
    ],
  },
  // Dirt Mining & Forest Trails
  {
    id: 'dirt_canyon_trail',
    kind: 'dirt',
    width: 11,
    points: [
      { x: 1320, z: 1450 },
      { x: 980, z: 1560 },
      { x: 680, z: 1680 }, // Red Canyon
      { x: 760, z: 2200 },
      { x: 960, z: 2720 }, // Green Valley
    ],
  },
  {
    id: 'dirt_forest_trail',
    kind: 'dirt',
    width: 11,
    points: [
      { x: 2850, z: 1080 }, // Shadow Forest
      { x: 2660, z: 1380 },
      { x: 2460, z: 1660 }, // Iron Base
    ],
  },
  // Sky Terminal Runway
  {
    id: 'sky_terminal_runway',
    kind: 'runway',
    width: 34,
    points: [
      { x: 1440, z: 3360 },
      { x: 2040, z: 3360 },
    ],
  },
];

export interface BridgeSpec {
  id: string;
  cx: number;
  cz: number;
  length: number;
  width: number;
  deckY: number;
  angleY: number; // rotation around Y (0 = spans X axis)
}

export const NAWASENA_BRIDGES: BridgeSpec[] = [
  { id: 'bridge_north_river', cx: 2110, cz: 1525, length: 135, width: 17, deckY: 4.2, angleY: 0.14 },
  { id: 'bridge_crystal_lake', cx: 2060, cz: 2290, length: 240, width: 17, deckY: 3.4, angleY: 0 },
  { id: 'bridge_south_river', cx: 2215, cz: 3255, length: 145, width: 18, deckY: 3.6, angleY: 0 },
];

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function riverCenterXAtZ(z: number): number {
  return 2060 + Math.sin(z * 0.0024) * 165 + Math.cos(z * 0.0052) * 58;
}

export function distanceToSegmentSq(px: number, pz: number, a: Vec2, b: Vec2): { distSq: number; t: number } {
  const vx = b.x - a.x;
  const vz = b.z - a.z;
  const wx = px - a.x;
  const wz = pz - a.z;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return { distSq: wx * wx + wz * wz, t: 0 };
  const t = clamp((wx * vx + wz * vz) / lenSq, 0, 1);
  const cx = a.x + vx * t;
  const cz = a.z + vz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return { distSq: dx * dx + dz * dz, t };
}

export function getNearestRoadInfo(x: number, z: number): { road: RoadSegment | null; dist: number; halfWidth: number } {
  let bestRoad: RoadSegment | null = null;
  let bestDistSq = Infinity;
  let bestHalfW = 0;

  for (const r of NAWASENA_ROADS) {
    for (let i = 0; i < r.points.length - 1; i++) {
      const { distSq } = distanceToSegmentSq(x, z, r.points[i], r.points[i + 1]);
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        bestRoad = r;
        bestHalfW = r.width * 0.5;
      }
    }
  }
  return { road: bestRoad, dist: Math.sqrt(bestDistSq), halfWidth: bestHalfW };
}

export function getLocationAt(pos: Vec2): NawasenaLocation {
  let best = NAWASENA_LOCATIONS[0];
  let bestScore = Infinity;
  for (const loc of NAWASENA_LOCATIONS) {
    const d = Math.hypot(pos.x - loc.center.x, pos.z - loc.center.z);
    const norm = d / loc.radius;
    if (norm < bestScore) {
      bestScore = norm;
      best = loc;
    }
  }
  return best;
}

export function getChunkKey(x: number, z: number): string {
  const cx = clamp(Math.floor(x / CHUNK_SIZE_METERS), 0, CHUNK_GRID_COUNT - 1);
  const cz = clamp(Math.floor(z / CHUNK_SIZE_METERS), 0, CHUNK_GRID_COUNT - 1);
  return `${cx}_${cz}`;
}

/**
 * Deterministic 3D Terrain Height (meters) for 4000x4000m PULAU NAWASENA.
 * Features mountains (Frost Peak +138m, Echo Ridge +92m), Red Canyon gorge,
 * Crystal Lake crater, winding river, golden beaches, coastal cliffs,
 * terraced Green Valley fields, and level playable bases at all 12 POIs.
 */
export function groundHeightAt(x: number, z: number): number {
  const dxC = x - 2000;
  const dzC = z - 2000;
  const ang = Math.atan2(dzC, dxC);
  const coastRadius =
    1760 +
    Math.sin(ang * 3 + 0.5) * 145 +
    Math.cos(ang * 5 - 0.3) * 85 +
    Math.sin(ang * 2 + 1.1) * 95;
  const distC = Math.hypot(dxC, dzC);

  // Black Harbor deepwater container basin (SE)
  if (x > 2680 && z > 3430 && x < 3520) {
    const tHarbor = smoothstep(3430, 3495, z);
    return lerp(1.8, -6.5, tHarbor);
  }

  // Deep surrounding tropical ocean
  if (distC > coastRadius + 110) {
    return -7.5;
  }

  // Natural multi-octave rolling terrain
  let h =
    4.5 +
    Math.sin(x * 0.0042) * Math.cos(z * 0.0039) * 8.5 +
    Math.sin(x * 0.011 + z * 0.0085) * 3.8 +
    Math.cos(x * 0.023 - z * 0.019) * 1.4;

  // 1. Frost Peak Mountain Massif (North) -> up to +135m
  const dFrost = Math.hypot((x - 2040) * 0.92, (z - 620) * 1.08);
  if (dFrost < 640) {
    const f = 1 - dFrost / 640;
    const ridgeNoise = Math.abs(Math.sin(x * 0.014 + z * 0.01)) * 18;
    h += f * f * (118 + ridgeNoise);
  }

  // 2. Echo Ridge Observatory Highland (East) -> up to +92m cliff plateau
  const dEcho = Math.hypot(x - 3360, z - 1380);
  if (dEcho < 500) {
    const e = smoothstep(500, 175, dEcho);
    h = lerp(h, 58 + Math.sin(x * 0.02) * 3.5, e);
  }

  // 3. Red Canyon Mesa + Carved Mining Gorge (West)
  const dCanyon = Math.hypot(x - 680, z - 1680);
  if (dCanyon < 480) {
    const mesa = smoothstep(480, 260, dCanyon);
    h = lerp(h, 38 + Math.sin(x * 0.025 + z * 0.02) * 4, mesa);
    // Gorge carving down the middle
    const gorgeCenterX = 680 + Math.sin(z * 0.008) * 55;
    const gorgeDist = Math.abs(x - gorgeCenterX);
    if (gorgeDist < 135) {
      const cut = smoothstep(135, 62, gorgeDist);
      h = lerp(h, 14.0, cut);
    }
  }

  // 4. Flatten/grade playable town plateaus smoothly so roads & building pads sit naturally
  for (const loc of NAWASENA_LOCATIONS) {
    if (loc.id === 'frost_peak') {
      // Flat summit research plateau
      const d = Math.hypot(x - loc.center.x, z - loc.center.z);
      if (d < 135) {
        h = lerp(h, 88.0, smoothstep(135, 65, d));
      }
      continue;
    }
    if (loc.id === 'red_canyon') {
      const d = Math.hypot(x - loc.center.x, z - loc.center.z);
      if (d < 115) {
        h = lerp(h, 16.0, smoothstep(115, 55, d));
      }
      continue;
    }
    if (loc.id === 'crystal_lake') continue;

    const flatR = loc.radius * 0.82;
    const d = Math.hypot(x - loc.center.x, z - loc.center.z);
    if (d < flatR) {
      const blend = smoothstep(flatR, flatR * 0.45, d);
      h = lerp(h, loc.baseElevation, blend);
    }
  }

  // 5. Green Valley Rice Terraces (Stepped elevation tiers south of Green Valley)
  if (x > 640 && x < 1280 && z > 2820 && z < 3140) {
    const stepBase = Math.floor(h * 0.65) / 0.65;
    h = lerp(h, stepBase, 0.55);
  }

  // 6. Crystal Lake Crater Basin
  const dLake = Math.hypot(x - CRYSTAL_LAKE_CENTER.x, z - CRYSTAL_LAKE_CENTER.z);
  if (dLake < CRYSTAL_LAKE_RADIUS + 85) {
    const shoreBlend = smoothstep(CRYSTAL_LAKE_RADIUS + 85, CRYSTAL_LAKE_RADIUS - 35, dLake);
    h = lerp(h, -6.2, shoreBlend);
  }

  // 7. Winding River cutting North (Frost foothills) -> Crystal Lake -> South Sea
  const rCenter = riverCenterXAtZ(z);
  const rDist = Math.abs(x - rCenter);
  if (z > 920 && z < 3820 && rDist < 68) {
    const riverBlend = smoothstep(68, 28, rDist);
    h = lerp(h, -5.8, riverBlend);
  }

  // 8. Sunset Beach & Outer Island Sandy Slope
  if (distC > coastRadius - 110) {
    const beachT = smoothstep(coastRadius - 110, coastRadius + 95, distC);
    h = lerp(h, -7.2, beachT);
  }

  return h;
}

/**
 * Returns walkable ground height including 3D bridges, harbor piers, and airport runway pad.
 * Multi-floor interior heights are layered cleanly in mapLocationEngine / tpsController.
 */
export function walkableHeightAt(x: number, z: number): number {
  let y = groundHeightAt(x, z);

  // 3D Bridges over River & Crystal Lake
  for (const br of NAWASENA_BRIDGES) {
    const cos = Math.cos(-br.angleY);
    const sin = Math.sin(-br.angleY);
    const dx = x - br.cx;
    const dz = z - br.cz;
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lx) <= br.length * 0.5 && Math.abs(lz) <= br.width * 0.55) {
      y = Math.max(y, br.deckY);
    }
  }

  // Black Harbor wooden cargo piers (south basin)
  if (z >= 3410 && z <= 3680) {
    if (Math.abs(x - 2890) <= 22 || Math.abs(x - 3210) <= 22) {
      y = Math.max(y, 1.9);
    }
  }

  // Crystal Lake lakeside wooden dock
  if (z >= 2470 && z <= 2575 && Math.abs(x - 2050) <= 16) {
    y = Math.max(y, 0.8);
  }

  return y;
}
