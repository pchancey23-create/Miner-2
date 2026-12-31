import * as THREE from 'three';
import { sfx } from './sfx.js?v=1';

// SHARED 23-SLOT PROGRESSION TEMPLATE (Strict sequential order, Hive/Core Lv 1–5 gating, real-time non-instant timers)
const SLOTS = [
  { key: 'core', cat: 'Core', reqLv: 0, wood: 30, stone: 20, timeSec: 8, pos: [0, 0], pop: 6, woodCap: 200, stoneCap: 200, def: 15 },
  // Tier 1 (Core Lv 1)
  { key: 's1', cat: 'Storage', reqLv: 1, wood: 35, stone: 20, timeSec: 12, pos: [-4.2, 1.8], woodCap: 200, woodBoost: 0.12 },
  { key: 's2', cat: 'Storage', reqLv: 1, wood: 40, stone: 30, timeSec: 15, pos: [4.2, 1.8], stoneCap: 200, stoneBoost: 0.12 },
  { key: 'p1', cat: 'Population', reqLv: 1, wood: 50, stone: 35, timeSec: 18, pos: [-2.8, -3.5], pop: 8 },
  { key: 'u1', cat: 'Units', reqLv: 1, wood: 65, stone: 45, timeSec: 22, pos: [2.8, -3.5], unlocksUnit: 'gatherer' },
  { key: 'u2', cat: 'Units', reqLv: 1, wood: 85, stone: 65, timeSec: 26, pos: [-5.8, -1.6], unlocksUnit: 'builder' },
  { key: 'd1', cat: 'Defense', reqLv: 1, wood: 100, stone: 90, timeSec: 30, pos: [0, 5.2], def: 35 },
  // Tier 2 (Core Lv 2)
  { key: 'r1', cat: 'Research', reqLv: 2, wood: 140, stone: 120, timeSec: 38, pos: [5.8, -1.6], researchTier: 1 },
  { key: 'u3', cat: 'Units', reqLv: 2, wood: 170, stone: 135, timeSec: 44, pos: [-4.6, 5.0], unlocksUnit: 'scout' },
  { key: 'd2', cat: 'Defense', reqLv: 2, wood: 200, stone: 180, timeSec: 50, pos: [4.6, 5.0], def: 65 },
  { key: 's3', cat: 'Storage', reqLv: 2, wood: 230, stone: 210, timeSec: 55, pos: [-6.8, 2.6], woodCap: 500, stoneCap: 500 },
  { key: 'p2', cat: 'Population', reqLv: 2, wood: 260, stone: 240, timeSec: 60, pos: [6.8, 2.6], pop: 14 },
  // Tier 3 (Core Lv 3)
  { key: 'u4', cat: 'Units', reqLv: 3, wood: 340, stone: 310, timeSec: 75, pos: [-6.2, -5.2], unlocksUnit: 'warrior' },
  { key: 'u5', cat: 'Units', reqLv: 3, wood: 400, stone: 360, timeSec: 85, pos: [6.2, -5.2], unlocksUnit: 'ranged' },
  { key: 'e1', cat: 'Economy', reqLv: 3, wood: 460, stone: 420, timeSec: 95, pos: [-8.2, -0.4], woodBoost: 0.35, passiveWood: 1.5 },
  { key: 'e2', cat: 'Economy', reqLv: 3, wood: 520, stone: 480, timeSec: 105, pos: [8.2, -0.4], stoneBoost: 0.35, passiveStone: 1.5 },
  { key: 'ut', cat: 'Utility', reqLv: 3, wood: 600, stone: 550, timeSec: 115, pos: [0, -6.8], speedBoost: 0.25 },
  // Tier 4 (Core Lv 4)
  { key: 'r2', cat: 'Research', reqLv: 4, wood: 780, stone: 720, timeSec: 135, pos: [-3.4, -7.8], researchTier: 2 },
  { key: 'u6', cat: 'Units', reqLv: 4, wood: 920, stone: 860, timeSec: 150, pos: [3.4, -7.8], pop: 20, unlocksUnit: 'elite' },
  { key: 'd3', cat: 'Defense', reqLv: 4, wood: 1100, stone: 1050, timeSec: 165, pos: [-7.6, 6.2], def: 150 },
  { key: 's4', cat: 'Storage', reqLv: 4, wood: 1300, stone: 1250, timeSec: 180, pos: [7.6, 6.2], woodCap: 1800, stoneCap: 1800 },
  // Tier 5 (Core Lv 5)
  { key: 'u7', cat: 'Units', reqLv: 5, wood: 1800, stone: 1700, timeSec: 210, pos: [-8.8, -4.6], unlocksUnit: 'titan' },
  { key: 'wn', cat: 'Wonder', reqLv: 5, wood: 2600, stone: 2500, timeSec: 240, pos: [8.8, -4.6], pop: 30, def: 320, woodBoost: 0.8, stoneBoost: 0.8, speedBoost: 0.5 }
];

export const CORE_UPGRADE_COSTS = {
  2: { wood: 130, stone: 110, timeSec: 35 },
  3: { wood: 320, stone: 290, timeSec: 70 },
  4: { wood: 750, stone: 680, timeSec: 130 },
  5: { wood: 1650, stone: 1550, timeSec: 200 }
};

const UNIT_SLOTS = [
  { id: 'gatherer', reqSlot: 'u1', wood: 22, stone: 12, timeSec: 6, pop: 1, def: 2 },
  { id: 'builder', reqSlot: 'u2', wood: 38, stone: 32, timeSec: 11, pop: 1, def: 5 },
  { id: 'scout', reqSlot: 'u3', wood: 55, stone: 40, timeSec: 16, pop: 1, def: 10 },
  { id: 'warrior', reqSlot: 'u4', wood: 95, stone: 85, timeSec: 24, pop: 2, def: 22 },
  { id: 'ranged', reqSlot: 'u5', wood: 125, stone: 110, timeSec: 30, pop: 2, def: 30 },
  { id: 'elite', reqSlot: 'u6', wood: 210, stone: 190, timeSec: 48, pop: 3, def: 25 },
  { id: 'titan', reqSlot: 'u7', wood: 480, stone: 450, timeSec: 85, pop: 5, def: 75 }
];

const RES_SLOTS = [
  { id: 'r_harvest', tier: 1, wood: 120, stone: 90, timeSec: 25, desc: 'Gatherers harvest +35% faster & carry +4 resources.' },
  { id: 'r_build', tier: 1, wood: 150, stone: 140, timeSec: 30, desc: 'All construction times reduced by 22%.' },
  { id: 'r_speed', tier: 1, wood: 180, stone: 130, timeSec: 35, desc: 'Gatherers & Scouts move 40% faster.' },
  { id: 'r_defense', tier: 1, wood: 220, stone: 200, timeSec: 40, desc: '+45% Colony Defense from all structures & defenders.' },
  { id: 'r_storage', tier: 2, wood: 420, stone: 390, timeSec: 60, desc: '+60% Wood & Stone storage capacity.' },
  { id: 'r_train', tier: 2, wood: 520, stone: 480, timeSec: 75, desc: 'Unit training times reduced by 35%.' },
  { id: 'r_apex', tier: 2, wood: 850, stone: 800, timeSec: 110, desc: 'Double Gatherer haul & +50% passive Wood/Stone!' }
];

// 4 COLONIZABLE PLANETS IN OUTER SPACE:
// 1. Xylar Prime (Insectoid Bugs) | 2. Terra Nova (Earthen Colonizers) | 3. Aetherion-9 (High-Tech Aliens) | 4. Feralia Wilds (Beastmen)
export const PLANETS = {
  xylar: {
    id: 'xylar', saveKey: 'gem_miner_hive_v1',
    name: 'Xylar Prime', icon: '🪲', race: 'Insectoid Swarm', coreName: 'Prime Queen Hive',
    unitWord: 'Bugs', trainVerb: 'Hatch', raidEnemy: 'Wild Xeno-Predators',
    accent: '#a3e635', bgHex: 0x091a1f, groundHex: '#1b3b2b', dot1: 'rgba(132,204,22,0.25)', dot2: 'rgba(88,28,135,0.25)',
    skyHex: 0xa3e635, moonHex: 0xc084fc, treeTrunk: 0x713f12, treeTop: 0x65a30d, treeGlow: 0xfacc15, rockBase: 0x475569, rockGlow: 0x2dd4bf,
    structPrimary: 0x7c2d12, structAccent: 0xa3e635, structGlow: 0x84cc16, agentStyle: 'bug',
    spacePos: [10.5, 4.2, -10.5], spaceCol: '#14532d', spaceDots: ['#a3e635', '#d97706', '#581c87'], spaceRing: 0xa3e635,
    structNames: [
      '👑 Prime Queen Hive', '🪵 Resin Timber Pit', '🪨 Chitin Stone Silo', '🥚 Larval Brood Cell', '🐜 Forager Hatchery', '🪲 Mason Burrow', '🌿 Chitin Thorn Palisade',
      '🧬 Bio-Spore Lab', '🦗 Zephyr Scout Roost', '🧪 Acid Spitter Spire', '🍯 Amber Nectar Vault', '🫧 Chrysalis Dormitory',
      '⚔️ Mandible War Den', '🐝 Venom Wasp Roost', '🪚 Saw-Mandible Mill', '⛏️ Mandible Stone Crusher', '📡 Pheromone Relay',
      '🧪 Mutagen Research Spire', '🦋 Royal Brood Chamber', '⚡ Bio-Plasma Turret', '🏛️ Subterranean Megavault',
      '🐉 Leviathan Cocoon', '🌌 Overmind Bio-Citadel'
    ],
    units: [
      { name: '🐜 Worker Gatherer', color: 0x84cc16, desc: 'Auto-harvests Wood from trees or Stone from rocks.' },
      { name: '🪲 Carapace Builder', color: 0xf59e0b, desc: 'Each Builder speeds up construction by +20%.' },
      { name: '🦗 Mantis Scout', color: 0x38bdf8, desc: 'Patrols Xylar Prime & finds bonus Wood/Stone caches.' },
      { name: '⚔️ Goliath Warrior', color: 0xef4444, desc: 'Heavy armored beetle defender (+22 Defense).' },
      { name: '🐝 Acid Spitter Wasp', color: 0xa3e635, desc: 'Airborne venom defender (+30 Defense).' },
      { name: '🦋 Royal Weaver', color: 0xe879f9, desc: 'Boosts Gatherer carry +15% & hatching speed +15%.' },
      { name: '🐉 Leviathan Scarab', color: 0xfde047, desc: 'Apex bio-titan! +75 Defense & +4 Wood/Stone/sec.' }
    ],
    resNames: ['🦷 Serrated Mandibles', '🧱 Chitin Bio-Mortar', '✨ Pheromone Trails', '🧪 Hyper-Venom Glands', '📦 Compressed Honeycombs', '🧬 Rapid Metamorphosis', '🌌 Hive Mind Singularity']
  },
  terra: {
    id: 'terra', saveKey: 'gem_miner_planet_terra_v1',
    name: 'Terra Nova', icon: '🌍', race: 'Earthen Colonizers', coreName: 'Command Outpost',
    unitWord: 'Colonists', trainVerb: 'Recruit', raidEnemy: 'Rogue Frontier Raiders',
    accent: '#38bdf8', bgHex: 0x0c1e35, groundHex: '#2d5a34', dot1: 'rgba(74,222,128,0.22)', dot2: 'rgba(217,119,6,0.18)',
    skyHex: 0x38bdf8, moonHex: 0xe2e8f0, treeTrunk: 0x5c3317, treeTop: 0x16a34a, treeGlow: 0x86efac, rockBase: 0x64748b, rockGlow: 0x94a3b8,
    structPrimary: 0x334155, structAccent: 0x38bdf8, structGlow: 0xf59e0b, agentStyle: 'human',
    spacePos: [-11.0, 5.0, -9.5], spaceCol: '#0369a1', spaceDots: ['#22c55e', '#f8fafc', '#15803d'], spaceRing: 0x38bdf8,
    structNames: [
      '🏛️ Command Outpost', '🪵 Pioneer Lumber Yard', '🪨 Frontier Stone Quarry', '🏠 Habitation Pods', '👷 Gatherer Depot', '🔧 Engineer Bay', '🧱 Concrete Perimeter Wall',
      '🔬 Colony Tech Lab', '🔭 Recon Outpost', '🔫 Auto-Turret Bunker', '📦 Logistics Warehouse', '🏢 Residential Quarters',
      '🪖 Marine Barracks', '🎯 Sniper Drone Hangar', '🪚 Hydro-Sawmill', '⛏️ Pneumatic Rock Crusher', '📡 Satellite Comms Array',
      '⚗️ Robotics R&D Center', '🎖️ Exo-Command Center', '⚡ Railgun Defense Battery', '🏦 Deep Bedrock Silo',
      '🦾 Titan Mech Foundry', '🏙️ Orbital Arcology Spire'
    ],
    units: [
      { name: '👷 Colony Gatherer', color: 0x38bdf8, desc: 'Auto-harvests Timber & Stone and returns it to base.' },
      { name: '🔧 Field Engineer', color: 0xf59e0b, desc: 'Each Engineer speeds up construction by +20%.' },
      { name: '🔭 Frontier Scout', color: 0x34d399, desc: 'Scouts the frontier for bonus Wood & Stone crates.' },
      { name: '🪖 Colonial Trooper', color: 0xef4444, desc: 'Armored infantry defender (+22 Defense).' },
      { name: '🎯 Sniper Mech-Drone', color: 0x60a5fa, desc: 'Precision aerial security unit (+30 Defense).' },
      { name: '🎖️ Exo-Commander', color: 0xc084fc, desc: 'Boosts Gatherer carry +15% & training speed +15%.' },
      { name: '🦾 Siege Colossus', color: 0xfde047, desc: 'Heavy walker! +75 Defense & +4 Wood/Stone/sec.' }
    ],
    resNames: ['🪓 Carbon-Steel Tools', '🏗️ Prefab Alloy Frames', '🚙 All-Terrain Rovers', '🛡️ Reactive Armor Plating', '📦 Automated Warehousing', '⚡ Rapid Boot-Camp', '🌍 Planetary Automation']
  },
  aetherion: {
    id: 'aetherion', saveKey: 'gem_miner_planet_aetherion_v1',
    name: 'Aetherion-9', icon: '🛸', race: 'High-Tech Aliens', coreName: 'Quantum Nexus',
    unitWord: 'Units', trainVerb: 'Warp', raidEnemy: 'Void Singularity Drones',
    accent: '#e879f9', bgHex: 0x0b0524, groundHex: '#1e1b4b', dot1: 'rgba(0,229,255,0.22)', dot2: 'rgba(232,121,249,0.22)',
    skyHex: 0x00e5ff, moonHex: 0x38bdf8, treeTrunk: 0x312e81, treeTop: 0x06b6d4, treeGlow: 0xe879f9, rockBase: 0x1e293b, rockGlow: 0x00e5ff,
    structPrimary: 0x1e1b4b, structAccent: 0x00e5ff, structGlow: 0xe879f9, agentStyle: 'tech',
    spacePos: [10.8, 3.8, 10.2], spaceCol: '#312e81', spaceDots: ['#00e5ff', '#e879f9', '#6366f1'], spaceRing: 0xe879f9,
    structNames: [
      '🔮 Quantum Nexus', '⚡ Synth-Timber Silo', '💎 Crystal Matrix Vault', '🧊 Stasis Chamber', '🤖 Harvester Node', '⚙️ Fabricator Core', '🛡️ Plasma Shield Wall',
      '🧪 Hyper-Tech Lab', '🛸 Phase Scout Relay', '🔫 Ion Pulse Spire', '🔋 Flux Energy Vault', '🌐 Neural Stasis Dorm',
      '⚔️ Enforcer Citadel', '💥 Disrupter Hangar', '🪚 Nano-Timber Loom', '⛏️ Graviton Stone Mill', '📡 Warp Beacon Tower',
      '🌌 Singularity Lab', '🔮 High Archon Sanctum', '⚡ Tachyon Beam Cannon', '🏛️ Tesseract Megavault',
      '🛸 Dreadnought Drydock', '✨ Dyson Monolith Wonder'
    ],
    units: [
      { name: '🤖 Harvest Probe', color: 0x00e5ff, desc: 'Hover-drone that beams Wood & Stone back to Nexus.' },
      { name: '⚙️ Nano-Fabricator', color: 0xfde047, desc: 'Each Fabricator speeds up construction by +20%.' },
      { name: '🛸 Phase Observer', color: 0x38bdf8, desc: 'Warps across Aetherion-9 finding resource caches.' },
      { name: '⚔️ Cyber Enforcer', color: 0xf43f5e, desc: 'Energy-blade guardian (+22 Defense).' },
      { name: '💥 Ion Disrupter', color: 0xe879f9, desc: 'Hovering plasma artillery (+30 Defense).' },
      { name: '🔮 High Archon', color: 0xa855f7, desc: 'Boosts Probe carry +15% & warp speed +15%.' },
      { name: '🌌 Mothership Core', color: 0x00ff9d, desc: 'Orbital titan! +75 Defense & +4 Wood/Stone/sec.' }
    ],
    resNames: ['⚡ Phase Extraction Beams', '🧬 Self-Assembling Nanites', '💨 Sub-Light Thrusters', '🛡️ Hard-Light Shields', '🧊 Pocket Dimensions', '🌀 Instant Warp Matrix', '✨ Zero-Point Singularity']
  },
  feralia: {
    id: 'feralia', saveKey: 'gem_miner_planet_feralia_v1',
    name: 'Feralia Wilds', icon: '🐺', race: 'Beastmen Clans', coreName: 'Great Totem Longhouse',
    unitWord: 'Kin', trainVerb: 'Summon', raidEnemy: 'Apex Dire-Beasts',
    accent: '#fb923c', bgHex: 0x1c1008, groundHex: '#3f2e18', dot1: 'rgba(251,146,60,0.22)', dot2: 'rgba(22,163,74,0.22)',
    skyHex: 0xf59e0b, moonHex: 0xfca5a5, treeTrunk: 0x7c2d12, treeTop: 0xb45309, treeGlow: 0xfde047, rockBase: 0x57534e, rockGlow: 0xf97316,
    structPrimary: 0x78350f, structAccent: 0xf97316, structGlow: 0xfde047, agentStyle: 'beast',
    spacePos: [-10.8, 3.6, 10.2], spaceCol: '#7c2d12', spaceDots: ['#fb923c', '#15803d', '#fde047'], spaceRing: 0xf97316,
    structNames: [
      '⛺ Great Totem Longhouse', '🪵 Timber Lodge', '🪨 Stone Cairn Pit', '🐾 Clan Den Burrow', '🦝 Forager Den', '🐻 Timberwright Hut', '🪵 Spiked Palisade',
      '🔮 Shaman Spirit Circle', '🦅 Falcon Tracker Perch', '🏹 Spear Watchtower', '🍯 Great Granary Vault', '🏕️ Pack Longhouse',
      '⚔️ Claw War Arena', '🐆 Panther Hunter Roost', '🪚 Bone-Tooth Sawmill', '⛏️ Boulder Forge Kiln', '🥁 War Drum Tower',
      '🔥 Ancestral Spirit Sanctum', '🦁 Alpha Pride Hall', '⚡ Storm-Totem Spire', '⛰️ Mountain Vault',
      '🦏 Behemoth Breeding Den', '🌳 World-Tree Citadel'
    ],
    units: [
      { name: '🦝 Badger Gatherer', color: 0xfb923c, desc: 'Auto-harvests Redwood & Rune-Stone back to camp.' },
      { name: '🐻 Bear Builder', color: 0xd97706, desc: 'Each Bear Builder speeds up construction by +20%.' },
      { name: '🦅 Falcon Scout', color: 0x38bdf8, desc: 'Soars over Feralia finding bonus Wood & Stone.' },
      { name: '🐺 Wolf Warrior', color: 0xef4444, desc: 'Fierce frontline pack fighter (+22 Defense).' },
      { name: '🐆 Panther Hunter', color: 0xfacc15, desc: 'Agile ranged spear-hunter (+30 Defense).' },
      { name: '🦁 Lion Shaman', color: 0xe879f9, desc: 'Boosts Gatherer carry +15% & summon speed +15%.' },
      { name: '🦏 Mammoth Behemoth', color: 0xfde047, desc: 'Colossal beast! +75 Defense & +4 Wood/Stone/sec.' }
    ],
    resNames: ['🐾 Iron-Claw Harvesting', '🪵 Rune-Timber Framing', '💨 Wild Pack Sprint', '🛡️ Spirit-Hide Ward', '⛰️ Deep Clan Cellars', '🥁 Blood-Moon Drums', '🌳 Spirit of the Wilds']
  }
};

function getStructuresFor(p) {
  return SLOTS.map((sl, i) => ({
    ...sl,
    id: sl.key,
    name: p.structNames[i],
    req: i === 0 ? null : SLOTS[i - 1].key,
    desc: sl.key === 'core' ? `Heart of ${p.name}. Upgrade to Lv 2–5 to unlock higher tiers.`
      : sl.unlocksUnit ? `Unlocks ${p.units[UNIT_SLOTS.findIndex((u) => u.id === sl.unlocksUnit)]?.name || sl.unlocksUnit}.`
      : sl.researchTier ? `Unlocks Tier ${sl.researchTier} ${p.race} Research.`
      : sl.cat === 'Defense' ? `+${sl.def} Colony Defense against ${p.raidEnemy}.`
      : sl.cat === 'Population' ? `+${sl.pop} ${p.unitWord} Population capacity.`
      : sl.cat === 'Storage' ? `+${sl.woodCap || 0} Wood / +${sl.stoneCap || 0} Stone cap.`
      : sl.cat === 'Economy' ? `+35% harvest & +1.5/s passive resource.`
      : sl.cat === 'Utility' ? `+25% movement & training speed.`
      : `Apex Wonder! +30 Pop, +320 Def, +80% Harvest, +50% Speed!`
  }));
}

function getUnitsFor(p) {
  return UNIT_SLOTS.map((u, i) => ({ ...u, ...p.units[i] }));
}

function getResearchFor(p) {
  return RES_SLOTS.map((r, i) => ({ ...r, name: p.resNames[i] }));
}

function defaultState() {
  return {
    colonized: false, wood: 85, stone: 65, coreLevel: 0,
    built: {}, buildQueue: null, trainQueue: [], researchQueue: null, research: [],
    units: { gatherer: 0, builder: 0, scout: 0, warrior: 0, ranged: 0, elite: 0, titan: 0 },
    assign: { wood: 0, stone: 0 }, raidsRepelled: 0, lastTickMs: Date.now()
  };
}

function loadPState(planetId) {
  const p = PLANETS[planetId] || PLANETS.xylar;
  try {
    const raw = localStorage.getItem(p.saveKey);
    if (!raw) return defaultState();
    const d = defaultState(), parsed = JSON.parse(raw);
    // Backward-compat migration from v4 xylar save keys (hiveLevel -> coreLevel, hive -> core, spitter -> ranged, weaver -> elite)
    const built = { ...d.built, ...(parsed.built || {}) };
    if (built.hive && !built.core) built.core = built.hive;
    const units = { ...d.units, ...(parsed.units || {}) };
    if (parsed.units?.spitter && !parsed.units?.ranged) units.ranged = parsed.units.spitter;
    if (parsed.units?.weaver && !parsed.units?.elite) units.elite = parsed.units.weaver;
    return {
      ...d, ...parsed,
      coreLevel: parsed.coreLevel ?? parsed.hiveLevel ?? 0,
      built, units,
      assign: { ...d.assign, ...(parsed.assign || {}) },
      research: Array.isArray(parsed.research) ? parsed.research : [],
      trainQueue: Array.isArray(parsed.trainQueue) ? parsed.trainQueue : []
    };
  } catch { return defaultState(); }
}

function savePState(planetId, st) {
  const p = PLANETS[planetId] || PLANETS.xylar;
  try { localStorage.setItem(p.saveKey, JSON.stringify(st)); } catch {}
}

export function resetAllPlanets() {
  Object.values(PLANETS).forEach((p) => { try { localStorage.removeItem(p.saveKey); } catch {} });
}

function getCapsAndBonuses(planetId, st) {
  const p = PLANETS[planetId], structs = getStructuresFor(p), units = getUnitsFor(p);
  let woodCap = 180, stoneCap = 180, popCap = 4, def = 0;
  let woodBoost = 1, stoneBoost = 1, speedBoost = 1, passiveWood = 0, passiveStone = 0, researchTier = 0;
  for (const s of structs) {
    if (!st.built[s.id]) continue;
    const mult = s.id === 'core' ? Math.max(1, st.coreLevel) : 1;
    if (s.woodCap) woodCap += s.woodCap * (s.id === 'core' ? mult : 1);
    if (s.stoneCap) stoneCap += s.stoneCap * (s.id === 'core' ? mult : 1);
    if (s.pop) popCap += s.pop + (s.id === 'core' ? (mult - 1) * 4 : 0);
    if (s.def) def += s.def * (s.id === 'core' ? mult : 1);
    if (s.woodBoost) woodBoost += s.woodBoost;
    if (s.stoneBoost) stoneBoost += s.stoneBoost;
    if (s.speedBoost) speedBoost += s.speedBoost;
    if (s.passiveWood) passiveWood += s.passiveWood;
    if (s.passiveStone) passiveStone += s.passiveStone;
    if (s.researchTier) researchTier = Math.max(researchTier, s.researchTier);
  }
  const hasR = (id) => st.research.includes(id);
  if (hasR('r_storage')) { woodCap = Math.round(woodCap * 1.6); stoneCap = Math.round(stoneCap * 1.6); }
  if (hasR('r_harvest')) { woodBoost += 0.35; stoneBoost += 0.35; }
  if (hasR('r_speed')) speedBoost += 0.4;
  if (hasR('r_apex')) { woodBoost *= 1.5; stoneBoost *= 1.5; passiveWood *= 1.5; passiveStone *= 1.5; }

  let popUsed = 0;
  for (const u of units) {
    const cnt = st.units[u.id] || 0;
    popUsed += cnt * u.pop;
    def += cnt * u.def;
  }
  for (const q of st.trainQueue) {
    const u = units.find((x) => x.id === q.unitId);
    if (u) popUsed += u.pop;
  }
  if (hasR('r_defense')) def = Math.round(def * 1.45);
  passiveWood += (st.units.titan || 0) * 4;
  passiveStone += (st.units.titan || 0) * 4;

  const buildSpeedMult = (1 + (st.units.builder || 0) * 0.2) * (hasR('r_build') ? 1.28 : 1) * (st.built.wn ? 1.5 : 1);
  const trainSpeedMult = (1 + (st.units.elite || 0) * 0.15) * (st.built.ut ? 1.25 : 1) * (hasR('r_train') ? 1.54 : 1);
  const carryAmt = Math.round((8 + (hasR('r_harvest') ? 4 : 0) + (st.units.elite || 0) * 2) * (hasR('r_apex') ? 2 : 1));
  return { woodCap, stoneCap, popCap, popUsed, def, woodBoost, stoneBoost, speedBoost, passiveWood, passiveStone, researchTier, buildSpeedMult, trainSpeedMult, carryAmt };
}

function tickPlanetOffline(planetId, st) {
  const now = Date.now();
  const elapsedSec = Math.min(7200, Math.max(0, (now - (st.lastTickMs || now)) / 1000));
  st.lastTickMs = now;
  const c = getCapsAndBonuses(planetId, st);
  if (st.buildQueue && now >= st.buildQueue.endMs) {
    const q = st.buildQueue; st.buildQueue = null;
    if (q.type === 'upgrade_core') { st.coreLevel = q.targetLv; st.built.core = q.targetLv; }
    else { st.built[q.id] = 1; if (q.id === 'core') st.coreLevel = 1; }
  }
  if (st.researchQueue && now >= st.researchQueue.endMs) {
    if (!st.research.includes(st.researchQueue.id)) st.research.push(st.researchQueue.id);
    st.researchQueue = null;
  }
  while (st.trainQueue.length && now >= st.trainQueue[0].endMs) {
    const done = st.trainQueue.shift();
    st.units[done.unitId] = (st.units[done.unitId] || 0) + 1;
    if (done.unitId === 'gatherer') {
      if ((st.assign.wood || 0) <= (st.assign.stone || 0)) st.assign.wood = (st.assign.wood || 0) + 1;
      else st.assign.stone = (st.assign.stone || 0) + 1;
    }
  }
  if (elapsedSec > 3 && st.coreLevel > 0) {
    st.wood = Math.min(c.woodCap, st.wood + (c.passiveWood + (st.assign.wood || 0) * 1.15 * c.woodBoost) * elapsedSec);
    st.stone = Math.min(c.stoneCap, st.stone + (c.passiveStone + (st.assign.stone || 0) * 1.15 * c.stoneBoost) * elapsedSec);
  }
  savePState(planetId, st);
}

export function getPlanetSummary(planetId = 'xylar') {
  const st = loadPState(planetId);
  tickPlanetOffline(planetId, st);
  const builtCount = SLOTS.filter((s) => st.built[s.key] > 0).length;
  const totalUnits = Object.values(st.units).reduce((a, b) => a + b, 0);
  return { colonized: st.colonized, coreLevel: st.coreLevel, builtCount, totalStructures: SLOTS.length, totalUnits, wood: Math.floor(st.wood), stone: Math.floor(st.stone) };
}

function fmtSec(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), r = s % 60;
  return r > 0 ? `${m}m ${r}s` : `${m}m`;
}

let planetRenderer = null;
let planetRaf = null;

export function disposeHivePlanet() {
  if (planetRaf) { cancelAnimationFrame(planetRaf); planetRaf = null; }
  if (planetRenderer) { planetRenderer.dispose(); planetRenderer = null; }
}

// 3D PROCEDURAL PLANET STRUCTURES (Themed by Planet Style!)
function buildPlanetStructureMesh(slotKey, coreLv, p) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: p.structPrimary, roughness: 0.45, metalness: p.agentStyle === 'tech' ? 0.7 : 0.25 });
  const accMat = new THREE.MeshStandardMaterial({ color: p.structAccent, emissive: p.structAccent, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.35 });
  const glowMat = new THREE.MeshStandardMaterial({ color: p.structGlow, emissive: p.structGlow, emissiveIntensity: 1.25, roughness: 0.2 });
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  add(new THREE.CylinderGeometry(0.95, 1.15, 0.22, p.agentStyle === 'tech' ? 6 : 10), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }), 0, 0.08, 0);

  if (slotKey === 'core') {
    const sc = 0.9 + coreLv * 0.14;
    if (p.agentStyle === 'bug') add(new THREE.ConeGeometry(1.15 * sc, 1.7 * sc, 7), baseMat, 0, 0.9 * sc, 0);
    else if (p.agentStyle === 'human') { add(new THREE.BoxGeometry(1.4 * sc, 1.2 * sc, 1.4 * sc), baseMat, 0, 0.65 * sc, 0); add(new THREE.BoxGeometry(0.8 * sc, 0.6 * sc, 0.8 * sc), accMat, 0, 1.45 * sc, 0); }
    else if (p.agentStyle === 'tech') { add(new THREE.OctahedronGeometry(1.0 * sc, 0), baseMat, 0, 1.1 * sc, 0); add(new THREE.TorusGeometry(1.25 * sc, 0.07, 8, 28), accMat, 0, 1.1 * sc, 0, Math.PI / 2.2).name = 'spinY'; }
    else { add(new THREE.ConeGeometry(1.25 * sc, 1.6 * sc, 5), baseMat, 0, 0.85 * sc, 0); add(new THREE.CylinderGeometry(0.18, 0.24, 2.2 * sc, 7), accMat, 0, 1.1 * sc, 0); }
    add(new THREE.OctahedronGeometry(0.32 * sc, 0), glowMat, 0, 2.05 * sc, 0).name = 'bob';
    if (coreLv >= 3) add(new THREE.TorusGeometry(1.35 * sc, 0.06, 8, 26), glowMat, 0, 1.6 * sc, 0, Math.PI / 2.3).name = 'spinY';
    if (coreLv >= 5) add(new THREE.TorusGeometry(1.7, 0.08, 8, 32), accMat, 0, 2.3 * sc, 0, Math.PI / 2).name = 'spinYFast';
  } else if (slotKey === 's1' || slotKey === 's2' || slotKey === 's3' || slotKey === 's4') {
    const big = slotKey === 's3' || slotKey === 's4';
    add(new THREE.CylinderGeometry(big ? 0.78 : 0.6, big ? 0.88 : 0.7, big ? 1.1 : 0.75, 6), baseMat, 0, big ? 0.65 : 0.48, 0);
    add(new THREE.SphereGeometry(0.28, 10, 10), glowMat, 0, big ? 1.32 : 0.98, 0).name = 'pulse';
  } else if (slotKey === 'p1' || slotKey === 'p2') {
    const cnt = slotKey === 'p2' ? 5 : 3;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      add(new THREE.SphereGeometry(0.28, 10, 10), accMat, Math.cos(a) * 0.46, 0.48, Math.sin(a) * 0.46).name = 'pulse';
    }
  } else if (slotKey === 'd1' || slotKey === 'd2' || slotKey === 'd3') {
    add(new THREE.CylinderGeometry(0.26, 0.52, slotKey === 'd3' ? 1.8 : 1.35, 8), baseMat, 0, 0.85, 0);
    add(new THREE.SphereGeometry(0.32, 10, 10), glowMat, 0, slotKey === 'd3' ? 1.95 : 1.62, 0).name = 'pulse';
    add(new THREE.TorusGeometry(0.54, 0.05, 8, 20), accMat, 0, 1.65, 0, Math.PI / 3).name = 'spinYFast';
  } else if (slotKey === 'r1' || slotKey === 'r2') {
    add(new THREE.CylinderGeometry(0.28, 0.44, 1.25, 8), baseMat, 0, 0.75, 0);
    add(new THREE.SphereGeometry(0.68, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), accMat, 0, 1.2, 0);
    add(new THREE.TorusGeometry(0.84, 0.05, 8, 22), glowMat, 0, 1.2, 0, Math.PI / 2).name = 'spinY';
  } else if (slotKey === 'e1' || slotKey === 'e2') {
    add(new THREE.BoxGeometry(1.0, 0.72, 0.84), baseMat, 0, 0.5, 0);
    add(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), glowMat, 0, 1.05, 0, Math.PI / 2).name = 'spinZFast';
  } else if (slotKey === 'wn') {
    add(new THREE.ConeGeometry(1.1, 2.5, 6), baseMat, 0, 1.4, 0);
    add(new THREE.SphereGeometry(0.45, 14, 14), glowMat, 0, 2.9, 0).name = 'bob';
    add(new THREE.TorusGeometry(1.35, 0.07, 8, 30), accMat, 0, 1.95, 0, Math.PI / 2.2).name = 'spinYFast';
  } else {
    add(new THREE.BoxGeometry(0.95, 0.72, 0.85), baseMat, 0, 0.5, 0);
    add(new THREE.ConeGeometry(0.42, 0.7, 6), accMat, 0, 1.18, 0).name = 'spinY';
  }
  return g;
}

// 3D ANIMATED COLONIST AGENT (Distinct silhouettes for Bug / Human / High-Tech / Beastman!)
function buildAgentMesh(unitId, colorHex, style) {
  const g = new THREE.Group();
  const isFlyer = unitId === 'scout' || unitId === 'ranged' || unitId === 'elite' || style === 'tech';
  const sc = unitId === 'titan' ? 1.5 : unitId === 'warrior' ? 1.15 : 0.88;
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, roughness: 0.32, metalness: style === 'tech' ? 0.75 : 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  if (style === 'bug') {
    const abd = new THREE.Mesh(new THREE.SphereGeometry(0.22 * sc, 8, 8), bodyMat); abd.position.set(0, 0.24 * sc, -0.22 * sc); abd.scale.set(0.9, 0.85, 1.25); g.add(abd);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * sc, 8, 8), bodyMat); head.position.set(0, 0.26 * sc, 0.22 * sc); g.add(head);
    for (let i = -1; i <= 1; i++) [-1, 1].forEach((side) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * sc, 0.015 * sc, 0.25 * sc, 5), darkMat); leg.position.set(side * 0.18 * sc, 0.12 * sc, i * 0.12 * sc); leg.rotation.z = side * 0.7; g.add(leg); });
  } else if (style === 'human') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.26 * sc, 0.34 * sc, 0.18 * sc), bodyMat); torso.position.y = 0.36 * sc; g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13 * sc, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfde68a })); head.position.y = 0.62 * sc; g.add(head);
    [-0.08, 0.08].forEach((lx) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08 * sc, 0.22 * sc, 0.1 * sc), darkMat); leg.position.set(lx * sc, 0.12 * sc, 0); g.add(leg); });
  } else if (style === 'tech') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 * sc, 0), bodyMat); core.position.y = 0.42 * sc; g.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 * sc, 0.03 * sc, 6, 16), eyeMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.42 * sc; g.add(ring);
  } else {
    // Beastman (ears + broad shoulders + snout)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32 * sc, 0.36 * sc, 0.22 * sc), bodyMat); torso.position.y = 0.36 * sc; g.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22 * sc, 0.2 * sc, 0.24 * sc), bodyMat); head.position.set(0, 0.62 * sc, 0.04 * sc); g.add(head);
    [-0.08, 0.08].forEach((ex) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05 * sc, 0.14 * sc, 4), darkMat); ear.position.set(ex * sc, 0.78 * sc, 0); g.add(ear); });
  }

  if (isFlyer && style !== 'tech') {
    const wMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.34 * sc, 0.15 * sc), wMat); wL.position.set(-0.22 * sc, 0.45 * sc, 0); wL.rotation.x = Math.PI / 2; wL.name = 'wingL';
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.34 * sc, 0.15 * sc), wMat); wR.position.set(0.22 * sc, 0.45 * sc, 0); wR.rotation.x = Math.PI / 2; wR.name = 'wingR';
    g.add(wL, wR);
  }
  const cargoWood = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
  cargoWood.rotation.z = Math.PI / 2; cargoWood.position.set(0, 0.65 * sc, 0.12 * sc); cargoWood.visible = false; cargoWood.name = 'cargoWood';
  const cargoStone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.5 }));
  cargoStone.position.set(0, 0.65 * sc, 0.12 * sc); cargoStone.visible = false; cargoStone.name = 'cargoStone';
  g.add(cargoWood, cargoStone);
  return g;
}

export function openHivePlanet(container, onExitToSpace, planetId = 'xylar') {
  disposeHivePlanet();
  const p = PLANETS[planetId] || PLANETS.xylar;
  const structs = getStructuresFor(p);
  const units = getUnitsFor(p);
  const researches = getResearchFor(p);

  const st = loadPState(p.id);
  tickPlanetOffline(p.id, st);
  if (!st.colonized) { st.colonized = true; savePState(p.id, st); }
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;border-radius:12px;background:#071318;';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
  wrap.appendChild(canvas);

  const topBar = document.createElement('div');
  topBar.style.cssText = 'position:absolute;top:8px;left:8px;right:8px;z-index:6;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;pointer-events:none;';
  const resBadge = document.createElement('div');
  resBadge.style.cssText = `pointer-events:auto;background:rgba(7,15,24,0.9);border:1px solid ${p.accent};border-radius:10px;padding:6px 9px;font-size:11px;font-weight:900;color:#f8fafc;line-height:1.35;`;
  const rightBtns = document.createElement('div');
  rightBtns.style.cssText = 'display:flex;gap:5px;pointer-events:auto;';
  const mkBtn = (txt, bg = 'rgba(15,23,42,0.9)', col = '#f8fafc') => {
    const b = document.createElement('button');
    b.style.cssText = `background:${bg};color:${col};border:1px solid #475569;border-radius:9px;padding:6px 9px;font-size:12px;font-weight:900;cursor:pointer;`;
    b.textContent = txt; return b;
  };
  const zIn = mkBtn('＋'), zOut = mkBtn('－');
  const exitBtn = mkBtn('🚀 Space', 'linear-gradient(180deg,#38bdf8,#0284c7)', '#031520');
  exitBtn.addEventListener('click', () => { savePState(p.id, st); disposeHivePlanet(); onExitToSpace(); });
  rightBtns.append(zIn, zOut, exitBtn);
  topBar.append(resBadge, rightBtns);
  wrap.appendChild(topBar);

  const queueBar = document.createElement('div');
  queueBar.style.cssText = 'position:absolute;top:56px;left:8px;right:8px;z-index:5;pointer-events:none;display:none;background:rgba(15,23,42,0.88);border:1px solid #f59e0b;border-radius:9px;padding:5px 9px;font-size:11px;font-weight:800;color:#fde047;';
  wrap.appendChild(queueBar);

  const toast = document.createElement('div');
  toast.style.cssText = `position:absolute;top:92px;left:50%;transform:translateX(-50%);z-index:12;background:rgba(15,23,42,0.95);border:1.5px solid ${p.accent};color:#fff;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:900;opacity:0;pointer-events:none;transition:opacity 0.25s;white-space:nowrap;`;
  wrap.appendChild(toast);
  let toastT = null;
  const showToast = (msg) => { toast.textContent = msg; toast.style.opacity = '1'; clearTimeout(toastT); toastT = setTimeout(() => { toast.style.opacity = '0'; }, 2400); };

  const botBar = document.createElement('div');
  botBar.style.cssText = 'position:absolute;bottom:8px;left:8px;right:8px;z-index:6;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;';
  const mkNav = (txt, grad, col = '#03150e') => { const b = document.createElement('button'); b.className = 'act-btn'; b.style.cssText = `padding:9px 4px;font-size:11px;background:${grad};color:${col};`; b.textContent = txt; return b; };
  const btnBuild = mkNav('🏗️ Build', `linear-gradient(180deg,${p.accent},#0f766e)`);
  const btnUnits = mkNav(`${p.icon} ${p.unitWord}`, 'linear-gradient(180deg,#fde047,#f59e0b)');
  const btnRes = mkNav('🧬 Tech', 'linear-gradient(180deg,#38bdf8,#0284c7)', '#031520');
  const btnDef = mkNav('🛡️ Raid', 'linear-gradient(180deg,#fb7185,#e11d48)', '#fff');
  botBar.append(btnBuild, btnUnits, btnRes, btnDef);
  wrap.appendChild(botBar);

  const drawer = document.createElement('div');
  drawer.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:74%;z-index:9;display:none;flex-direction:column;background:rgba(7,15,22,0.97);border-top:2px solid ${p.accent};border-radius:16px 16px 0 0;padding:10px;`;
  const dHead = document.createElement('div'); dHead.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;';
  const dTitle = document.createElement('strong'); dTitle.style.cssText = `font-size:14px;color:${p.accent};`;
  const dClose = mkBtn('✕'); dClose.addEventListener('click', () => { drawer.style.display = 'none'; activeDrawer = null; });
  dHead.append(dTitle, dClose);
  const dBody = document.createElement('div'); dBody.style.cssText = 'display:flex;flex-direction:column;gap:7px;overflow-y:auto;flex:1;padding-bottom:10px;';
  drawer.append(dHead, dBody); wrap.appendChild(drawer); container.appendChild(wrap);

  let activeDrawer = null;

  // === THREE.JS PLANET SCENE ===
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(p.bgHex);
  scene.fog = new THREE.FogExp2(p.bgHex, 0.015);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 160);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  planetRenderer = renderer;

  const resize = () => { const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || 460; camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); renderer.setSize(w, h, false); };
  resize();

  scene.add(new THREE.HemisphereLight(p.skyHex, 0x1e293b, 1.15));
  const sun = new THREE.DirectionalLight(0xfef9c3, 1.9); sun.position.set(16, 26, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -18; sun.shadow.camera.right = 18; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const gCanvas = document.createElement('canvas'); gCanvas.width = 256; gCanvas.height = 256;
  const gCtx = gCanvas.getContext('2d');
  gCtx.fillStyle = p.groundHex; gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    gCtx.fillStyle = Math.random() < 0.5 ? p.dot1 : p.dot2;
    gCtx.beginPath(); gCtx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 0, Math.PI * 2); gCtx.fill();
  }
  const gTex = new THREE.CanvasTexture(gCanvas); gTex.wrapS = gTex.wrapT = THREE.RepeatWrapping; gTex.repeat.set(6, 6);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 0.8, 36), new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.88 }));
  ground.position.y = -0.4; ground.receiveShadow = true; scene.add(ground);

  const skyRing = new THREE.Mesh(new THREE.TorusGeometry(26, 0.25, 8, 64), new THREE.MeshBasicMaterial({ color: p.skyHex, transparent: true, opacity: 0.35 }));
  skyRing.rotation.set(Math.PI / 2.6, 0.3, 0); skyRing.position.y = 6; scene.add(skyRing);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 16), new THREE.MeshStandardMaterial({ color: p.moonHex, emissive: p.moonHex, emissiveIntensity: 0.45 }));
  moon.position.set(-22, 18, -24); scene.add(moon);

  const treePositions = [[-11.2, -3.5], [-10.5, 4.8], [-12.0, 0.8], [-8.8, 9.6], [-4.5, 11.4], [-11.4, -7.8], [-6.8, -10.8]];
  const rockPositions = [[11.2, -3.2], [10.8, 4.5], [12.1, 0.6], [8.6, 9.5], [4.2, 11.2], [11.0, -7.8], [6.6, -10.6]];

  const resourceGroup = new THREE.Group(); scene.add(resourceGroup);
  const clickTargets = [];

  treePositions.forEach(([tx, tz], idx) => {
    const tr = new THREE.Group(); tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.5, 7), new THREE.MeshStandardMaterial({ color: p.treeTrunk, roughness: 0.85 })); trunk.position.y = 0.75; trunk.castShadow = true;
    const cap1 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.15, 7), new THREE.MeshStandardMaterial({ color: p.treeTop, emissive: p.treeTop, emissiveIntensity: 0.25 })); cap1.position.y = 1.7; cap1.castShadow = true;
    const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshStandardMaterial({ color: p.treeGlow, emissive: p.treeGlow, emissiveIntensity: 0.55 })); cap2.position.y = 2.25;
    tr.add(trunk, cap1, cap2); tr.userData = { type: 'tree', idx };
    resourceGroup.add(tr); clickTargets.push(tr);
  });

  rockPositions.forEach(([rx, rz], idx) => {
    const rk = new THREE.Group(); rk.position.set(rx, 0, rz);
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82, 0), new THREE.MeshStandardMaterial({ color: p.rockBase, roughness: 0.8 })); base.position.y = 0.45; base.scale.set(1.15, 0.82, 1.0); base.castShadow = true;
    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshStandardMaterial({ color: p.rockGlow, emissive: p.rockGlow, emissiveIntensity: 0.75 })); crys.position.set(0.22, 0.95, 0.1);
    rk.add(base, crys); rk.userData = { type: 'rock', idx };
    resourceGroup.add(rk); clickTargets.push(rk);
  });

  const structuresGroup = new THREE.Group(); scene.add(structuresGroup);
  const agentsGroup = new THREE.Group(); scene.add(agentsGroup);
  const fxParts = [], pGeo = new THREE.OctahedronGeometry(0.13, 0);
  const burst3D = (x, y, z, hex = p.skyHex, count = 14) => {
    const mat = new THREE.MeshBasicMaterial({ color: hex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(pGeo, mat); m.position.set(x, y + 0.5, z); scene.add(m);
      fxParts.push({ m, vx: (Math.random() - 0.5) * 0.14, vy: 0.1 + Math.random() * 0.12, vz: (Math.random() - 0.5) * 0.14, life: 36 });
    }
  };

  let structClickables = [];

  function canUnlock(s) {
    if (st.built[s.id]) return false;
    if (st.coreLevel < s.reqLv) return false;
    if (s.req && !st.built[s.req]) return false;
    return true;
  }

  function addRes(w, s) {
    const c = getCapsAndBonuses(p.id, st);
    st.wood = Math.min(c.woodCap, st.wood + w);
    st.stone = Math.min(c.stoneCap, st.stone + s);
  }

  function syncStructures() {
    while (structuresGroup.children.length) structuresGroup.remove(structuresGroup.children[0]);
    structClickables = [];
    for (const s of structs) {
      const [bx, bz] = s.pos, isBuilt = !!st.built[s.id], isBuilding = st.buildQueue && st.buildQueue.id === s.id;
      if (isBuilt) {
        const mesh = buildPlanetStructureMesh(s.id, st.coreLevel, p);
        mesh.position.set(bx, 0, bz); mesh.userData = { type: 'struct', id: s.id };
        structuresGroup.add(mesh); structClickables.push(mesh);
      } else if (isBuilding) {
        const coc = new THREE.Group(); coc.position.set(bx, 0, bz);
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.1, transparent: true, opacity: 0.82 }));
        egg.position.y = 0.65; egg.scale.set(0.95, 1.25, 0.95); egg.name = 'pulse';
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; ring.name = 'spinYFast';
        coc.add(egg, ring); coc.userData = { type: 'struct', id: s.id };
        structuresGroup.add(coc); structClickables.push(coc);
      } else if (canUnlock(s)) {
        const pad = new THREE.Group(); pad.position.set(bx, 0, bz);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: p.skyHex, side: THREE.DoubleSide })); ring.position.y = 0.06;
        const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: p.skyHex, emissive: p.skyHex, emissiveIntensity: 1.2 })); marker.position.y = 0.52; marker.name = 'bob';
        pad.add(ring, marker); pad.userData = { type: 'struct', id: s.id };
        structuresGroup.add(pad); structClickables.push(pad);
      }
    }
  }

  const agents = [];
  function syncAgents() {
    while (agentsGroup.children.length) agentsGroup.remove(agentsGroup.children[0]);
    agents.length = 0;
    const woodA = Math.min(12, st.assign.wood || 0), stoneA = Math.min(12, st.assign.stone || 0);
    const idleG = Math.min(6, Math.max(0, (st.units.gatherer || 0) - (st.assign.wood || 0) - (st.assign.stone || 0)));
    const spawn = (unitId, role, idx) => {
      const uDef = units.find((x) => x.id === unitId);
      const mesh = buildAgentMesh(unitId, uDef ? uDef.color : p.skyHex, p.agentStyle);
      const ang = Math.random() * Math.PI * 2;
      mesh.position.set(Math.cos(ang) * 2.2, (unitId === 'scout' || unitId === 'ranged' || unitId === 'elite' || p.agentStyle === 'tech') ? 0.85 : 0.02, Math.sin(ang) * 2.2);
      agentsGroup.add(mesh);
      const tPos = (role === 'wood' ? treePositions : rockPositions)[idx % 7];
      agents.push({ mesh, unitId, role, state: 'to_res', tx: tPos[0], tz: tPos[1], harvestTimer: 0, patrolAng: ang, patrolRad: unitId === 'scout' ? 10.5 : unitId === 'titan' ? 6.5 : 4.5 + Math.random() * 4, speed: unitId === 'scout' ? 3.8 : unitId === 'ranged' ? 3.1 : unitId === 'titan' ? 1.4 : 2.35 });
    };
    for (let i = 0; i < woodA; i++) spawn('gatherer', 'wood', i);
    for (let i = 0; i < stoneA; i++) spawn('gatherer', 'stone', i);
    for (let i = 0; i < idleG; i++) spawn('gatherer', 'idle', i);
    for (const uid of ['builder', 'scout', 'warrior', 'ranged', 'elite', 'titan']) {
      for (let i = 0; i < Math.min(8, st.units[uid] || 0); i++) spawn(uid, uid, i);
    }
  }

  function startBuild(s) {
    if (st.buildQueue) { showToast('⏳ Only 1 structure can build at a time!'); return; }
    if (!canUnlock(s)) return;
    if (st.wood < s.wood || st.stone < s.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    const c = getCapsAndBonuses(p.id, st);
    st.wood -= s.wood; st.stone -= s.stone;
    const durMs = Math.max(3000, Math.round((s.timeSec / c.buildSpeedMult) * 1000));
    st.buildQueue = { type: 'build', id: s.id, targetLv: 1, startMs: Date.now(), endMs: Date.now() + durMs };
    savePState(p.id, st); sfx.coin(); syncStructures(); refreshDrawer();
    showToast(`🏗️ Building ${s.name} (${fmtSec(durMs / 1000)})!`);
  }

  function startCoreUpgrade() {
    if (st.buildQueue) { showToast('⏳ Finish current construction first!'); return; }
    const nextLv = st.coreLevel + 1, up = CORE_UPGRADE_COSTS[nextLv];
    if (!up || st.wood < up.wood || st.stone < up.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    const c = getCapsAndBonuses(p.id, st);
    st.wood -= up.wood; st.stone -= up.stone;
    const durMs = Math.max(5000, Math.round((up.timeSec / c.buildSpeedMult) * 1000));
    st.buildQueue = { type: 'upgrade_core', id: 'core', targetLv: nextLv, startMs: Date.now(), endMs: Date.now() + durMs };
    savePState(p.id, st); sfx.jackpot(); syncStructures(); refreshDrawer();
    showToast(`👑 Upgrading ${p.coreName} → Lv ${nextLv} (${fmtSec(durMs / 1000)})!`);
  }

  function startTrain(u) {
    if (!st.built[u.reqSlot]) return;
    const c = getCapsAndBonuses(p.id, st);
    if (c.popUsed + u.pop > c.popCap) { showToast('❌ Population full! Build housing or upgrade Core.'); return; }
    if (st.wood < u.wood || st.stone < u.stone) { showToast('❌ Need more Wood or Stone!'); return; }
    st.wood -= u.wood; st.stone -= u.stone;
    const durMs = Math.max(2500, Math.round((u.timeSec / c.trainSpeedMult) * 1000));
    const startAt = st.trainQueue.length ? st.trainQueue[st.trainQueue.length - 1].endMs : Date.now();
    st.trainQueue.push({ unitId: u.id, startMs: startAt, endMs: startAt + durMs });
    savePState(p.id, st); sfx.coin(); refreshDrawer();
    showToast(`${p.icon} Training ${u.name} (${fmtSec(durMs / 1000)})!`);
  }

  function startResearch(r) {
    if (st.researchQueue || st.research.includes(r.id)) return;
    const c = getCapsAndBonuses(p.id, st);
    if (c.researchTier < r.tier || st.wood < r.wood || st.stone < r.stone) return;
    st.wood -= r.wood; st.stone -= r.stone;
    st.researchQueue = { id: r.id, startMs: Date.now(), endMs: Date.now() + r.timeSec * 1000 };
    savePState(p.id, st); sfx.coin(); refreshDrawer();
    showToast(`🧬 Researching ${r.name} (${fmtSec(r.timeSec)})!`);
  }

  function triggerRaid() {
    const c = getCapsAndBonuses(p.id, st), raidPower = 20 + st.raidsRepelled * 32;
    if (c.def >= raidPower) {
      st.raidsRepelled++;
      const wGain = 65 + st.raidsRepelled * 45, sGain = 55 + st.raidsRepelled * 40;
      addRes(wGain, sGain); savePState(p.id, st); sfx.jackpot(); burst3D(0, 1.5, 0, 0x00ff9d, 26);
      showToast(`🛡️ Raid Repelled! +${wGain}🪵 +${sGain}🪨!`);
    } else {
      const lostW = Math.min(Math.floor(st.wood * 0.15), 40);
      st.wood -= lostW; savePState(p.id, st); sfx.rockBreak();
      showToast(`⚠️ Overwhelmed! Need ${raidPower} Def (Have ${c.def}). -${lostW}🪵`);
    }
    refreshDrawer();
  }

  function updateHud() {
    const c = getCapsAndBonuses(p.id, st), builtN = SLOTS.filter((s) => st.built[s.key] > 0).length;
    resBadge.innerHTML = `${p.icon} ${p.name} · Core Lv ${st.coreLevel}/5 (${builtN}/23)<br>🪵 ${Math.floor(st.wood)}/${c.woodCap} · 🪨 ${Math.floor(st.stone)}/${c.stoneCap} · 👥 ${c.popUsed}/${c.popCap} · 🛡️ ${c.def}`;
    const parts = [], now = Date.now();
    if (st.buildQueue) {
      const nm = st.buildQueue.type === 'upgrade_core' ? `${p.coreName} Lv ${st.buildQueue.targetLv}` : (structs.find((x) => x.id === st.buildQueue.id)?.name || 'Building');
      parts.push(`🏗️ ${nm}: ${fmtSec((st.buildQueue.endMs - now) / 1000)}`);
    }
    if (st.trainQueue.length) {
      const q = st.trainQueue[0], u = units.find((x) => x.id === q.unitId);
      parts.push(`${p.icon} ${u?.name || 'Unit'} (${st.trainQueue.length}): ${fmtSec((q.endMs - now) / 1000)}`);
    }
    if (st.researchQueue) {
      const r = researches.find((x) => x.id === st.researchQueue.id);
      parts.push(`🧬 ${r?.name}: ${fmtSec((st.researchQueue.endMs - now) / 1000)}`);
    }
    queueBar.style.display = parts.length ? 'block' : 'none';
    if (parts.length) queueBar.textContent = parts.join('  ·  ');
  }

  function refreshDrawer() {
    if (!activeDrawer) return;
    dBody.innerHTML = '';
    const c = getCapsAndBonuses(p.id, st), now = Date.now();

    if (activeDrawer === 'build') {
      const builtN = SLOTS.filter((s) => st.built[s.key] > 0).length;
      dTitle.textContent = `🏗️ ${p.name} Structures (${builtN}/23 · Strict Order)`;
      if (st.coreLevel >= 1 && st.coreLevel < 5) {
        const nextLv = st.coreLevel + 1, up = CORE_UPGRADE_COSTS[nextLv], dur = Math.max(5, Math.round(up.timeSec / c.buildSpeedMult));
        const card = document.createElement('div'); card.className = 'card'; card.style.borderColor = '#fde047';
        card.innerHTML = `<div><strong style="color:#fde047;">👑 Upgrade ${p.coreName} → Lv ${nextLv}</strong><div class="sub">Unlocks Tier ${nextLv} Structures · ⏱️ ${fmtSec(dur)} · 🪵${up.wood} 🪨${up.stone}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = st.buildQueue?.type === 'upgrade_core' ? `⏱️ ${fmtSec((st.buildQueue.endMs - now) / 1000)}` : 'Upgrade';
        b.disabled = !!st.buildQueue || st.wood < up.wood || st.stone < up.stone;
        b.addEventListener('click', startCoreUpgrade); card.appendChild(b); dBody.appendChild(card);
      }
      structs.forEach((s, i) => {
        const done = !!st.built[s.id], building = st.buildQueue?.id === s.id && st.buildQueue.type === 'build', unlocked = canUnlock(s);
        const dur = Math.max(3, Math.round(s.timeSec / c.buildSpeedMult)), reqName = s.req ? structs.find((x) => x.id === s.req)?.name : null;
        const card = document.createElement('div'); card.className = 'card';
        if (unlocked && !done) card.style.borderColor = p.accent;
        const statusTxt = done ? '<span style="color:#34d399;">BUILT ✓</span>' : building ? `<span style="color:#fde047;">BUILDING ${fmtSec((st.buildQueue.endMs - now) / 1000)}</span>` : unlocked ? `<span style="color:${p.accent};">READY · ⏱️ ${fmtSec(dur)}</span>` : `<span style="color:#94a3b8;">🔒 Need Core Lv ${s.reqLv}${reqName ? ` + ${reqName}` : ''}</span>`;
        card.innerHTML = `<div><strong>${i + 1}. ${s.name}</strong> ${statusTxt}<div class="sub">${s.desc}</div><div class="sub" style="color:#fde047;">🪵 ${s.wood} Wood · 🪨 ${s.stone} Stone</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        b.textContent = done ? 'Built ✓' : building ? 'Building...' : unlocked ? 'Build' : 'Locked';
        b.disabled = done || building || !unlocked || !!st.buildQueue || st.wood < s.wood || st.stone < s.stone;
        b.addEventListener('click', () => startBuild(s)); card.appendChild(b); dBody.appendChild(card);
      });
    } else if (activeDrawer === 'units') {
      dTitle.textContent = `${p.icon} ${p.race} (${c.popUsed}/${c.popCap} Pop)`;
      const gTotal = st.units.gatherer || 0, gIdle = Math.max(0, gTotal - (st.assign.wood || 0) - (st.assign.stone || 0));
      const aCard = document.createElement('div'); aCard.className = 'card'; aCard.style.cssText = `flex-direction:column;align-items:stretch;border-color:${p.accent};`;
      aCard.innerHTML = `<div style="font-size:13px;font-weight:900;color:${p.accent};">Auto-Gatherer Assignment (Total: ${gTotal} · Idle: ${gIdle})</div><div class="sub">Assigned Gatherers walk to trees & rocks, harvest, and return resources to base!</div>`;
      const mkRow = (label, key, col) => {
        const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:6px;';
        r.innerHTML = `<span style="font-size:12px;font-weight:800;color:${col};">${label}: <strong>${st.assign[key] || 0}</strong></span>`;
        const ctrls = document.createElement('div'); ctrls.style.cssText = 'display:flex;gap:6px;';
        const mB = mkBtn('－'), pB = mkBtn('＋', p.accent, '#03150e');
        mB.disabled = (st.assign[key] || 0) <= 0; pB.disabled = gIdle <= 0;
        mB.addEventListener('click', () => { if (st.assign[key] > 0) { st.assign[key]--; savePState(p.id, st); syncAgents(); refreshDrawer(); } });
        pB.addEventListener('click', () => { if (gIdle > 0) { st.assign[key] = (st.assign[key] || 0) + 1; savePState(p.id, st); syncAgents(); refreshDrawer(); } });
        ctrls.append(mB, pB); r.appendChild(ctrls); return r;
      };
      aCard.append(mkRow('🪵 Trees (Wood)', 'wood', '#fde047'), mkRow('🪨 Outcrops (Stone)', 'stone', '#2dd4bf'));
      dBody.appendChild(aCard);

      for (const u of units) {
        const unlocked = !!st.built[u.reqSlot], reqS = structs.find((x) => x.id === u.reqSlot)?.name || u.reqSlot, dur = Math.max(2, Math.round(u.timeSec / c.trainSpeedMult));
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<div><strong>${u.name}</strong> <span style="color:#38bdf8;">Owned: ${st.units[u.id] || 0}</span><div class="sub">${u.desc}</div><div class="sub" style="color:${unlocked ? '#fde047' : '#fb7185'};">${unlocked ? `🪵${u.wood} · 🪨${u.stone} · Pop:${u.pop} · ⏱️${fmtSec(dur)}` : `🔒 Build ${reqS} first`}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn'; b.textContent = unlocked ? p.trainVerb : 'Locked';
        b.disabled = !unlocked || c.popUsed + u.pop > c.popCap || st.wood < u.wood || st.stone < u.stone;
        b.addEventListener('click', () => startTrain(u)); card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'research') {
      dTitle.textContent = `🧬 ${p.race} Research (Tier ${c.researchTier}/2)`;
      for (const r of researches) {
        const done = st.research.includes(r.id), running = st.researchQueue?.id === r.id, unlocked = c.researchTier >= r.tier;
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<div><strong>${r.name}</strong> <span style="color:${done ? '#34d399' : '#38bdf8'};">${done ? 'DONE ✓' : running ? `⏱️ ${fmtSec((st.researchQueue.endMs - now) / 1000)}` : `Tier ${r.tier}`}</span><div class="sub">${r.desc}</div><div class="sub" style="color:#fde047;">🪵${r.wood} · 🪨${r.stone} · ⏱️${fmtSec(r.timeSec)}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn'; b.textContent = done ? 'Done ✓' : running ? 'Active...' : unlocked ? 'Research' : `Tier ${r.tier}`;
        b.disabled = done || running || !unlocked || !!st.researchQueue || st.wood < r.wood || st.stone < r.stone;
        b.addEventListener('click', () => startResearch(r)); card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'defense') {
      const raidPower = 20 + st.raidsRepelled * 32;
      dTitle.textContent = `🛡️ Defense vs ${p.raidEnemy}`;
      const card = document.createElement('div'); card.className = 'card'; card.style.borderColor = c.def >= raidPower ? '#34d399' : '#fb7185';
      card.innerHTML = `<div><strong>Wave #${st.raidsRepelled + 1}: ${p.raidEnemy}</strong><div class="sub">Defense: <strong style="color:#a3e635;">${c.def}</strong> vs Threat: <strong style="color:#fb7185;">${raidPower}</strong></div><div class="sub">Win for +${65 + (st.raidsRepelled + 1) * 45}🪵 & +${55 + (st.raidsRepelled + 1) * 40}🪨!</div></div>`;
      const b = document.createElement('button'); b.className = 'act-btn'; b.style.cssText = 'background:linear-gradient(180deg,#fb7185,#e11d48);color:#fff;'; b.textContent = '⚔️ Defend!';
      b.addEventListener('click', triggerRaid); card.appendChild(b); dBody.appendChild(card);
      const tip = document.createElement('div'); tip.className = 'card';
      tip.innerHTML = '<div><strong>💡 Manual Harvesting</strong><div class="sub">Tap any <strong>Tree</strong> on the left for +4🪵 Wood or any <strong>Rock</strong> on the right for +4🪨 Stone!</div></div>';
      dBody.appendChild(tip);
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

  let yaw = 0.4, pitch = 0.62, dist = 21.5, dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0, movedPx = 0, pinchDist = 0;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  zIn.addEventListener('click', () => { dist = Math.max(10, dist - 2.8); });
  zOut.addEventListener('click', () => { dist = Math.min(34, dist + 2.8); });

  const handleTap = (cx, cy) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1; pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([...clickTargets, ...structClickables], true);
    if (!hits.length) return;
    let obj = hits[0].object; while (obj && !obj.userData?.type) obj = obj.parent;
    if (obj?.userData?.type === 'tree') {
      const amt = Math.round(4 * getCapsAndBonuses(p.id, st).woodBoost);
      addRes(amt, 0); savePState(p.id, st); sfx.rockBreak(); burst3D(obj.position.x, 1.2, obj.position.z, p.treeTop, 10); showToast(`🪵 +${amt} Wood!`);
    } else if (obj?.userData?.type === 'rock') {
      const amt = Math.round(4 * getCapsAndBonuses(p.id, st).stoneBoost);
      addRes(0, amt); savePState(p.id, st); sfx.veinBreak(); burst3D(obj.position.x, 0.8, obj.position.z, p.rockGlow, 10); showToast(`🪨 +${amt} Stone!`);
    } else if (obj?.userData?.type === 'struct') { sfx.coin(); toggleDrawer('build'); }
  };

  canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); dragging = false; } else if (e.touches[0]) { dragging = true; movedPx = 0; downX = lastX = e.touches[0].clientX; downY = lastY = e.touches[0].clientY; } }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinchDist > 0) dist = Math.max(10, Math.min(34, dist - (d - pinchDist) * 0.045)); pinchDist = d; } else if (dragging && e.touches[0]) { const x = e.touches[0].clientX, y = e.touches[0].clientY; movedPx += Math.hypot(x - lastX, y - lastY); yaw -= (x - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (y - lastY) * 0.007)); lastX = x; lastY = y; } }, { passive: true });
  canvas.addEventListener('touchend', () => { if (dragging && movedPx < 10) handleTap(downX, downY); dragging = false; pinchDist = 0; });
  canvas.addEventListener('mousedown', (e) => { dragging = true; movedPx = 0; downX = lastX = e.clientX; downY = lastY = e.clientY; });
  window.addEventListener('mousemove', (e) => { if (!dragging) return; movedPx += Math.hypot(e.clientX - lastX, e.clientY - lastY); yaw -= (e.clientX - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (e.clientY - lastY) * 0.007)); lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { if (dragging && movedPx < 8) handleTap(downX, downY); dragging = false; });

  syncStructures(); syncAgents(); updateHud();
  if (st.coreLevel === 0) showToast(`👑 Build the ${p.coreName} first! (Tap 🏗️ Build)`);

  let lastFrame = performance.now(), lastSec = 0, scoutTimer = 0;
  function animate(now) {
    planetRaf = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now; const t = now * 0.001;
    const c = getCapsAndBonuses(p.id, st);
    if (c.passiveWood > 0 || c.passiveStone > 0) addRes(c.passiveWood * dt, c.passiveStone * dt);
    if ((st.units.scout || 0) > 0 && (scoutTimer += dt) >= 12) { scoutTimer = 0; addRes(st.units.scout * 6, st.units.scout * 6); }

    for (const a of agents) {
      const sp = a.speed * c.speedBoost * dt;
      const wL = a.mesh.getObjectByName('wingL'), wR = a.mesh.getObjectByName('wingR');
      if (wL && wR) { wL.rotation.z = Math.sin(t * 28) * 0.55; wR.rotation.z = -Math.sin(t * 28) * 0.55; }
      if (a.role === 'wood' || a.role === 'stone') {
        const cw = a.mesh.getObjectByName('cargoWood'), cs = a.mesh.getObjectByName('cargoStone');
        if (a.state === 'to_res') {
          if (cw) cw.visible = false; if (cs) cs.visible = false;
          const dx = a.tx - a.mesh.position.x, dz = a.tz - a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < 0.9) { a.state = 'harvest'; a.harvestTimer = 1.6; }
          else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        } else if (a.state === 'harvest') {
          a.harvestTimer -= dt * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
          if (a.harvestTimer <= 0) { a.state = 'to_base'; burst3D(a.mesh.position.x, 0.4, a.mesh.position.z, a.role === 'wood' ? p.treeTop : p.rockGlow, 4); }
        } else {
          if (cw) cw.visible = a.role === 'wood'; if (cs) cs.visible = a.role === 'stone';
          const dx = -a.mesh.position.x, dz = -a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < 1.35) {
            const scaleB = Math.max(1, (st.assign[a.role] || 1) / Math.min(12, Math.max(1, st.assign[a.role] || 1)));
            const haul = c.carryAmt * scaleB * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
            if (a.role === 'wood') addRes(haul, 0); else addRes(0, haul);
            a.state = 'to_res';
          } else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        }
      } else if (a.role === 'builder' && st.buildQueue) {
        const tgt = structs.find((x) => x.id === st.buildQueue.id), bx = tgt ? tgt.pos[0] : 0, bz = tgt ? tgt.pos[1] : 0;
        const dx = bx - a.mesh.position.x, dz = bz - a.mesh.position.z, d = Math.hypot(dx, dz);
        if (d > 1.3) { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        else a.mesh.rotation.y += 0.08;
      } else {
        a.patrolAng += a.speed * 0.22 * dt;
        const nx = Math.cos(a.patrolAng) * a.patrolRad, nz = Math.sin(a.patrolAng) * a.patrolRad;
        a.mesh.rotation.y = Math.atan2(nx - a.mesh.position.x, nz - a.mesh.position.z);
        a.mesh.position.x = nx; a.mesh.position.z = nz;
      }
    }

    structuresGroup.traverse((obj) => {
      if (obj.name === 'spinY') obj.rotation.y = t * 1.6;
      else if (obj.name === 'spinYFast') obj.rotation.y = t * 3.8;
      else if (obj.name === 'spinZFast') obj.rotation.z = t * 5.2;
      else if (obj.name === 'pulse') obj.scale.setScalar(0.92 + Math.sin(t * 5.5) * 0.12);
      else if (obj.name === 'bob') { if (obj.userData.by === undefined) obj.userData.by = obj.position.y; obj.position.y = obj.userData.by + Math.sin(t * 3.2) * 0.15; obj.rotation.y = t * 1.5; }
    });
    skyRing.rotation.z = t * 0.08;
    for (let i = fxParts.length - 1; i >= 0; i--) { const f = fxParts[i]; f.m.position.x += f.vx; f.m.position.y += f.vy; f.m.position.z += f.vz; f.vy -= 0.007; if (--f.life <= 0) { scene.remove(f.m); fxParts.splice(i, 1); } }

    if (now - lastSec > 900) {
      lastSec = now; const wn = Date.now(); let changed = false;
      if (st.buildQueue && wn >= st.buildQueue.endMs) {
        const q = st.buildQueue; st.buildQueue = null;
        if (q.type === 'upgrade_core') { st.coreLevel = q.targetLv; st.built.core = q.targetLv; showToast(`👑 ${p.coreName} Lv ${q.targetLv}!`); }
        else { st.built[q.id] = 1; if (q.id === 'core') st.coreLevel = 1; const s = structs.find((x) => x.id === q.id); if (s) burst3D(s.pos[0], 0.8, s.pos[1], p.skyHex, 24); showToast(`✅ Built ${s?.name || q.id}!`); }
        sfx.jackpot(); syncStructures(); changed = true;
      }
      if (st.researchQueue && wn >= st.researchQueue.endMs) {
        const r = researches.find((x) => x.id === st.researchQueue.id);
        if (!st.research.includes(st.researchQueue.id)) st.research.push(st.researchQueue.id);
        st.researchQueue = null; sfx.jackpot(); showToast(`🧬 Researched ${r?.name}!`); changed = true;
      }
      while (st.trainQueue.length && wn >= st.trainQueue[0].endMs) {
        const done = st.trainQueue.shift(); st.units[done.unitId] = (st.units[done.unitId] || 0) + 1;
        if (done.unitId === 'gatherer') { if ((st.assign.wood || 0) <= (st.assign.stone || 0)) st.assign.wood = (st.assign.wood || 0) + 1; else st.assign.stone = (st.assign.stone || 0) + 1; }
        const u = units.find((x) => x.id === done.unitId); sfx.jackpot(); syncAgents(); showToast(`${p.icon} Ready: ${u?.name}!`); changed = true;
      }
      st.lastTickMs = wn; if (changed) savePState(p.id, st);
      updateHud(); if (activeDrawer) refreshDrawer();
    }

    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(0, 0.8, 0); renderer.render(scene, camera);
  }
  planetRaf = requestAnimationFrame(animate);
}
