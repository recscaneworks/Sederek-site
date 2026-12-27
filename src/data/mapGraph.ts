import { ComputedRoute, EntranceGate, MapNode, MapPoint, RouteStep, Store } from '../types';

/**
 * Sədərək Ticarət Mərkəzi — Daxili Memarlıq Xəritəsi (1000 × 640 koordinat sistemi)
 * Miqyas: 10 piksel = 4 metr (Ümumi ərazi ~400m × 256m)
 */
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 640;
export const METERS_PER_PX = 0.4;

/** Real geographic bounding box of Sədərək Ticarət Mərkəzi (Lökbatan, Bakı) */
export const SADARAK_GPS_BOUNDS = {
  north: 40.3325,
  south: 40.3210,
  west: 49.7765,
  east: 49.7935,
};

export interface KorpusZone {
  id: 'Korpus A' | 'Korpus B' | 'Korpus C' | 'Korpus D';
  title: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tint: string;
  border: string;
  accent: string;
  siralar: string;
}

export const KORPUS_ZONES: KorpusZone[] = [
  {
    id: 'Korpus A',
    title: 'Korpus A',
    subtitle: 'Məişət, Züccaciyyə, Xalça və Tekstil',
    x: 110,
    y: 112,
    width: 270,
    height: 278,
    tint: '#EFF6FF',
    border: '#BFDBFE',
    accent: '#00469A',
    siralar: 'Sıra 1 – Sıra 2',
  },
  {
    id: 'Korpus B',
    title: 'Korpus B',
    subtitle: 'Oyuncaqlar və Uşaq Aləmi',
    x: 398,
    y: 112,
    width: 140,
    height: 278,
    tint: '#FFFBEB',
    border: '#FDE68A',
    accent: '#D97706',
    siralar: 'Sıra 3',
  },
  {
    id: 'Korpus C',
    title: 'Korpus C',
    subtitle: 'Geyim, Ayaqqabı və Parfümeriya',
    x: 556,
    y: 112,
    width: 248,
    height: 278,
    tint: '#F0F9FF',
    border: '#BAE6FD',
    accent: '#0284C7',
    siralar: 'Sıra 4 – Sıra 5',
  },
  {
    id: 'Korpus D',
    title: 'Korpus D',
    subtitle: 'Elektronika və Ağıllı Ev Texnikası',
    x: 822,
    y: 112,
    width: 112,
    height: 278,
    tint: '#FEF2F2',
    border: '#FECACA',
    accent: '#DC2626',
    siralar: 'Sıra 6',
  },
];

export const ENTRANCE_GATES: EntranceGate[] = [
  {
    id: 'gate-north',
    name: 'Əsas Giriş (Şimal)',
    subtitle: 'Lökbatan şossesi tərəfi',
    nodeId: 'top-c',
    x: 465,
    y: 52,
  },
  {
    id: 'gate-west',
    name: 'Qərb Girişi',
    subtitle: 'Avtobus dayanacağı tərəfi',
    nodeId: 'mid-w',
    x: 56,
    y: 245,
  },
  {
    id: 'gate-east',
    name: 'Şərq Girişi',
    subtitle: 'Böyük avtodayanacaq tərəfi',
    nodeId: 'mid-e',
    x: 954,
    y: 245,
  },
  {
    id: 'gate-south',
    name: 'Cənub Girişi (Elit)',
    subtitle: 'Elit korpus və kafe zonası',
    nodeId: 'bot-c',
    x: 465,
    y: 545,
  },
];

/** Walkable corridor intersections inside Sədərək Ticarət Mərkəzi */
export const MAP_NODES: Record<string, MapNode> = {
  // Şimal əsas keçidi (y = 84)
  'top-w': { id: 'top-w', x: 86, y: 84, label: 'Şimal-Qərb qovşağı', corridor: 'Şimal Əsas Keçidi' },
  'top-s1': { id: 'top-s1', x: 248, y: 84, label: 'Sıra 1 şimal girişi', corridor: 'Şimal Əsas Keçidi' },
  'top-c': { id: 'top-c', x: 465, y: 84, label: 'Əsas Giriş meydançası', corridor: 'Şimal Əsas Keçidi' },
  'top-s4': { id: 'top-s4', x: 675, y: 84, label: 'Sıra 4–5 şimal girişi', corridor: 'Şimal Əsas Keçidi' },
  'top-s6': { id: 'top-s6', x: 870, y: 84, label: 'Sıra 6 şimal girişi', corridor: 'Şimal Əsas Keçidi' },
  'top-e': { id: 'top-e', x: 938, y: 84, label: 'Şimal-Şərq qovşağı', corridor: 'Şimal Əsas Keçidi' },

  // Üst mağaza qapı nöqtələri (y = 170)
  's1-n1': { id: 's1-n1', x: 248, y: 170, label: 'Sıra 1 · № 14 qarşısı', corridor: 'Sıra 1 dəhlizi' },
  's2-n1': { id: 's2-n1', x: 248, y: 170, label: 'Sıra 2 · № 19 qarşısı', corridor: 'Sıra 1–2 dəhlizi' },
  's3-n1': { id: 's3-n1', x: 526, y: 170, label: 'Sıra 3 · № 31 qarşısı', corridor: 'Sıra 3 dəhlizi' },
  's4-n1': { id: 's4-n1', x: 675, y: 170, label: 'Sıra 4 · № 18 qarşısı', corridor: 'Sıra 4–5 dəhlizi' },
  's5-n1': { id: 's5-n1', x: 675, y: 170, label: 'Sıra 5 · № 11 qarşısı', corridor: 'Sıra 4–5 dəhlizi' },
  's6-n1': { id: 's6-n1', x: 810, y: 170, label: 'Sıra 6 · № 08 qarşısı', corridor: 'Sıra 6 dəhlizi' },

  // Mərkəzi eninə dəhliz (y = 245)
  'mid-w': { id: 'mid-w', x: 86, y: 245, label: 'Qərb Girişi dəhlizi', corridor: 'Mərkəzi Dəhliz' },
  'mid-s1': { id: 'mid-s1', x: 248, y: 245, label: 'Korpus A mərkəzi kəsişmə', corridor: 'Mərkəzi Dəhliz' },
  'mid-s3': { id: 'mid-s3', x: 526, y: 245, label: 'Korpus B mərkəzi kəsişmə', corridor: 'Mərkəzi Dəhliz' },
  'mid-s4': { id: 'mid-s4', x: 675, y: 245, label: 'Korpus C mərkəzi kəsişmə', corridor: 'Mərkəzi Dəhliz' },
  'mid-s6': { id: 'mid-s6', x: 810, y: 245, label: 'Korpus D mərkəzi kəsişmə', corridor: 'Mərkəzi Dəhliz' },
  'mid-e': { id: 'mid-e', x: 938, y: 245, label: 'Şərq Girişi dəhlizi', corridor: 'Mərkəzi Dəhliz' },

  // Aşağı mağaza qapı nöqtələri (y = 315)
  's1-n2': { id: 's1-n2', x: 248, y: 315, label: 'Sıra 1 · № 26 qarşısı', corridor: 'Sıra 1 dəhlizi' },
  's2-n2': { id: 's2-n2', x: 248, y: 315, label: 'Sıra 2 · № 34 qarşısı', corridor: 'Sıra 1–2 dəhlizi' },
  's3-n2': { id: 's3-n2', x: 526, y: 315, label: 'Sıra 3 · № 45 qarşısı', corridor: 'Sıra 3 dəhlizi' },
  's4-n2': { id: 's4-n2', x: 675, y: 315, label: 'Sıra 4 · № 29 qarşısı', corridor: 'Sıra 4–5 dəhlizi' },
  's5-n2': { id: 's5-n2', x: 675, y: 315, label: 'Sıra 5 · № 23 qarşısı', corridor: 'Sıra 4–5 dəhlizi' },
  's6-n2': { id: 's6-n2', x: 810, y: 315, label: 'Sıra 6 · № 21 qarşısı', corridor: 'Sıra 6 dəhlizi' },

  // Cənub əsas keçidi (y = 430)
  'bot-w': { id: 'bot-w', x: 86, y: 430, label: 'Cənub-Qərb qovşağı', corridor: 'Cənub Əsas Keçidi' },
  'bot-s1': { id: 'bot-s1', x: 248, y: 430, label: 'Sıra 1–2 cənub çıxışı', corridor: 'Cənub Əsas Keçidi' },
  'bot-c': { id: 'bot-c', x: 465, y: 430, label: 'Cənub Mərkəzi meydança', corridor: 'Cənub Əsas Keçidi' },
  'bot-s3': { id: 'bot-s3', x: 526, y: 430, label: 'Sıra 3 cənub çıxışı', corridor: 'Cənub Əsas Keçidi' },
  'bot-s4': { id: 'bot-s4', x: 675, y: 430, label: 'Sıra 4–5 cənub çıxışı', corridor: 'Cənub Əsas Keçidi' },
  'bot-s6': { id: 'bot-s6', x: 810, y: 430, label: 'Sıra 6 cənub çıxışı', corridor: 'Cənub Əsas Keçidi' },
  'bot-e': { id: 'bot-e', x: 938, y: 430, label: 'Cənub-Şərq qovşağı', corridor: 'Cənub Əsas Keçidi' },

  // Extra top connector for Sıra 3 & Sıra 6
  'top-s3': { id: 'top-s3', x: 526, y: 84, label: 'Sıra 3 şimal girişi', corridor: 'Şimal Əsas Keçidi' },
  'top-s6-c': { id: 'top-s6-c', x: 810, y: 84, label: 'Korpus D şimal keçidi', corridor: 'Şimal Əsas Keçidi' },
};

/** Undirected walkable corridor edges */
export const MAP_EDGES: Array<[string, string]> = [
  // Şimal əsas keçidi
  ['top-w', 'top-s1'],
  ['top-s1', 'top-c'],
  ['top-c', 'top-s3'],
  ['top-s3', 'top-s4'],
  ['top-s4', 'top-s6-c'],
  ['top-s6-c', 'top-s6'],
  ['top-s6', 'top-e'],

  // Mərkəzi eninə dəhliz
  ['mid-w', 'mid-s1'],
  ['mid-s1', 'mid-s3'],
  ['mid-s3', 'mid-s4'],
  ['mid-s4', 'mid-s6'],
  ['mid-s6', 'mid-e'],

  // Cənub əsas keçidi
  ['bot-w', 'bot-s1'],
  ['bot-s1', 'bot-c'],
  ['bot-c', 'bot-s3'],
  ['bot-s3', 'bot-s4'],
  ['bot-s4', 'bot-s6'],
  ['bot-s6', 'bot-e'],

  // Qərb və Şərq kənar dəhlizləri
  ['top-w', 'mid-w'],
  ['mid-w', 'bot-w'],
  ['top-e', 'mid-e'],
  ['mid-e', 'bot-e'],

  // Şaquli sıralar (Sıra 1-2)
  ['top-s1', 's1-n1'],
  ['s1-n1', 'mid-s1'],
  ['mid-s1', 's1-n2'],
  ['s1-n2', 'bot-s1'],
  // Aliases s2-n1/s2-n2 share corridor with s1-n1/s1-n2
  ['s1-n1', 's2-n1'],
  ['s1-n2', 's2-n2'],

  // Sıra 3
  ['top-s3', 's3-n1'],
  ['s3-n1', 'mid-s3'],
  ['mid-s3', 's3-n2'],
  ['s3-n2', 'bot-s3'],

  // Sıra 4-5
  ['top-s4', 's4-n1'],
  ['s4-n1', 'mid-s4'],
  ['mid-s4', 's4-n2'],
  ['s4-n2', 'bot-s4'],
  ['s4-n1', 's5-n1'],
  ['s4-n2', 's5-n2'],

  // Sıra 6
  ['top-s6-c', 's6-n1'],
  ['s6-n1', 'mid-s6'],
  ['mid-s6', 's6-n2'],
  ['s6-n2', 'bot-s6'],
];

function dist(a: MapPoint, b: MapPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Find the closest walkable graph node to an arbitrary (x, y) point */
export function findNearestNode(point: MapPoint): MapNode {
  let best = MAP_NODES['top-c'];
  let bestDist = Infinity;
  for (const node of Object.values(MAP_NODES)) {
    const d = dist(point, node);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

/** Find the closest store to the user's current live location */
export function findNearestStore(point: MapPoint, stores: Store[]): { store: Store; meters: number } {
  let closestStore = stores[0];
  let minPx = Infinity;
  for (const store of stores) {
    const d = dist(point, store.mapPosition);
    if (d < minPx) {
      minPx = d;
      closestStore = store;
    }
  }
  return {
    store: closestStore,
    meters: Math.max(2, Math.round(minPx * METERS_PER_PX)),
  };
}

/** Convert real GPS latitude/longitude to floorplan coordinates if inside Sədərək bounds */
export function gpsToMapPoint(lat: number, lng: number): { point: MapPoint; isInsideSadarak: boolean } {
  const { north, south, west, east } = SADARAK_GPS_BOUNDS;
  const isInsideSadarak = lat >= south && lat <= north && lng >= west && lng <= east;
  if (!isInsideSadarak) {
    return {
      point: { x: 465, y: 84 }, // Default to Əsas Giriş
      isInsideSadarak: false,
    };
  }
  const normX = (lng - west) / (east - west);
  const normY = (north - lat) / (north - south);
  const clampedX = Math.max(86, Math.min(938, 86 + normX * (938 - 86)));
  const clampedY = Math.max(84, Math.min(430, 84 + normY * (430 - 84)));
  return {
    point: { x: Math.round(clampedX), y: Math.round(clampedY) },
    isInsideSadarak: true,
  };
}

/** Build adjacency map for Dijkstra */
function buildAdjacency(): Record<string, Array<{ to: string; weight: number }>> {
  const adj: Record<string, Array<{ to: string; weight: number }>> = {};
  for (const id of Object.keys(MAP_NODES)) {
    adj[id] = [];
  }
  for (const [u, v] of MAP_EDGES) {
    const nu = MAP_NODES[u];
    const nv = MAP_NODES[v];
    if (!nu || !nv) continue;
    const w = dist(nu, nv);
    adj[u].push({ to: v, weight: w });
    adj[v].push({ to: u, weight: w });
  }
  return adj;
}

const ADJACENCY = buildAdjacency();

/** Compute Dijkstra shortest path along walkable corridors from user position to target store */
export function computeRoute(fromPoint: MapPoint, targetStore: Store): ComputedRoute {
  const startNode = findNearestNode(fromPoint);
  const endNodeId = targetStore.mapPosition.corridorNodeId;

  const distances: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const id of Object.keys(MAP_NODES)) {
    distances[id] = Infinity;
    prev[id] = null;
  }
  distances[startNode.id] = 0;

  while (true) {
    let curr: string | null = null;
    let bestD = Infinity;
    for (const id of Object.keys(MAP_NODES)) {
      if (!visited.has(id) && distances[id] < bestD) {
        bestD = distances[id];
        curr = id;
      }
    }
    if (!curr || curr === endNodeId) break;
    visited.add(curr);

    for (const edge of ADJACENCY[curr] || []) {
      const alt = distances[curr] + edge.weight;
      if (alt < distances[edge.to]) {
        distances[edge.to] = alt;
        prev[edge.to] = curr;
      }
    }
  }

  // Reconstruct node path
  const nodeIds: string[] = [];
  let cursor: string | null = endNodeId;
  while (cursor) {
    nodeIds.unshift(cursor);
    cursor = prev[cursor];
  }

  // Build deduplicated waypoints
  const rawPoints: MapPoint[] = [fromPoint];
  for (const id of nodeIds) {
    const n = MAP_NODES[id];
    const last = rawPoints[rawPoints.length - 1];
    if (dist(last, n) > 4) {
      rawPoints.push({ x: n.x, y: n.y });
    }
  }

  // Add final step into the store doorway
  const doorPoint = {
    x: targetStore.mapPosition.x + (targetStore.mapPosition.x < MAP_NODES[endNodeId].x ? 34 : -34),
    y: targetStore.mapPosition.y,
  };
  if (dist(rawPoints[rawPoints.length - 1], doorPoint) > 4) {
    rawPoints.push(doorPoint);
  }

  // Compute total meters
  let totalPx = 0;
  for (let i = 1; i < rawPoints.length; i++) {
    totalPx += dist(rawPoints[i - 1], rawPoints[i]);
  }
  const totalMeters = Math.max(8, Math.round(totalPx * METERS_PER_PX));
  const estimatedMinutes = Math.max(1, Math.ceil(totalMeters / 68)); // ~68m/min indoor walking speed

  // Generate clean turn-by-turn Azerbaijani walking instructions
  const steps: RouteStep[] = [];
  steps.push({
    instruction: `${startNode.corridor} (${startNode.label}) nöqtəsindən hərəkətə başlayın`,
    distanceMeters: 0,
    direction: 'start',
  });

  // Simplify collinear segments for readable turn instructions
  const simplified: MapPoint[] = [rawPoints[0]];
  for (let i = 1; i < rawPoints.length - 1; i++) {
    const p0 = simplified[simplified.length - 1];
    const p1 = rawPoints[i];
    const p2 = rawPoints[i + 1];
    const v1x = p1.x - p0.x;
    const v1y = p1.y - p0.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const cross = Math.abs(v1x * v2y - v1y * v2x);
    const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    // Keep corner if angle > ~18 deg
    if (mag > 0 && cross / mag > 0.3) {
      simplified.push(p1);
    }
  }
  simplified.push(rawPoints[rawPoints.length - 1]);

  for (let i = 1; i < simplified.length; i++) {
    const pPrev = simplified[i - 1];
    const pCurr = simplified[i];
    const segMeters = Math.max(5, Math.round(dist(pPrev, pCurr) * METERS_PER_PX));
    const isLast = i === simplified.length - 1;

    if (isLast) {
      steps.push({
        instruction: `${targetStore.korpus}, Sıra ${targetStore.sira} boyunca irəliləyin — «${targetStore.name}» (${targetStore.magazaNo}) ${targetStore.mapPosition.side} tərəfinizdədir`,
        distanceMeters: segMeters,
        direction: 'arrive',
      });
      break;
    }

    const pNext = simplified[i + 1];
    const v1x = pCurr.x - pPrev.x;
    const v1y = pCurr.y - pPrev.y;
    const v2x = pNext.x - pCurr.x;
    const v2y = pNext.y - pCurr.y;
    const cross = v1x * v2y - v1y * v2x;
    const nearestMid = findNearestNode(pCurr);

    if (cross > 0) {
      steps.push({
        instruction: `${segMeters} m düz gedin, sonra ${nearestMid.corridor} istiqamətində sağa dönün`,
        distanceMeters: segMeters,
        direction: 'right',
      });
    } else if (cross < 0) {
      steps.push({
        instruction: `${segMeters} m düz gedin, sonra ${nearestMid.corridor} istiqamətində sola dönün`,
        distanceMeters: segMeters,
        direction: 'left',
      });
    } else {
      steps.push({
        instruction: `${nearestMid.corridor} boyunca ${segMeters} m düz irəliləyin`,
        distanceMeters: segMeters,
        direction: 'straight',
      });
    }
  }

  return {
    points: rawPoints,
    totalMeters,
    estimatedMinutes,
    steps,
    targetStore,
  };
}
