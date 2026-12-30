import * as THREE from 'three';
import { sfx } from './sfx.js?v=1';

const HIVE_SAVE_KEY = 'gem_miner_hive_v1';

// 23 ALIEN INSECTOID STRUCTURES — STRICT SEQUENTIAL ORDER + HIVE LEVEL GATING + REAL-TIME TIMERS
export const HIVE_STRUCTURES = [
  { id: 'hive', name: '👑 Prime Queen Hive', cat: 'Core', reqHive: 0, req: null, wood: 30, stone: 20, timeSec: 8, pos: [0, 0], pop: 6, woodCap: 200, stoneCap: 200, def: 15, desc: 'Heart of the swarm. Upgrade to Lv 2–5 to unlock higher tiers.' },
  // Tier 1 (Hive Lv 1)
  { id: 'timber_pit', name: '🪵 Resin Timber Pit', cat: 'Storage', reqHive: 1, req: 'hive', wood: 35, stone: 20, timeSec: 12, pos: [-4.2, 1.8], woodCap: 200, woodBoost: 0.12, desc: '+200 Wood cap & +12% wood harvest.' },
  { id: 'quarry_silo', name: '🪨 Chitin Stone Silo', cat: 'Storage', reqHive: 1, req: 'timber_pit', wood: 40, stone: 30, timeSec: 15, pos: [4.2, 1.8], stoneCap: 200, stoneBoost: 0.12, desc: '+200 Stone cap & +12% stone harvest.' },
  { id: 'brood_cell', name: '🥚 Larval Brood Cell', cat: 'Population', reqHive: 1, req: 'quarry_silo', wood: 50, stone: 35, timeSec: 18, pos: [-2.8, -3.5], pop: 8, desc: '+8 Bug Population capacity.' },
  { id: 'forager_nest', name: '🐜 Forager Hatchery', cat: 'Units', reqHive: 1, req: 'brood_cell', wood: 65, stone: 45, timeSec: 22, pos: [2.8, -3.5], unlocksUnit: 'gatherer', desc: 'Hatches Worker Gatherers to auto-harvest Wood & Stone.' },
  { id: 'mason_burrow', name: '🪲 Mason Burrow', cat: 'Units', reqHive: 1, req: 'forager_nest', wood: 85, stone: 65, timeSec: 26, pos: [-5.8, -1.6], unlocksUnit: 'builder', desc: 'Hatches Carapace Builders (+20% build speed each).' },
  { id: 'thorn_wall', name: '🌿 Chitin Thorn Palisade', cat: 'Defense', reqHive: 1, req: 'mason_burrow', wood: 100, stone: 90, timeSec: 30, pos: [0, 5.2], def: 35, desc: '+35 Colony Defense against Xeno-Predator raids.' },
  // Tier 2 (Hive Lv 2)
  { id: 'spore_lab', name: '🧬 Bio-Spore Lab', cat: 'Research', reqHive: 2, req: 'thorn_wall', wood: 140, stone: 120, timeSec: 38, pos: [5.8, -1.6], researchTier: 1, desc: 'Unlocks Tier 1 Swarm Bio-Research evolutions.' },
  { id: 'scouting_roost', name: '🦗 Zephyr Scout Roost', cat: 'Units', reqHive: 2, req: 'spore_lab', wood: 170, stone: 135, timeSec: 44, pos: [-4.6, 5.0], unlocksUnit: 'scout', desc: 'Hatches Mantis Scouts that find bonus resource caches.' },
  { id: 'acid_tower', name: '🧪 Acid Spitter Spire', cat: 'Defense', reqHive: 2, req: 'scouting_roost', wood: 200, stone: 180, timeSec: 50, pos: [4.6, 5.0], def: 65, desc: '+65 Defense. Launches corrosive venom bolts.' },
  { id: 'nectar_vat', name: '🍯 Amber Nectar Vault', cat: 'Storage', reqHive: 2, req: 'acid_tower', wood: 230, stone: 210, timeSec: 55, pos: [-6.8, 2.6], woodCap: 500, stoneCap: 500, desc: '+500 Wood & +500 Stone storage capacity.' },
  { id: 'chrysalis_dorm', name: '🫧 Chrysalis Dormitory', cat: 'Population', reqHive: 2, req: 'nectar_vat', wood: 260, stone: 240, timeSec: 60, pos: [6.8, 2.6], pop: 14, desc: '+14 Bug Population capacity.' },
  // Tier 3 (Hive Lv 3)
  { id: 'mandible_barracks', name: '⚔️ Mandible War Den', cat: 'Units', reqHive: 3, req: 'chrysalis_dorm', wood: 340, stone: 310, timeSec: 75, pos: [-6.2, -5.2], unlocksUnit: 'warrior', desc: 'Hatches heavy Goliath Beetle Warriors (+18 Def each).' },
  { id: 'wasp_hangar', name: '🐝 Venom Wasp Roost', cat: 'Units', reqHive: 3, req: 'mandible_barracks', wood: 400, stone: 360, timeSec: 85, pos: [6.2, -5.2], unlocksUnit: 'spitter', desc: 'Hatches winged Acid Spitter Wasps (+26 Def each).' },
  { id: 'saw_beetle_mill', name: '🪚 Saw-Mandible Mill', cat: 'Economy', reqHive: 3, req: 'wasp_hangar', wood: 460, stone: 420, timeSec: 95, pos: [-8.2, -0.4], woodBoost: 0.35, passiveWood: 1.5, desc: '+35% Wood harvest & +1.5 Wood/sec passive.' },
  { id: 'crusher_kiln', name: '⛏️ Mandible Stone Crusher', cat: 'Economy', reqHive: 3, req: 'saw_beetle_mill', wood: 520, stone: 480, timeSec: 105, pos: [8.2, -0.4], stoneBoost: 0.35, passiveStone: 1.5, desc: '+35% Stone harvest & +1.5 Stone/sec passive.' },
  { id: 'pheromone_tower', name: '📡 Pheromone Relay', cat: 'Utility', reqHive: 3, req: 'crusher_kiln', wood: 600, stone: 550, timeSec: 115, pos: [0, -6.8], speedBoost: 0.25, desc: '+25% Bug movement & hatching speed.' },
  // Tier 4 (Hive Lv 4)
  { id: 'mutagen_sanctum', name: '🧪 Mutagen Research Spire', cat: 'Research', reqHive: 4, req: 'pheromone_tower', wood: 780, stone: 720, timeSec: 135, pos: [-3.4, -7.8], researchTier: 2, desc: 'Unlocks Tier 2 Apex Swarm Bio-Evolutions.' },
  { id: 'royal_chamber', name: '🦋 Royal Brood Chamber', cat: 'Units', reqHive: 4, req: 'mutagen_sanctum', wood: 920, stone: 860, timeSec: 150, pos: [3.4, -7.8], pop: 20, unlocksUnit: 'weaver', desc: '+20 Pop & hatches Royal Weavers (+15% carry & hatch speed).' },
  { id: 'plasma_beetle_turret', name: '⚡ Bio-Plasma Turret', cat: 'Defense', reqHive: 4, req: 'royal_chamber', wood: 1100, stone: 1050, timeSec: 165, pos: [-7.6, 6.2], def: 150, desc: '+150 Defense. Arc-lightning bio-cannon.' },
  { id: 'deep_silo', name: '🏛️ Subterranean Megavault', cat: 'Storage', reqHive: 4, req: 'plasma_beetle_turret', wood: 1300, stone: 1250, timeSec: 180, pos: [7.6, 6.2], woodCap: 1800, stoneCap: 1800, desc: '+1,800 Wood & +1,800 Stone storage capacity.' },
  // Tier 5 (Hive Lv 5)
  { id: 'titan_cocoon', name: '🐉 Leviathan Cocoon', cat: 'Units', reqHive: 5, req: 'deep_silo', wood: 1800, stone: 1700, timeSec: 210, pos: [-8.8, -4.6], unlocksUnit: 'titan', desc: 'Hatches Apex Leviathan Scarabs (+60 Def & +4 Wood/Stone/s).' },
  { id: 'overmind_citadel', name: '🌌 Overmind Bio-Citadel', cat: 'Wonder', reqHive: 5, req: 'titan_cocoon', wood: 2600, stone: 2500, timeSec: 240, pos: [8.8, -4.6], pop: 30, def: 320, woodBoost: 0.8, stoneBoost: 0.8, speedBoost: 0.5, desc: 'Apex Swarm Wonder! +30 Pop, +320 Def, +80% Harvest, +50% Speed!' }
];

export const HIVE_UPGRADE_COSTS = {
  2: { wood: 130, stone: 110, timeSec: 35 },
  3: { wood: 320, stone: 290, timeSec: 70 },
  4: { wood: 750, stone: 680, timeSec: 130 },
  5: { wood: 1650, stone: 1550, timeSec: 200 }
};

export const HIVE_UNITS = [
  { id: 'gatherer', name: '🐜 Worker Gatherer', reqB: 'forager_nest', wood: 22, stone: 12, timeSec: 6, pop: 1, def: 2, color: 0x84cc16, desc: 'Auto-harvests Wood from trees or Stone from rocks & returns to Hive.' },
  { id: 'builder', name: '🪲 Carapace Builder', reqB: 'mason_burrow', wood: 38, stone: 32, timeSec: 11, pop: 1, def: 5, color: 0xf59e0b, desc: 'Each Builder speeds up all structure construction by +20%.' },
  { id: 'scout', name: '🦗 Mantis Scout', reqB: 'scouting_roost', wood: 55, stone: 40, timeSec: 16, pop: 1, def: 10, color: 0x38bdf8, desc: 'Patrols Xylar Prime & brings back bonus Wood/Stone caches.' },
  { id: 'warrior', name: '⚔️ Goliath Warrior', reqB: 'mandible_barracks', wood: 95, stone: 85, timeSec: 24, pop: 2, def: 22, color: 0xef4444, desc: 'Heavy armored beetle. +22 Colony Defense.' },
  { id: 'spitter', name: '🐝 Acid Spitter Wasp', reqB: 'wasp_hangar', wood: 125, stone: 110, timeSec: 30, pop: 2, def: 30, color: 0xa3e635, desc: 'Airborne venom defender. +30 Colony Defense.' },
  { id: 'weaver', name: '🦋 Royal Weaver', reqB: 'royal_chamber', wood: 210, stone: 190, timeSec: 48, pop: 3, def: 25, color: 0xe879f9, desc: 'Boosts Gatherer carry capacity +15% & hatching speed +15%.' },
  { id: 'titan', name: '🐉 Leviathan Scarab', reqB: 'titan_cocoon', wood: 480, stone: 450, timeSec: 85, pop: 5, def: 75, color: 0xfde047, desc: 'Apex bio-titan! +75 Defense & +4 Wood/Stone per sec.' }
];

export const HIVE_RESEARCH = [
  { id: 'sharp_mandibles', name: '🦷 Serrated Mandibles', tier: 1, wood: 120, stone: 90, timeSec: 25, desc: 'Gatherers harvest +35% faster & carry +4 resources.' },
  { id: 'chitin_mortar', name: '🧱 Chitin Bio-Mortar', tier: 1, wood: 150, stone: 140, timeSec: 30, desc: 'All construction times reduced by 22%.' },
  { id: 'pheromone_trails', name: '✨ Pheromone Trails', tier: 1, wood: 180, stone: 130, timeSec: 35, desc: 'Gatherers & Scouts move 40% faster across Xylar Prime.' },
  { id: 'venom_glands', name: '🧪 Hyper-Venom Glands', tier: 1, wood: 220, stone: 200, timeSec: 40, desc: '+45% Colony Defense rating from all structures & warriors.' },
  { id: 'deep_caverns', name: '📦 Compressed Honeycombs', tier: 2, wood: 420, stone: 390, timeSec: 60, desc: '+60% Wood & Stone storage capacity.' },
  { id: 'rapid_metamorphosis', name: '🧬 Rapid Metamorphosis', tier: 2, wood: 520, stone: 480, timeSec: 75, desc: 'Alien unit hatching times reduced by 35%.' },
  { id: 'swarm_singularity', name: '🌌 Hive Mind Singularity', tier: 2, wood: 850, stone: 800, timeSec: 110, desc: 'Double Gatherer haul & +50% passive Wood/Stone generation!' }
];

function defaultHiveState() {
  return {
    colonized: false,
    wood: 85,
    stone: 65,
    hiveLevel: 0,
    built: {},          // { id: 1 } (for hive, matches hiveLevel)
    buildQueue: null,   // { type: 'build'|'upgrade_hive', id, targetLv, startMs, endMs }
    trainQueue: [],     // [{ unitId, startMs, endMs }]
    researchQueue: null,// { id, startMs, endMs }
    research: [],       // ['sharp_mandibles', ...]
    units: { gatherer: 0, builder: 0, scout: 0, warrior: 0, spitter: 0, weaver: 0, titan: 0 },
    assign: { wood: 0, stone: 0 },
    raidsRepelled: 0,
    nextRaidMs: 0,
    lastTickMs: Date.now()
  };
}

function loadHiveState() {
  try {
    const raw = localStorage.getItem(HIVE_SAVE_KEY);
    if (!raw) return defaultHiveState();
    const d = defaultHiveState(), p = JSON.parse(raw);
    return {
      ...d, ...p,
      built: { ...d.built, ...(p.built || {}) },
      units: { ...d.units, ...(p.units || {}) },
      assign: { ...d.assign, ...(p.assign || {}) },
      research: Array.isArray(p.research) ? p.research : [],
      trainQueue: Array.isArray(p.trainQueue) ? p.trainQueue : []
    };
  } catch { return defaultHiveState(); }
}

let hState = loadHiveState();
function saveHive() { try { localStorage.setItem(HIVE_SAVE_KEY, JSON.stringify(hState)); } catch {} }

export function resetHiveState() {
  hState = defaultHiveState();
  try { localStorage.removeItem(HIVE_SAVE_KEY); } catch {}
}

export function getHiveSummary() {
  tickHiveOffline();
  const builtCount = Object.keys(hState.built).filter((k) => hState.built[k] > 0).length;
  const totalBugs = Object.values(hState.units).reduce((a, b) => a + b, 0);
  return {
    colonized: hState.colonized,
    hiveLevel: hState.hiveLevel,
    builtCount,
    totalStructures: HIVE_STRUCTURES.length,
    totalBugs,
    wood: Math.floor(hState.wood),
    stone: Math.floor(hState.stone)
  };
}

function hasHiveRes(id) { return hState.research.includes(id); }

function getHiveCapsAndBonuses() {
  let woodCap = 180, stoneCap = 180, popCap = 4, def = 0;
  let woodBoost = 1, stoneBoost = 1, speedBoost = 1, passiveWood = 0, passiveStone = 0, researchTier = 0;
  for (const s of HIVE_STRUCTURES) {
    if (!hState.built[s.id]) continue;
    const mult = s.id === 'hive' ? Math.max(1, hState.hiveLevel) : 1;
    if (s.woodCap) woodCap += s.woodCap * (s.id === 'hive' ? mult : 1);
    if (s.stoneCap) stoneCap += s.stoneCap * (s.id === 'hive' ? mult : 1);
    if (s.pop) popCap += s.pop + (s.id === 'hive' ? (mult - 1) * 4 : 0);
    if (s.def) def += s.def * (s.id === 'hive' ? mult : 1);
    if (s.woodBoost) woodBoost += s.woodBoost;
    if (s.stoneBoost) stoneBoost += s.stoneBoost;
    if (s.speedBoost) speedBoost += s.speedBoost;
    if (s.passiveWood) passiveWood += s.passiveWood;
    if (s.passiveStone) passiveStone += s.passiveStone;
    if (s.researchTier) researchTier = Math.max(researchTier, s.researchTier);
  }
  if (hasHiveRes('deep_caverns')) { woodCap = Math.round(woodCap * 1.6); stoneCap = Math.round(stoneCap * 1.6); }
  if (hasHiveRes('sharp_mandibles')) { woodBoost += 0.35; stoneBoost += 0.35; }
  if (hasHiveRes('pheromone_trails')) speedBoost += 0.4;
  if (hasHiveRes('swarm_singularity')) { woodBoost *= 1.5; stoneBoost *= 1.5; passiveWood *= 1.5; passiveStone *= 1.5; }

  let popUsed = 0;
  for (const u of HIVE_UNITS) {
    const cnt = hState.units[u.id] || 0;
    popUsed += cnt * u.pop;
    def += cnt * u.def;
  }
  // Include queued units in popUsed
  for (const q of hState.trainQueue) {
    const u = HIVE_UNITS.find((x) => x.id === q.unitId);
    if (u) popUsed += u.pop;
  }
  if (hasHiveRes('venom_glands')) def = Math.round(def * 1.45);
  passiveWood += (hState.units.titan || 0) * 4;
  passiveStone += (hState.units.titan || 0) * 4;

  const buildSpeedMult = (1 + (hState.units.builder || 0) * 0.2) * (hasHiveRes('chitin_mortar') ? 1.28 : 1) * (hState.built.overmind_citadel ? 1.5 : 1);
  const trainSpeedMult = (1 + (hState.units.weaver || 0) * 0.15) * (hState.built.pheromone_tower ? 1.25 : 1) * (hasHiveRes('rapid_metamorphosis') ? 1.54 : 1);
  const carryBonus = (hasHiveRes('sharp_mandibles') ? 4 : 0) + (hState.units.weaver || 0) * 2;
  const carryAmt = Math.round((8 + carryBonus) * (hasHiveRes('swarm_singularity') ? 2 : 1));
  return { woodCap, stoneCap, popCap, popUsed, def, woodBoost, stoneBoost, speedBoost, passiveWood, passiveStone, researchTier, buildSpeedMult, trainSpeedMult, carryAmt };
}

function addHiveResources(w, s) {
  const c = getHiveCapsAndBonuses();
  hState.wood = Math.min(c.woodCap, hState.wood + w);
  hState.stone = Math.min(c.stoneCap, hState.stone + s);
}

function tickHiveOffline() {
  const now = Date.now();
  const elapsedSec = Math.min(7200, Math.max(0, (now - (hState.lastTickMs || now)) / 1000));
  hState.lastTickMs = now;
  const c = getHiveCapsAndBonuses();
  // Resolve completed build queue
  if (hState.buildQueue && now >= hState.buildQueue.endMs) {
    const q = hState.buildQueue;
    hState.buildQueue = null;
    if (q.type === 'upgrade_hive') { hState.hiveLevel = q.targetLv; hState.built.hive = q.targetLv; }
    else { hState.built[q.id] = 1; if (q.id === 'hive') hState.hiveLevel = 1; }
  }
  // Resolve completed research queue
  if (hState.researchQueue && now >= hState.researchQueue.endMs) {
    if (!hState.research.includes(hState.researchQueue.id)) hState.research.push(hState.researchQueue.id);
    hState.researchQueue = null;
  }
  // Resolve completed training queue
  while (hState.trainQueue.length && now >= hState.trainQueue[0].endMs) {
    const done = hState.trainQueue.shift();
    hState.units[done.unitId] = (hState.units[done.unitId] || 0) + 1;
    // Auto-assign newly hatched gatherers to balance Wood & Stone
    if (done.unitId === 'gatherer') {
      if (hState.assign.wood <= hState.assign.stone) hState.assign.wood++;
      else hState.assign.stone++;
    }
  }
  // Offline passive + gatherer production when away > 3s
  if (elapsedSec > 3 && hState.hiveLevel > 0) {
    const woodPerSec = c.passiveWood + (hState.assign.wood || 0) * 1.15 * c.woodBoost;
    const stonePerSec = c.passiveStone + (hState.assign.stone || 0) * 1.15 * c.stoneBoost;
    addHiveResources(woodPerSec * elapsedSec, stonePerSec * elapsedSec);
  }
  saveHive();
}

function fmtSec(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), r = s % 60;
  return r > 0 ? `${m}m ${r}s` : `${m}m`;
}

let hiveRenderer = null;
let hiveRaf = null;

export function disposeHivePlanet() {
  if (hiveRaf) { cancelAnimationFrame(hiveRaf); hiveRaf = null; }
  if (hiveRenderer) { hiveRenderer.dispose(); hiveRenderer = null; }
}

// 3D PROCEDURAL INSECTOID STRUCTURES — ORGANIC CHITIN, HONEYCOMBS, SPORE DOMES & BIO-SPIRES
function buildAlienMesh(id, hiveLv = 1) {
  const g = new THREE.Group();
  const chitin = (c, em = 0x000000, ei = 0.5) => new THREE.MeshStandardMaterial({ color: c, emissive: em, emissiveIntensity: em ? ei : 0, roughness: 0.42, metalness: 0.22 });
  const bio = (c, em, ei = 1.1) => new THREE.MeshStandardMaterial({ color: c, emissive: em, emissiveIntensity: ei, roughness: 0.25, metalness: 0.15 });
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  // Organic chitin foundation mound
  add(new THREE.CylinderGeometry(0.95, 1.18, 0.24, 10), chitin(0x3f2e21), 0, 0.08, 0);

  switch (id) {
    case 'hive': {
      const sc = 0.9 + hiveLv * 0.14;
      add(new THREE.ConeGeometry(1.15 * sc, 1.7 * sc, 7), chitin(0x7c2d12, 0x431407, 0.35), 0, 0.9 * sc, 0);
      add(new THREE.TorusGeometry(0.85 * sc, 0.16, 7, 14), chitin(0xb45309), 0, 0.55 * sc, 0, Math.PI / 2);
      add(new THREE.TorusGeometry(0.55 * sc, 0.13, 7, 14), chitin(0xd97706), 0, 1.1 * sc, 0, Math.PI / 2);
      const heart = add(new THREE.OctahedronGeometry(0.35 * sc, 1), bio(0xa3e635, 0x84cc16, 1.5), 0, 1.95 * sc, 0);
      heart.name = 'bob';
      if (hiveLv >= 2) { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; add(new THREE.ConeGeometry(0.32, 0.95, 6), chitin(0x9a3412), Math.cos(a) * 1.1, 0.52, Math.sin(a) * 1.1); } }
      if (hiveLv >= 3) add(new THREE.TorusGeometry(1.25 * sc, 0.06, 8, 28), bio(0xfde047, 0xf59e0b, 1.2), 0, 1.65 * sc, 0, Math.PI / 2.3).name = 'spinY';
      if (hiveLv >= 4) { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; add(new THREE.SphereGeometry(0.2, 8, 8), bio(0x38bdf8, 0x0284c7, 1.3), Math.cos(a) * 0.9, 1.3, Math.sin(a) * 0.9).name = 'pulse'; } }
      if (hiveLv >= 5) add(new THREE.TorusGeometry(1.65, 0.08, 8, 32), bio(0xe879f9, 0xa855f7, 1.5), 0, 2.35 * sc, 0, Math.PI / 2).name = 'spinYFast';
      break;
    }
    case 'timber_pit':
      add(new THREE.CylinderGeometry(0.7, 0.85, 0.5, 8), chitin(0x713f12), 0, 0.4, 0);
      for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.11, 0.12, 0.95, 7), chitin(0x854d0e), -0.4 + i * 0.2, 0.72, (i % 2) * 0.18 - 0.1, 0, 0, Math.PI / 2);
      add(new THREE.SphereGeometry(0.22, 8, 8), bio(0xfacc15, 0xeab308, 1.0), 0, 1.05, 0).name = 'pulse';
      break;
    case 'quarry_silo':
      add(new THREE.DodecahedronGeometry(0.68, 0), chitin(0x334155), 0, 0.68, 0);
      add(new THREE.OctahedronGeometry(0.32, 0), bio(0x2dd4bf, 0x0d9488, 1.1), 0.42, 0.92, 0.25).name = 'spinY';
      add(new THREE.OctahedronGeometry(0.26, 0), bio(0x38bdf8, 0x0284c7, 1.0), -0.44, 0.8, -0.2);
      break;
    case 'brood_cell':
    case 'chrysalis_dorm': {
      const cnt = id === 'chrysalis_dorm' ? 6 : 3;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2, r = cnt > 3 ? 0.52 : 0.36;
        const egg = add(new THREE.SphereGeometry(0.28, 10, 10), bio(id === 'chrysalis_dorm' ? 0xf0abfc : 0xbef264, id === 'chrysalis_dorm' ? 0xc026d3 : 0x65a30d, 1.1), Math.cos(a) * r, 0.52, Math.sin(a) * r);
        egg.scale.set(0.85, 1.35, 0.85); egg.name = 'pulse';
      }
      break;
    }
    case 'forager_nest':
    case 'mason_burrow':
      add(new THREE.SphereGeometry(0.76, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), chitin(id === 'mason_burrow' ? 0x92400e : 0x365314), 0, 0.2, 0);
      add(new THREE.BoxGeometry(0.36, 0.42, 0.25), bio(id === 'mason_burrow' ? 0xf59e0b : 0x84cc16, id === 'mason_burrow' ? 0xd97706 : 0x4d7c0f, 1.2), 0, 0.38, 0.65);
      add(new THREE.ConeGeometry(0.22, 0.6, 6), chitin(0x451a03), 0, 1.15, 0).name = 'bob';
      break;
    case 'thorn_wall':
      for (let i = -2; i <= 2; i++) add(new THREE.ConeGeometry(0.18, 1.1 + (2 - Math.abs(i)) * 0.22, 5), chitin(0x4d7c0f, 0x365314, 0.4), i * 0.36, 0.65, 0, 0, 0, i * 0.08);
      break;
    case 'spore_lab':
    case 'mutagen_sanctum': {
      const tall = id === 'mutagen_sanctum';
      add(new THREE.CylinderGeometry(0.26, 0.42, tall ? 1.5 : 1.0, 8), chitin(0x312e81), 0, tall ? 0.9 : 0.65, 0);
      add(new THREE.SphereGeometry(tall ? 0.85 : 0.65, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), bio(tall ? 0xe879f9 : 0x38bdf8, tall ? 0x9333ea : 0x0284c7, 1.2), 0, tall ? 1.5 : 1.05, 0);
      add(new THREE.TorusGeometry(tall ? 0.95 : 0.72, 0.05, 8, 22), bio(0x00ff9d, 0x00ff9d, 1.3), 0, tall ? 1.45 : 1.0, 0, Math.PI / 2).name = 'spinY';
      break;
    }
    case 'scouting_roost':
    case 'wasp_hangar':
      add(new THREE.CylinderGeometry(0.22, 0.52, 1.45, 7), chitin(0x4c1d95), 0, 0.88, 0);
      add(new THREE.TorusGeometry(0.65, 0.1, 7, 16), chitin(0x7e22ce), 0, 1.55, 0, Math.PI / 2);
      add(new THREE.ConeGeometry(0.32, 0.55, 4), bio(id === 'wasp_hangar' ? 0xa3e635 : 0x38bdf8, id === 'wasp_hangar' ? 0x65a30d : 0x0284c7, 1.3), 0, 1.9, 0).name = 'spinYFast';
      break;
    case 'acid_tower':
    case 'plasma_beetle_turret': {
      const pl = id === 'plasma_beetle_turret';
      add(new THREE.CylinderGeometry(0.3, 0.55, 1.6, 8), chitin(pl ? 0x1e293b : 0x3f6212), 0, 0.95, 0);
      add(new THREE.SphereGeometry(0.36, 12, 12), bio(pl ? 0x38bdf8 : 0xa3e635, pl ? 0x00e5ff : 0x84cc16, 1.6), 0, 1.92, 0).name = 'pulse';
      add(new THREE.TorusGeometry(0.55, 0.05, 8, 20), bio(pl ? 0xe879f9 : 0xfde047, pl ? 0xa855f7 : 0xf59e0b, 1.3), 0, 1.92, 0, Math.PI / 3).name = 'spinYFast';
      break;
    }
    case 'nectar_vat':
    case 'deep_silo': {
      const big = id === 'deep_silo';
      add(new THREE.CylinderGeometry(big ? 0.85 : 0.62, big ? 0.95 : 0.72, big ? 1.25 : 0.95, 6), chitin(big ? 0x0f172a : 0x78350f), 0, big ? 0.78 : 0.62, 0);
      add(new THREE.CylinderGeometry(big ? 0.7 : 0.5, big ? 0.7 : 0.5, 0.25, 6), bio(big ? 0x38bdf8 : 0xfbbf24, big ? 0x0284c7 : 0xd97706, 1.2), 0, big ? 1.45 : 1.12, 0).name = 'pulse';
      break;
    }
    case 'mandible_barracks':
      add(new THREE.BoxGeometry(1.1, 0.75, 0.95), chitin(0x7f1d1d), 0, 0.52, 0);
      add(new THREE.ConeGeometry(0.24, 1.15, 5), chitin(0xfef3c7), -0.58, 0.92, 0.45, 0.35, 0, -0.35);
      add(new THREE.ConeGeometry(0.24, 1.15, 5), chitin(0xfef3c7), 0.58, 0.92, 0.45, 0.35, 0, 0.35);
      add(new THREE.OctahedronGeometry(0.26, 0), bio(0xef4444, 0xdc2626, 1.4), 0, 1.25, 0).name = 'spinY';
      break;
    case 'saw_beetle_mill':
    case 'crusher_kiln':
      add(new THREE.BoxGeometry(1.0, 0.7, 0.85), chitin(id === 'saw_beetle_mill' ? 0x713f12 : 0x334155), 0, 0.5, 0);
      add(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), bio(id === 'saw_beetle_mill' ? 0xf59e0b : 0x2dd4bf, id === 'saw_beetle_mill' ? 0xd97706 : 0x0d9488, 1.1), 0, 1.05, 0, Math.PI / 2).name = 'spinZFast';
      break;
    case 'pheromone_tower':
      add(new THREE.CylinderGeometry(0.14, 0.36, 2.1, 8), chitin(0x581c87), 0, 1.2, 0);
      add(new THREE.TorusGeometry(0.55, 0.05, 8, 22), bio(0xe879f9, 0xd946ef, 1.5), 0, 1.85, 0, Math.PI / 2).name = 'pulse';
      add(new THREE.TorusGeometry(0.85, 0.04, 8, 22), bio(0x38bdf8, 0x00e5ff, 1.3), 0, 1.5, 0, Math.PI / 2).name = 'spinY';
      break;
    case 'royal_chamber':
      add(new THREE.SphereGeometry(0.82, 14, 12), chitin(0x701a75), 0, 0.78, 0);
      add(new THREE.TorusGeometry(0.92, 0.08, 8, 24), bio(0xfde047, 0xf59e0b, 1.3), 0, 0.9, 0, Math.PI / 2).name = 'spinY';
      add(new THREE.OctahedronGeometry(0.32, 0), bio(0xf472b6, 0xec4899, 1.5), 0, 1.85, 0).name = 'bob';
      break;
    case 'titan_cocoon':
      add(new THREE.SphereGeometry(0.9, 14, 12), chitin(0x422006, 0x713f12, 0.5), 0, 0.95, 0).scale.set(0.9, 1.3, 0.9);
      add(new THREE.TorusGeometry(1.05, 0.08, 8, 24), bio(0xfde047, 0xf59e0b, 1.5), 0, 1.0, 0, Math.PI / 3).name = 'spinYFast';
      break;
    case 'overmind_citadel':
      add(new THREE.ConeGeometry(1.1, 2.6, 6), chitin(0x3b0764, 0x581c87, 0.6), 0, 1.45, 0);
      add(new THREE.SphereGeometry(0.45, 14, 14), bio(0x00ff9d, 0x00e5ff, 1.8), 0, 2.95, 0).name = 'bob';
      add(new THREE.TorusGeometry(1.35, 0.07, 8, 32), bio(0xfde047, 0xf59e0b, 1.5), 0, 2.0, 0, Math.PI / 2.2).name = 'spinYFast';
      add(new THREE.TorusGeometry(1.65, 0.06, 8, 32), bio(0xe879f9, 0xa855f7, 1.5), 0, 1.4, 0, -Math.PI / 2.4).name = 'spinY';
      break;
    default:
      add(new THREE.DodecahedronGeometry(0.6, 0), chitin(0x65a30d), 0, 0.6, 0);
  }
  return g;
}

// 3D ANIMATED BUG ALIEN AGENT
function buildBugAgentMesh(unitId, colorHex) {
  const g = new THREE.Group();
  const isFlyer = unitId === 'scout' || unitId === 'spitter' || unitId === 'weaver';
  const sc = unitId === 'titan' ? 1.55 : unitId === 'warrior' ? 1.15 : unitId === 'weaver' ? 1.1 : 0.85;
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.22 * sc, 9, 8), bodyMat); abd.position.set(0, 0.24 * sc, -0.22 * sc); abd.scale.set(0.9, 0.85, 1.25); g.add(abd);
  const thx = new THREE.Mesh(new THREE.SphereGeometry(0.16 * sc, 8, 8), darkMat); thx.position.set(0, 0.24 * sc, 0.06 * sc); g.add(thx);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13 * sc, 8, 8), bodyMat); head.position.set(0, 0.26 * sc, 0.24 * sc); g.add(head);
  [-0.06, 0.06].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038 * sc, 6, 6), eyeMat); eye.position.set(ex * sc, 0.3 * sc, 0.33 * sc); g.add(eye);
  });
  // 6 skittering legs
  for (let i = -1; i <= 1; i++) {
    [-1, 1].forEach((side) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * sc, 0.015 * sc, 0.26 * sc, 5), darkMat);
      leg.position.set(side * 0.18 * sc, 0.12 * sc, i * 0.12 * sc); leg.rotation.z = side * 0.7; g.add(leg);
    });
  }
  if (isFlyer) {
    const wMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * sc, 0.16 * sc), wMat); wL.position.set(-0.22 * sc, 0.38 * sc, 0); wL.rotation.x = Math.PI / 2; wL.name = 'wingL';
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * sc, 0.16 * sc), wMat); wR.position.set(0.22 * sc, 0.38 * sc, 0); wR.rotation.x = Math.PI / 2; wR.name = 'wingR';
    g.add(wL, wR);
  }
  // Carry cargo mesh (hidden until Gatherer carries wood or stone!)
  const cargoWood = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
  cargoWood.rotation.z = Math.PI / 2; cargoWood.position.set(0, 0.45 * sc, 0.12 * sc); cargoWood.visible = false; cargoWood.name = 'cargoWood';
  const cargoStone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.5 }));
  cargoStone.position.set(0, 0.45 * sc, 0.12 * sc); cargoStone.visible = false; cargoStone.name = 'cargoStone';
  g.add(cargoWood, cargoStone);
  return g;
}

export function openHivePlanet(container, onExitToSpace) {
  disposeHivePlanet();
  tickHiveOffline();
  if (!hState.colonized) { hState.colonized = true; saveHive(); }
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;border-radius:12px;background:#071318;';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
  wrap.appendChild(canvas);

  // TOP HUD
  const topBar = document.createElement('div');
  topBar.style.cssText = 'position:absolute;top:8px;left:8px;right:8px;z-index:6;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;pointer-events:none;';
  const resBadge = document.createElement('div');
  resBadge.style.cssText = 'pointer-events:auto;background:rgba(7,19,24,0.88);border:1px solid #84cc16;border-radius:10px;padding:6px 9px;font-size:11px;font-weight:900;color:#ecfccb;line-height:1.35;';
  const rightBtns = document.createElement('div');
  rightBtns.style.cssText = 'display:flex;gap:5px;pointer-events:auto;';
  const mkBtn = (txt, bg = 'rgba(15,23,42,0.9)', col = '#f8fafc') => {
    const b = document.createElement('button');
    b.style.cssText = `background:${bg};color:${col};border:1px solid #475569;border-radius:9px;padding:6px 9px;font-size:12px;font-weight:900;cursor:pointer;`;
    b.textContent = txt; return b;
  };
  const zIn = mkBtn('＋'), zOut = mkBtn('－');
  const exitBtn = mkBtn('🚀 Space', 'linear-gradient(180deg,#38bdf8,#0284c7)', '#031520');
  exitBtn.addEventListener('click', () => { saveHive(); disposeHivePlanet(); onExitToSpace(); });
  rightBtns.append(zIn, zOut, exitBtn);
  topBar.append(resBadge, rightBtns);
  wrap.appendChild(topBar);

  // LIVE QUEUE STATUS BANNER
  const queueBar = document.createElement('div');
  queueBar.style.cssText = 'position:absolute;top:56px;left:8px;right:8px;z-index:5;pointer-events:none;display:none;background:rgba(15,23,42,0.86);border:1px solid #f59e0b;border-radius:9px;padding:5px 9px;font-size:11px;font-weight:800;color:#fde047;';
  wrap.appendChild(queueBar);

  // TOAST
  const toast = document.createElement('div');
  toast.style.cssText = 'position:absolute;top:92px;left:50%;transform:translateX(-50%);z-index:12;background:rgba(15,23,42,0.95);border:1.5px solid #84cc16;color:#ecfccb;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:900;opacity:0;pointer-events:none;transition:opacity 0.25s;white-space:nowrap;';
  wrap.appendChild(toast);
  let toastT = null;
  const showToast = (msg) => { toast.textContent = msg; toast.style.opacity = '1'; clearTimeout(toastT); toastT = setTimeout(() => { toast.style.opacity = '0'; }, 2400); };

  // BOTTOM COMMAND BAR (4 MODULES: BUILD 23, HATCH & ASSIGN, RESEARCH, DEFENSE)
  const botBar = document.createElement('div');
  botBar.style.cssText = 'position:absolute;bottom:8px;left:8px;right:8px;z-index:6;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;';
  const mkNav = (txt, grad, col = '#03150e') => {
    const b = document.createElement('button');
    b.className = 'act-btn'; b.style.cssText = `padding:9px 4px;font-size:11px;background:${grad};color:${col};`;
    b.textContent = txt; return b;
  };
  const btnBuild = mkNav('🏗️ Build', 'linear-gradient(180deg,#a3e635,#65a30d)');
  const btnUnits = mkNav('🐛 Swarm', 'linear-gradient(180deg,#fde047,#f59e0b)');
  const btnRes = mkNav('🧬 BioLab', 'linear-gradient(180deg,#38bdf8,#0284c7)', '#031520');
  const btnDef = mkNav('🛡️ Raid', 'linear-gradient(180deg,#fb7185,#e11d48)', '#fff');
  botBar.append(btnBuild, btnUnits, btnRes, btnDef);
  wrap.appendChild(botBar);

  // DRAWER
  const drawer = document.createElement('div');
  drawer.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:74%;z-index:9;display:none;flex-direction:column;background:rgba(7,15,22,0.97);border-top:2px solid #84cc16;border-radius:16px 16px 0 0;padding:10px;';
  const dHead = document.createElement('div');
  dHead.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;';
  const dTitle = document.createElement('strong'); dTitle.style.cssText = 'font-size:14px;color:#a3e635;';
  const dClose = mkBtn('✕'); dClose.addEventListener('click', () => { drawer.style.display = 'none'; activeDrawer = null; });
  dHead.append(dTitle, dClose);
  const dBody = document.createElement('div');
  dBody.style.cssText = 'display:flex;flex-direction:column;gap:7px;overflow-y:auto;flex:1;padding-bottom:10px;';
  drawer.append(dHead, dBody);
  wrap.appendChild(drawer);
  container.appendChild(wrap);

  let activeDrawer = null;

  // === THREE.JS XYLAR PRIME PLANET SCENE ===
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x091a1f);
  scene.fog = new THREE.FogExp2(0x091a1f, 0.015);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 160);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  hiveRenderer = renderer;

  const resize = () => {
    const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || 460;
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
  };
  resize();

  scene.add(new THREE.HemisphereLight(0xa3e635, 0x3b0764, 1.15));
  const sun = new THREE.DirectionalLight(0xfef9c3, 1.9); sun.position.set(16, 26, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -18; sun.shadow.camera.right = 18; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  scene.add(sun);

  // Alien Ground Disk + Rim
  const gCanvas = document.createElement('canvas'); gCanvas.width = 256; gCanvas.height = 256;
  const gCtx = gCanvas.getContext('2d');
  gCtx.fillStyle = '#1b3b2b'; gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    gCtx.fillStyle = Math.random() < 0.5 ? 'rgba(132,204,22,0.22)' : 'rgba(88,28,135,0.22)';
    gCtx.beginPath(); gCtx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 0, Math.PI * 2); gCtx.fill();
  }
  const gTex = new THREE.CanvasTexture(gCanvas); gTex.wrapS = gTex.wrapT = THREE.RepeatWrapping; gTex.repeat.set(6, 6);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 0.8, 36), new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.88 }));
  ground.position.y = -0.4; ground.receiveShadow = true; scene.add(ground);

  // Alien Sky Moons & Bio-Ring
  const skyRing = new THREE.Mesh(new THREE.TorusGeometry(26, 0.25, 8, 64), new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.35 }));
  skyRing.rotation.set(Math.PI / 2.6, 0.3, 0); skyRing.position.y = 6; scene.add(skyRing);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 16), new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x581c87, emissiveIntensity: 0.6 }));
  moon.position.set(-22, 18, -24); scene.add(moon);

  // HARVESTABLE XENO-TREES (WOOD) & CRYSTAL-STONE OUTCROPS (STONE) AROUND THE PERIMETER!
  const treePositions = [
    [-11.2, -3.5], [-10.5, 4.8], [-12.0, 0.8], [-8.8, 9.6], [-4.5, 11.4], [-11.4, -7.8], [-6.8, -10.8]
  ];
  const rockPositions = [
    [11.2, -3.2], [10.8, 4.5], [12.1, 0.6], [8.6, 9.5], [4.2, 11.2], [11.0, -7.8], [6.6, -10.6]
  ];

  const resourceGroup = new THREE.Group(); scene.add(resourceGroup);
  const clickTargets = [];

  treePositions.forEach(([tx, tz], idx) => {
    const tr = new THREE.Group(); tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.5, 7), new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.85 }));
    trunk.position.y = 0.75; trunk.castShadow = true;
    const cap1 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.15, 7), new THREE.MeshStandardMaterial({ color: 0x65a30d, emissive: 0x365314, emissiveIntensity: 0.45 }));
    cap1.position.y = 1.7; cap1.castShadow = true;
    const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.7 }));
    cap2.position.y = 2.25;
    tr.add(trunk, cap1, cap2); tr.userData = { type: 'tree', idx };
    resourceGroup.add(tr); clickTargets.push(tr);
  });

  rockPositions.forEach(([rx, rz], idx) => {
    const rk = new THREE.Group(); rk.position.set(rx, 0, rz);
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }));
    base.position.y = 0.45; base.scale.set(1.15, 0.82, 1.0); base.castShadow = true;
    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.9 }));
    crys.position.set(0.22, 0.95, 0.1);
    rk.add(base, crys); rk.userData = { type: 'rock', idx };
    resourceGroup.add(rk); clickTargets.push(rk);
  });

  // STRUCTURES GROUP & BUG AGENTS GROUP
  const structuresGroup = new THREE.Group(); scene.add(structuresGroup);
  const agentsGroup = new THREE.Group(); scene.add(agentsGroup);
  const fxParts = [], pGeo = new THREE.OctahedronGeometry(0.13, 0);
  const burst3D = (x, y, z, hex = 0xa3e635, count = 14) => {
    const mat = new THREE.MeshBasicMaterial({ color: hex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(pGeo, mat); m.position.set(x, y + 0.5, z); scene.add(m);
      fxParts.push({ m, vx: (Math.random() - 0.5) * 0.14, vy: 0.1 + Math.random() * 0.12, vz: (Math.random() - 0.5) * 0.14, life: 36 });
    }
  };

  let structClickables = [];

  function syncStructures() {
    while (structuresGroup.children.length) structuresGroup.remove(structuresGroup.children[0]);
    structClickables = [];
    for (const s of HIVE_STRUCTURES) {
      const [bx, bz] = s.pos;
      const isBuilt = !!hState.built[s.id];
      const isBuilding = hState.buildQueue && hState.buildQueue.id === s.id;
      if (isBuilt) {
        const mesh = buildAlienMesh(s.id, hState.hiveLevel);
        mesh.position.set(bx, 0, bz);
        mesh.userData = { type: 'struct', id: s.id };
        structuresGroup.add(mesh);
        structClickables.push(mesh);
      } else if (isBuilding) {
        // Pulsing Amber Chrysalis Construction Cocoon!
        const coc = new THREE.Group(); coc.position.set(bx, 0, bz);
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.1, transparent: true, opacity: 0.82 }));
        egg.position.y = 0.65; egg.scale.set(0.95, 1.25, 0.95); egg.name = 'pulse';
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; ring.name = 'spinYFast';
        coc.add(egg, ring); coc.userData = { type: 'struct', id: s.id };
        structuresGroup.add(coc); structClickables.push(coc);
      } else if (canUnlockStructure(s)) {
        // Glowing Ready-to-Build Bio Pad
        const pad = new THREE.Group(); pad.position.set(bx, 0, bz);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xa3e635, side: THREE.DoubleSide }));
        ring.position.y = 0.06;
        const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x84cc16, emissiveIntensity: 1.2 }));
        marker.position.y = 0.52; marker.name = 'bob';
        pad.add(ring, marker); pad.userData = { type: 'struct', id: s.id };
        structuresGroup.add(pad); structClickables.push(pad);
      }
    }
  }

  // LIVE 3D BUG AGENTS (Gatherers physically walk Hive <-> Trees / Rocks!)
  const bugAgents = [];
  function syncBugAgents() {
    // Cap visual 3D bugs per species at 12 for silky 60fps mobile performance while full unit counts still produce!
    while (agentsGroup.children.length) agentsGroup.remove(agentsGroup.children[0]);
    bugAgents.length = 0;

    const woodAssign = Math.min(12, hState.assign.wood || 0);
    const stoneAssign = Math.min(12, hState.assign.stone || 0);
    const idleGath = Math.min(6, Math.max(0, (hState.units.gatherer || 0) - (hState.assign.wood || 0) - (hState.assign.stone || 0)));

    const spawn = (unitId, role, idx) => {
      const uDef = HIVE_UNITS.find((x) => x.id === unitId);
      const mesh = buildBugAgentMesh(unitId, uDef ? uDef.color : 0x84cc16);
      const ang = Math.random() * Math.PI * 2;
      mesh.position.set(Math.cos(ang) * 2.2, (unitId === 'scout' || unitId === 'spitter' || unitId === 'weaver') ? 1.15 : 0.02, Math.sin(ang) * 2.2);
      agentsGroup.add(mesh);
      const targetList = role === 'wood' ? treePositions : rockPositions;
      const tPos = targetList[idx % targetList.length];
      bugAgents.push({
        mesh, unitId, role,
        state: 'to_res',
        tx: tPos[0], tz: tPos[1],
        harvestTimer: 0,
        patrolAng: ang,
        patrolRad: unitId === 'scout' ? 10.5 : unitId === 'titan' ? 6.5 : 4.5 + Math.random() * 4,
        speed: unitId === 'scout' ? 3.8 : unitId === 'spitter' ? 3.1 : unitId === 'titan' ? 1.4 : 2.35
      });
    };

    for (let i = 0; i < woodAssign; i++) spawn('gatherer', 'wood', i);
    for (let i = 0; i < stoneAssign; i++) spawn('gatherer', 'stone', i);
    for (let i = 0; i < idleGath; i++) spawn('gatherer', 'idle', i);
    for (const uid of ['builder', 'scout', 'warrior', 'spitter', 'weaver', 'titan']) {
      const cnt = Math.min(8, hState.units[uid] || 0);
      for (let i = 0; i < cnt; i++) spawn(uid, uid, i);
    }
  }

  function canUnlockStructure(s) {
    if (hState.built[s.id]) return false;
    if (hState.hiveLevel < s.reqHive) return false;
    if (s.req && !hState.built[s.req]) return false;
    return true;
  }

  function startBuild(s) {
    if (hState.buildQueue) { showToast('⏳ Only 1 structure can build at a time!'); return; }
    if (!canUnlockStructure(s)) return;
    if (hState.wood < s.wood || hState.stone < s.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    const c = getHiveCapsAndBonuses();
    hState.wood -= s.wood; hState.stone -= s.stone;
    const durMs = Math.max(3000, Math.round((s.timeSec / c.buildSpeedMult) * 1000));
    hState.buildQueue = { type: 'build', id: s.id, targetLv: 1, startMs: Date.now(), endMs: Date.now() + durMs };
    saveHive(); sfx.coin();
    syncStructures(); refreshDrawer();
    showToast(`🏗️ Building ${s.name} (${fmtSec(durMs / 1000)})!`);
  }

  function startHiveUpgrade() {
    if (hState.buildQueue) { showToast('⏳ Finish current construction first!'); return; }
    const nextLv = hState.hiveLevel + 1;
    const up = HIVE_UPGRADE_COSTS[nextLv];
    if (!up) return;
    if (hState.wood < up.wood || hState.stone < up.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    const c = getHiveCapsAndBonuses();
    hState.wood -= up.wood; hState.stone -= up.stone;
    const durMs = Math.max(5000, Math.round((up.timeSec / c.buildSpeedMult) * 1000));
    hState.buildQueue = { type: 'upgrade_hive', id: 'hive', targetLv: nextLv, startMs: Date.now(), endMs: Date.now() + durMs };
    saveHive(); sfx.jackpot();
    syncStructures(); refreshDrawer();
    showToast(`👑 Upgrading Hive to Lv ${nextLv} (${fmtSec(durMs / 1000)})!`);
  }

  function startTrainUnit(u) {
    if (!hState.built[u.reqB]) return;
    const c = getHiveCapsAndBonuses();
    if (c.popUsed + u.pop > c.popCap) { showToast('❌ Population full! Build Brood/Dormitory or upgrade Hive.'); return; }
    if (hState.wood < u.wood || hState.stone < u.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    hState.wood -= u.wood; hState.stone -= u.stone;
    const durMs = Math.max(2500, Math.round((u.timeSec / c.trainSpeedMult) * 1000));
    const startAt = hState.trainQueue.length ? hState.trainQueue[hState.trainQueue.length - 1].endMs : Date.now();
    hState.trainQueue.push({ unitId: u.id, startMs: startAt, endMs: startAt + durMs });
    saveHive(); sfx.coin();
    refreshDrawer();
    showToast(`🥚 Hatching ${u.name} (${fmtSec(durMs / 1000)})!`);
  }

  function startResearch(r) {
    if (hState.researchQueue) { showToast('⏳ Research already in progress!'); return; }
    if (hasHiveRes(r.id)) return;
    const c = getHiveCapsAndBonuses();
    if (c.researchTier < r.tier) return;
    if (hState.wood < r.wood || hState.stone < r.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    hState.wood -= r.wood; hState.stone -= r.stone;
    const durMs = Math.max(4000, r.timeSec * 1000);
    hState.researchQueue = { id: r.id, startMs: Date.now(), endMs: Date.now() + durMs };
    saveHive(); sfx.coin();
    refreshDrawer();
    showToast(`🧬 Researching ${r.name} (${fmtSec(durMs / 1000)})!`);
  }

  function triggerRaidBattle() {
    const c = getHiveCapsAndBonuses();
    const raidPower = 20 + hState.raidsRepelled * 32;
    if (c.def >= raidPower) {
      hState.raidsRepelled++;
      const wGain = 65 + hState.raidsRepelled * 45, sGain = 55 + hState.raidsRepelled * 40;
      addHiveResources(wGain, sGain); saveHive(); sfx.jackpot();
      burst3D(0, 1.5, 0, 0x00ff9d, 26);
      showToast(`🛡️ Raid Repelled! +${wGain}🪵 +${sGain}🪨!`);
    } else {
      const lostW = Math.min(Math.floor(hState.wood * 0.15), 40);
      hState.wood -= lostW; saveHive(); sfx.rockBreak();
      showToast(`⚠️ Swarm Overwhelmed! Need ${raidPower} Defense (Have ${c.def}). -${lostW}🪵`);
    }
    refreshDrawer();
  }

  function updateTopHud() {
    const c = getHiveCapsAndBonuses();
    const builtN = Object.keys(hState.built).filter((k) => hState.built[k] > 0).length;
    resBadge.innerHTML = `🪲 Xylar Prime · Hive Lv ${hState.hiveLevel}/5 (${builtN}/23)<br>🪵 ${Math.floor(hState.wood)}/${c.woodCap} · 🪨 ${Math.floor(hState.stone)}/${c.stoneCap} · 🐛 ${c.popUsed}/${c.popCap} · 🛡️ ${c.def}`;

    const parts = [];
    const now = Date.now();
    if (hState.buildQueue) {
      const rem = (hState.buildQueue.endMs - now) / 1000;
      const nm = hState.buildQueue.type === 'upgrade_hive' ? `Hive Lv ${hState.buildQueue.targetLv}` : (HIVE_STRUCTURES.find((x) => x.id === hState.buildQueue.id)?.name || 'Building');
      parts.push(`🏗️ ${nm}: ${fmtSec(rem)}`);
    }
    if (hState.trainQueue.length) {
      const q = hState.trainQueue[0];
      const u = HIVE_UNITS.find((x) => x.id === q.unitId);
      parts.push(`🥚 ${u?.name || 'Bug'} (${hState.trainQueue.length}): ${fmtSec((q.endMs - now) / 1000)}`);
    }
    if (hState.researchQueue) {
      const r = HIVE_RESEARCH.find((x) => x.id === hState.researchQueue.id);
      parts.push(`🧬 ${r?.name}: ${fmtSec((hState.researchQueue.endMs - now) / 1000)}`);
    }
    if (parts.length) { queueBar.style.display = 'block'; queueBar.textContent = parts.join('  ·  '); }
    else queueBar.style.display = 'none';
  }

  function refreshDrawer() {
    if (!activeDrawer) return;
    dBody.innerHTML = '';
    const c = getHiveCapsAndBonuses();
    const now = Date.now();

    if (activeDrawer === 'build') {
      const builtN = Object.keys(hState.built).filter((k) => hState.built[k] > 0).length;
      dTitle.textContent = `🏗️ Alien Structures (${builtN}/23 Built · Strict Tech Order)`;

      // Hive Upgrade Banner
      if (hState.hiveLevel >= 1 && hState.hiveLevel < 5) {
        const nextLv = hState.hiveLevel + 1, up = HIVE_UPGRADE_COSTS[nextLv];
        const card = document.createElement('div'); card.className = 'card';
        card.style.borderColor = '#fde047';
        const isUpgrading = hState.buildQueue?.type === 'upgrade_hive';
        const dur = Math.max(5, Math.round(up.timeSec / c.buildSpeedMult));
        card.innerHTML = `<div><strong style="color:#fde047;">👑 Upgrade Prime Queen Hive → Lv ${nextLv}</strong><div class="sub">Unlocks Tier ${nextLv} Alien Structures · ⏱️ ${fmtSec(dur)} · 🪵${up.wood} 🪨${up.stone}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = isUpgrading ? `⏱️ ${fmtSec((hState.buildQueue.endMs - now) / 1000)}` : `Upgrade`;
        b.disabled = !!hState.buildQueue || hState.wood < up.wood || hState.stone < up.stone;
        b.addEventListener('click', startHiveUpgrade);
        card.appendChild(b); dBody.appendChild(card);
      }

      HIVE_STRUCTURES.forEach((s, i) => {
        const done = !!hState.built[s.id];
        const building = hState.buildQueue?.id === s.id && hState.buildQueue.type === 'build';
        const unlocked = canUnlockStructure(s);
        const dur = Math.max(3, Math.round(s.timeSec / c.buildSpeedMult));
        const reqName = s.req ? HIVE_STRUCTURES.find((x) => x.id === s.req)?.name : null;
        const card = document.createElement('div'); card.className = 'card';
        if (unlocked && !done) card.style.borderColor = '#a3e635';
        const statusTxt = done
          ? '<span style="color:#34d399;">BUILT ✓</span>'
          : building
          ? `<span style="color:#fde047;">BUILDING ${fmtSec((hState.buildQueue.endMs - now) / 1000)}</span>`
          : unlocked
          ? `<span style="color:#a3e635;">READY · ⏱️ ${fmtSec(dur)}</span>`
          : `<span style="color:#94a3b8;">🔒 Need Hive Lv ${s.reqHive}${reqName ? ` + ${reqName}` : ''}</span>`;
        card.innerHTML = `<div><strong>${i + 1}. ${s.name}</strong> ${statusTxt}<div class="sub">${s.desc}</div><div class="sub" style="color:#fde047;">Cost: 🪵 ${s.wood} Wood · 🪨 ${s.stone} Stone</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = done ? 'Built ✓' : building ? 'Building...' : unlocked ? 'Build' : 'Locked';
        b.disabled = done || building || !unlocked || !!hState.buildQueue || hState.wood < s.wood || hState.stone < s.stone;
        b.addEventListener('click', () => startBuild(s));
        card.appendChild(b); dBody.appendChild(card);
      });
    } else if (activeDrawer === 'units') {
      dTitle.textContent = `🐛 Insectoid Swarm (${c.popUsed}/${c.popCap} Pop)`;
      // GATHERER AUTO-ASSIGNMENT PANEL
      const gTotal = hState.units.gatherer || 0;
      const gIdle = Math.max(0, gTotal - (hState.assign.wood || 0) - (hState.assign.stone || 0));
      const aCard = document.createElement('div'); aCard.className = 'card';
      aCard.style.cssText = 'flex-direction:column;align-items:stretch;border-color:#a3e635;';
      aCard.innerHTML = `<div style="font-size:13px;font-weight:900;color:#a3e635;">🐜 Auto-Gatherer Assignment (Total: ${gTotal} · Idle: ${gIdle})</div><div class="sub">Assigned Gatherers physically walk to alien trees & rocks, harvest, and return resources to your Hive!</div>`;
      const mkAssignRow = (label, key, col) => {
        const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:6px;';
        r.innerHTML = `<span style="font-size:12px;font-weight:800;color:${col};">${label}: <strong>${hState.assign[key] || 0}</strong></span>`;
        const ctrls = document.createElement('div'); ctrls.style.cssText = 'display:flex;gap:6px;';
        const mBtn = mkBtn('－'), pBtn = mkBtn('＋', '#65a30d', '#03150e');
        mBtn.disabled = (hState.assign[key] || 0) <= 0;
        pBtn.disabled = gIdle <= 0;
        mBtn.addEventListener('click', () => { if (hState.assign[key] > 0) { hState.assign[key]--; saveHive(); syncBugAgents(); refreshDrawer(); } });
        pBtn.addEventListener('click', () => { if (gIdle > 0) { hState.assign[key] = (hState.assign[key] || 0) + 1; saveHive(); syncBugAgents(); refreshDrawer(); } });
        ctrls.append(mBtn, pBtn); r.appendChild(ctrls); return r;
      };
      aCard.append(mkAssignRow('🪵 Harvesting Trees (Wood)', 'wood', '#fde047'), mkAssignRow('🪨 Mining Outcrops (Stone)', 'stone', '#2dd4bf'));
      dBody.appendChild(aCard);

      // UNIT TRAINING CARDS
      for (const u of HIVE_UNITS) {
        const unlocked = !!hState.built[u.reqB];
        const reqStruct = HIVE_STRUCTURES.find((x) => x.id === u.reqB)?.name || u.reqB;
        const dur = Math.max(2, Math.round(u.timeSec / c.trainSpeedMult));
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<div><strong>${u.name}</strong> <span style="color:#38bdf8;">Owned: ${hState.units[u.id] || 0}</span><div class="sub">${u.desc}</div><div class="sub" style="color:${unlocked ? '#fde047' : '#fb7185'};">${unlocked ? `🪵${u.wood} · 🪨${u.stone} · Pop:${u.pop} · ⏱️${fmtSec(dur)}` : `🔒 Build ${reqStruct} first`}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = unlocked ? 'Hatch' : 'Locked';
        b.disabled = !unlocked || c.popUsed + u.pop > c.popCap || hState.wood < u.wood || hState.stone < u.stone;
        b.addEventListener('click', () => startTrainUnit(u));
        card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'research') {
      dTitle.textContent = `🧬 Swarm Bio-Research (Lab Tier ${c.researchTier}/2)`;
      if (c.researchTier === 0) {
        const tip = document.createElement('div'); tip.className = 'card';
        tip.innerHTML = '<div><strong>Build the 🧬 Bio-Spore Lab (Structure #8)</strong><div class="sub">Upgrade your Hive to Lv 2 and build the Bio-Spore Lab to unlock alien evolutions.</div></div>';
        dBody.appendChild(tip);
      }
      for (const r of HIVE_RESEARCH) {
        const done = hasHiveRes(r.id), running = hState.researchQueue?.id === r.id, unlocked = c.researchTier >= r.tier;
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<div><strong>${r.name}</strong> <span style="color:${done ? '#34d399' : '#38bdf8'};">${done ? 'EVOLVED ✓' : running ? `⏱️ ${fmtSec((hState.researchQueue.endMs - now) / 1000)}` : `Tier ${r.tier}`}</span><div class="sub">${r.desc}</div><div class="sub" style="color:#fde047;">🪵${r.wood} · 🪨${r.stone} · ⏱️${fmtSec(r.timeSec)}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = done ? 'Done ✓' : running ? 'Evolving...' : unlocked ? 'Evolve' : `Tier ${r.tier}`;
        b.disabled = done || running || !unlocked || !!hState.researchQueue || hState.wood < r.wood || hState.stone < r.stone;
        b.addEventListener('click', () => startResearch(r));
        card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'defense') {
      const raidPower = 20 + hState.raidsRepelled * 32;
      dTitle.textContent = `🛡️ Colony Defense & Xeno-Predator Raids`;
      const card = document.createElement('div'); card.className = 'card';
      card.style.borderColor = c.def >= raidPower ? '#34d399' : '#fb7185';
      card.innerHTML = `<div><strong>Wave #${hState.raidsRepelled + 1}: Wild Xeno-Predators</strong><div class="sub">Your Defense: <strong style="color:#a3e635;">${c.def}</strong> vs Raid Threat: <strong style="color:#fb7185;">${raidPower}</strong></div><div class="sub">Win for +${65 + (hState.raidsRepelled + 1) * 45}🪵 & +${55 + (hState.raidsRepelled + 1) * 40}🪨!</div></div>`;
      const b = document.createElement('button'); b.className = 'act-btn';
      b.style.cssText = 'background:linear-gradient(180deg,#fb7185,#e11d48);color:#fff;';
      b.textContent = '⚔️ Defend!';
      b.addEventListener('click', triggerRaidBattle);
      card.appendChild(b); dBody.appendChild(card);

      const hint = document.createElement('div'); hint.className = 'card';
      hint.innerHTML = '<div><strong>💡 Tip: Manual Tap Harvesting</strong><div class="sub">Tap any glowing alien <strong>Tree</strong> on the left side of Xylar Prime for +4 🪵 Wood, or any <strong>Crystal Rock</strong> on the right for +4 🪨 Stone!</div></div>';
      dBody.appendChild(hint);
    }
  }

  const toggleDrawer = (name) => {
    if (activeDrawer === name && drawer.style.display === 'flex') { drawer.style.display = 'none'; activeDrawer = null; return; }
    activeDrawer = name; drawer.style.display = 'flex'; refreshDrawer();
  };
  btnBuild.addEventListener('click', () => toggleDrawer('build'));
  btnUnits.addEventListener('click', () => toggleDrawer('units'));
  btnRes.addEventListener('click', () => toggleDrawer('research'));
  btnDef.addEventListener('click', () => toggleDrawer('defense'));

  // CAMERA ORBIT + TAP RAYCASTING (Tap trees/rocks to harvest, tap pads/buildings to open Build)
  let yaw = 0.4, pitch = 0.62, dist = 21.5, dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0, movedPx = 0, pinchDist = 0;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  zIn.addEventListener('click', () => { dist = Math.max(10, dist - 2.8); });
  zOut.addEventListener('click', () => { dist = Math.min(34, dist + 2.8); });

  const handleTap = (cx, cy) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([...clickTargets, ...structClickables], true);
    if (!hits.length) return;
    let obj = hits[0].object; while (obj && !obj.userData?.type) obj = obj.parent;
    if (obj?.userData?.type === 'tree') {
      const amt = Math.round(4 * getHiveCapsAndBonuses().woodBoost);
      addHiveResources(amt, 0); saveHive(); sfx.rockBreak();
      burst3D(obj.position.x, 1.2, obj.position.z, 0xa3e635, 10);
      showToast(`🪵 Harvested +${amt} Wood!`);
    } else if (obj?.userData?.type === 'rock') {
      const amt = Math.round(4 * getHiveCapsAndBonuses().stoneBoost);
      addHiveResources(0, amt); saveHive(); sfx.veinBreak();
      burst3D(obj.position.x, 0.8, obj.position.z, 0x2dd4bf, 10);
      showToast(`🪨 Mined +${amt} Stone!`);
    } else if (obj?.userData?.type === 'struct') {
      sfx.coin(); toggleDrawer('build');
    }
  };

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) { pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); dragging = false; }
    else if (e.touches[0]) { dragging = true; movedPx = 0; downX = lastX = e.touches[0].clientX; downY = lastY = e.touches[0].clientY; }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinchDist > 0) dist = Math.max(10, Math.min(34, dist - (d - pinchDist) * 0.045));
      pinchDist = d;
    } else if (dragging && e.touches[0]) {
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      movedPx += Math.hypot(x - lastX, y - lastY);
      yaw -= (x - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (y - lastY) * 0.007));
      lastX = x; lastY = y;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', () => { if (dragging && movedPx < 10) handleTap(downX, downY); dragging = false; pinchDist = 0; });
  canvas.addEventListener('mousedown', (e) => { dragging = true; movedPx = 0; downX = lastX = e.clientX; downY = lastY = e.clientY; });
  window.addEventListener('mousemove', (e) => { if (!dragging) return; movedPx += Math.hypot(e.clientX - lastX, e.clientY - lastY); yaw -= (e.clientX - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (e.clientY - lastY) * 0.007)); lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { if (dragging && movedPx < 8) handleTap(downX, downY); dragging = false; });

  syncStructures();
  syncBugAgents();
  updateTopHud();
  if (hState.hiveLevel === 0) showToast('👑 Build the Prime Queen Hive first! (Tap 🏗️ Build)');

  let lastFrame = performance.now(), lastSec = 0, scoutTimer = 0;

  function animate(now) {
    hiveRaf = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const t = now * 0.001;
    const c = getHiveCapsAndBonuses();

    // Passive resource trickle
    if (c.passiveWood > 0 || c.passiveStone > 0) addHiveResources(c.passiveWood * dt, c.passiveStone * dt);

    // Scout periodic cache finds
    if ((hState.units.scout || 0) > 0) {
      scoutTimer += dt;
      if (scoutTimer >= 12) {
        scoutTimer = 0;
        const bonus = (hState.units.scout || 0) * 6;
        addHiveResources(bonus, bonus);
      }
    }

    // Animate 3D Bug Agents!
    for (const a of bugAgents) {
      const sp = a.speed * c.speedBoost * dt;
      const wL = a.mesh.getObjectByName('wingL'), wR = a.mesh.getObjectByName('wingR');
      if (wL && wR) { wL.rotation.z = Math.sin(t * 28) * 0.55; wR.rotation.z = -Math.sin(t * 28) * 0.55; }

      if (a.role === 'wood' || a.role === 'stone') {
        const cargoW = a.mesh.getObjectByName('cargoWood'), cargoS = a.mesh.getObjectByName('cargoStone');
        if (a.state === 'to_res') {
          if (cargoW) cargoW.visible = false; if (cargoS) cargoS.visible = false;
          const dx = a.tx - a.mesh.position.x, dz = a.tz - a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < 0.9) { a.state = 'harvest'; a.harvestTimer = 1.6; }
          else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        } else if (a.state === 'harvest') {
          a.harvestTimer -= dt * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
          a.mesh.position.y = Math.abs(Math.sin(t * 14)) * 0.08;
          if (a.harvestTimer <= 0) {
            a.state = 'to_hive';
            burst3D(a.mesh.position.x, 0.4, a.mesh.position.z, a.role === 'wood' ? 0xa3e635 : 0x2dd4bf, 4);
          }
        } else if (a.state === 'to_hive') {
          if (cargoW) cargoW.visible = a.role === 'wood'; if (cargoS) cargoS.visible = a.role === 'stone';
          const dx = -a.mesh.position.x, dz = -a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < 1.35) {
            // Deposit resources into Hive!
            const scaleBonus = Math.max(1, (hState.assign[a.role] || 1) / Math.min(12, Math.max(1, hState.assign[a.role] || 1)));
            const haul = c.carryAmt * scaleBonus * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
            if (a.role === 'wood') addHiveResources(haul, 0); else addHiveResources(0, haul);
            a.state = 'to_res';
          } else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        }
      } else if (a.role === 'builder' && hState.buildQueue) {
        const tgt = HIVE_STRUCTURES.find((x) => x.id === hState.buildQueue.id);
        const bx = tgt ? tgt.pos[0] : 0, bz = tgt ? tgt.pos[1] : 0;
        const dx = bx - a.mesh.position.x, dz = bz - a.mesh.position.z, d = Math.hypot(dx, dz);
        if (d > 1.3) { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        else a.mesh.rotation.y += 0.08;
      } else {
        a.patrolAng += (a.speed * 0.22) * dt;
        const nx = Math.cos(a.patrolAng) * a.patrolRad, nz = Math.sin(a.patrolAng) * a.patrolRad;
        a.mesh.rotation.y = Math.atan2(nx - a.mesh.position.x, nz - a.mesh.position.z);
        a.mesh.position.x = nx; a.mesh.position.z = nz;
      }
    }

    // Animate Structures & Particles
    structuresGroup.traverse((obj) => {
      if (obj.name === 'spinY') obj.rotation.y = t * 1.6;
      else if (obj.name === 'spinYFast') obj.rotation.y = t * 3.8;
      else if (obj.name === 'spinZFast') obj.rotation.z = t * 5.2;
      else if (obj.name === 'pulse') obj.scale.setScalar(0.92 + Math.sin(t * 5.5) * 0.12);
      else if (obj.name === 'bob') { if (obj.userData.by === undefined) obj.userData.by = obj.position.y; obj.position.y = obj.userData.by + Math.sin(t * 3.2) * 0.15; obj.rotation.y = t * 1.5; }
    });
    skyRing.rotation.z = t * 0.08;
    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i]; p.m.position.x += p.vx; p.m.position.y += p.vy; p.m.position.z += p.vz; p.vy -= 0.007;
      if (--p.life <= 0) { scene.remove(p.m); fxParts.splice(i, 1); }
    }

    // Check timers every second
    if (now - lastSec > 900) {
      lastSec = now;
      const wallNow = Date.now();
      let changed = false;
      if (hState.buildQueue && wallNow >= hState.buildQueue.endMs) {
        const q = hState.buildQueue; hState.buildQueue = null;
        if (q.type === 'upgrade_hive') {
          hState.hiveLevel = q.targetLv; hState.built.hive = q.targetLv;
          showToast(`👑 Prime Queen Hive reached Lv ${q.targetLv}!`);
        } else {
          hState.built[q.id] = 1; if (q.id === 'hive') hState.hiveLevel = 1;
          const s = HIVE_STRUCTURES.find((x) => x.id === q.id);
          if (s) burst3D(s.pos[0], 0.8, s.pos[1], 0xa3e635, 24);
          showToast(`✅ Built ${s?.name || q.id}!`);
        }
        sfx.jackpot(); syncStructures(); changed = true;
      }
      if (hState.researchQueue && wallNow >= hState.researchQueue.endMs) {
        const r = HIVE_RESEARCH.find((x) => x.id === hState.researchQueue.id);
        if (!hState.research.includes(hState.researchQueue.id)) hState.research.push(hState.researchQueue.id);
        hState.researchQueue = null; sfx.jackpot();
        showToast(`🧬 Evolved ${r?.name || 'Tech'}!`); changed = true;
      }
      while (hState.trainQueue.length && wallNow >= hState.trainQueue[0].endMs) {
        const done = hState.trainQueue.shift();
        hState.units[done.unitId] = (hState.units[done.unitId] || 0) + 1;
        if (done.unitId === 'gatherer') {
          if ((hState.assign.wood || 0) <= (hState.assign.stone || 0)) hState.assign.wood = (hState.assign.wood || 0) + 1;
          else hState.assign.stone = (hState.assign.stone || 0) + 1;
        }
        const u = HIVE_UNITS.find((x) => x.id === done.unitId);
        sfx.jackpot(); syncBugAgents();
        showToast(`🐛 Hatched ${u?.name || done.unitId}!`); changed = true;
      }
      hState.lastTickMs = wallNow;
      if (changed) saveHive();
      updateTopHud();
      if (activeDrawer) refreshDrawer();
    }

    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(0, 0.8, 0);
    renderer.render(scene, camera);
  }
  hiveRaf = requestAnimationFrame(animate);
}
