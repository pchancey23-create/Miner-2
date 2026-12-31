import * as THREE from 'three';
import { sfx } from './sfx.js?v=1';

// SHARED 23-SLOT PROGRESSION TEMPLATE FOR THE 4 BASE PLANETS (Strict sequential order, Core Lv 1–5 gating, real-time non-instant timers)
const SLOTS = [
  { key: 'core', cat: 'Core', reqLv: 0, wood: 30, stone: 20, timeSec: 8, pos: [0, 0], pop: 6, woodCap: 200, stoneCap: 200, atk: 8, def: 15 },
  // Tier 1 (Core Lv 1)
  { key: 's1', cat: 'Storage', reqLv: 1, wood: 35, stone: 20, timeSec: 12, pos: [-4.2, 1.8], woodCap: 200, woodBoost: 0.12 },
  { key: 's2', cat: 'Storage', reqLv: 1, wood: 40, stone: 30, timeSec: 15, pos: [4.2, 1.8], stoneCap: 200, stoneBoost: 0.12 },
  { key: 'p1', cat: 'Population', reqLv: 1, wood: 50, stone: 35, timeSec: 18, pos: [-2.8, -3.5], pop: 8 },
  { key: 'u1', cat: 'Units', reqLv: 1, wood: 65, stone: 45, timeSec: 22, pos: [2.8, -3.5], unlocksUnit: 'gatherer' },
  { key: 'u2', cat: 'Units', reqLv: 1, wood: 85, stone: 65, timeSec: 26, pos: [-5.8, -1.6], unlocksUnit: 'builder' },
  { key: 'd1', cat: 'Defense', reqLv: 1, wood: 100, stone: 90, timeSec: 30, pos: [0, 5.2], atk: 24, def: 35 },
  // Tier 2 (Core Lv 2)
  { key: 'r1', cat: 'Research', reqLv: 2, wood: 140, stone: 120, timeSec: 38, pos: [5.8, -1.6], researchTier: 1 },
  { key: 'u3', cat: 'Units', reqLv: 2, wood: 170, stone: 135, timeSec: 44, pos: [-4.6, 5.0], unlocksUnit: 'scout' },
  { key: 'd2', cat: 'Defense', reqLv: 2, wood: 200, stone: 180, timeSec: 50, pos: [4.6, 5.0], atk: 48, def: 65 },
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
  { key: 'd3', cat: 'Defense', reqLv: 4, wood: 1100, stone: 1050, timeSec: 165, pos: [-7.6, 6.2], atk: 120, def: 150 },
  { key: 's4', cat: 'Storage', reqLv: 4, wood: 1300, stone: 1250, timeSec: 180, pos: [7.6, 6.2], woodCap: 1800, stoneCap: 1800 },
  // Tier 5 (Core Lv 5)
  { key: 'u7', cat: 'Units', reqLv: 5, wood: 1800, stone: 1700, timeSec: 210, pos: [-8.8, -4.6], unlocksUnit: 'titan' },
  { key: 'wn', cat: 'Wonder', reqLv: 5, wood: 2600, stone: 2500, timeSec: 240, pos: [8.8, -4.6], pop: 30, atk: 240, def: 320, woodBoost: 0.8, stoneBoost: 0.8, speedBoost: 0.5 }
];

// MASSIVE 30-SLOT PROGRESSION FOR CONCORDIA PRIME (JOINT ALLIANCE SUPER-WORLD, Core Lv 1–6)
const JOINT_SLOTS = [
  { key: 'core', cat: 'Core', reqLv: 0, wood: 60, stone: 50, timeSec: 10, pos: [0, 0], pop: 12, woodCap: 600, stoneCap: 600, atk: 30, def: 45 },
  // Tier 1 (Citadel Lv 1)
  { key: 's1', cat: 'Storage', reqLv: 1, wood: 75, stone: 60, timeSec: 14, pos: [-5.8, 3.2], woodCap: 600, woodBoost: 0.2 },
  { key: 's2', cat: 'Storage', reqLv: 1, wood: 85, stone: 75, timeSec: 16, pos: [5.8, 3.2], stoneCap: 600, stoneBoost: 0.2 },
  { key: 'p1', cat: 'Population', reqLv: 1, wood: 100, stone: 90, timeSec: 18, pos: [-4.5, -5.2], pop: 16 },
  { key: 'u1', cat: 'Units', reqLv: 1, wood: 120, stone: 105, timeSec: 20, pos: [4.5, -5.2], unlocksUnit: 'gatherer' },
  { key: 'u2', cat: 'Units', reqLv: 1, wood: 150, stone: 130, timeSec: 24, pos: [-8.4, -2.2], unlocksUnit: 'builder' },
  { key: 'd1', cat: 'Defense', reqLv: 1, wood: 180, stone: 160, timeSec: 28, pos: [0, 7.6], atk: 60, def: 85 },
  // Tier 2 (Citadel Lv 2)
  { key: 'r1', cat: 'Research', reqLv: 2, wood: 240, stone: 220, timeSec: 34, pos: [8.4, -2.2], researchTier: 1 },
  { key: 'u3', cat: 'Units', reqLv: 2, wood: 290, stone: 260, timeSec: 40, pos: [-7.2, 7.5], unlocksUnit: 'scout' },
  { key: 'u4', cat: 'Units', reqLv: 2, wood: 350, stone: 320, timeSec: 46, pos: [-11.0, -7.0], unlocksUnit: 'xylar_vanguard' },
  { key: 'u5', cat: 'Units', reqLv: 2, wood: 410, stone: 380, timeSec: 52, pos: [11.0, -7.0], unlocksUnit: 'terra_paladin' },
  { key: 'p2', cat: 'Population', reqLv: 2, wood: 460, stone: 430, timeSec: 56, pos: [7.2, 7.5], pop: 26 },
  // Tier 3 (Citadel Lv 3)
  { key: 'd2', cat: 'Defense', reqLv: 3, wood: 560, stone: 520, timeSec: 65, pos: [-12.2, 3.8], atk: 140, def: 180 },
  { key: 's3', cat: 'Storage', reqLv: 3, wood: 640, stone: 600, timeSec: 72, pos: [12.2, 3.8], woodCap: 2000, stoneCap: 2000 },
  { key: 'u6', cat: 'Units', reqLv: 3, wood: 750, stone: 700, timeSec: 80, pos: [12.8, -1.5], unlocksUnit: 'aether_cruiser' },
  { key: 'u7', cat: 'Units', reqLv: 3, wood: 860, stone: 810, timeSec: 90, pos: [-12.8, -1.5], unlocksUnit: 'feralia_alpha' },
  { key: 'e1', cat: 'Economy', reqLv: 3, wood: 960, stone: 900, timeSec: 98, pos: [-15.2, 7.4], woodBoost: 0.5, passiveWood: 5 },
  { key: 'e2', cat: 'Economy', reqLv: 3, wood: 1080, stone: 1020, timeSec: 105, pos: [15.2, 7.4], stoneBoost: 0.5, passiveStone: 5 },
  // Tier 4 (Citadel Lv 4)
  { key: 'r2', cat: 'Research', reqLv: 4, wood: 1300, stone: 1220, timeSec: 120, pos: [0, -10.8], researchTier: 2 },
  { key: 'ut', cat: 'Utility', reqLv: 4, wood: 1500, stone: 1420, timeSec: 130, pos: [-6.8, -12.6], speedBoost: 0.35 },
  { key: 'p3', cat: 'Population', reqLv: 4, wood: 1750, stone: 1650, timeSec: 140, pos: [6.8, -12.6], pop: 40 },
  { key: 'u8', cat: 'Units', reqLv: 4, wood: 2100, stone: 1950, timeSec: 155, pos: [15.5, -8.5], pop: 15, unlocksUnit: 'hybrid_archon' },
  { key: 'd3', cat: 'Defense', reqLv: 4, wood: 2450, stone: 2300, timeSec: 170, pos: [-15.5, -8.5], atk: 320, def: 420 },
  // Tier 5 (Citadel Lv 5)
  { key: 's4', cat: 'Storage', reqLv: 5, wood: 2900, stone: 2750, timeSec: 185, pos: [-10.5, 13.5], woodCap: 6500, stoneCap: 6500 },
  { key: 'r3', cat: 'Research', reqLv: 5, wood: 3400, stone: 3200, timeSec: 200, pos: [10.5, 13.5], researchTier: 3 },
  { key: 'u9', cat: 'Units', reqLv: 5, wood: 4100, stone: 3900, timeSec: 220, pos: [-16.8, 1.5], unlocksUnit: 'alliance_titan' },
  { key: 'e3', cat: 'Economy', reqLv: 5, wood: 4800, stone: 4600, timeSec: 235, pos: [16.8, 1.5], woodBoost: 0.75, stoneBoost: 0.75, passiveWood: 12, passiveStone: 12 },
  // Tier 6 (Citadel Lv 6 — Galactic Super-Power!)
  { key: 'd4', cat: 'Defense', reqLv: 6, wood: 5800, stone: 5500, timeSec: 250, pos: [0, 15.8], atk: 700, def: 900 },
  { key: 'u10', cat: 'Units', reqLv: 6, wood: 7000, stone: 6600, timeSec: 275, pos: [-13.5, -14.8], unlocksUnit: 'star_dreadnought' },
  { key: 'wn', cat: 'Wonder', reqLv: 6, wood: 9000, stone: 8500, timeSec: 320, pos: [13.5, -14.8], pop: 60, atk: 1200, def: 1500, woodBoost: 1.2, stoneBoost: 1.2, speedBoost: 0.6 }
];

export const CORE_UPGRADE_COSTS = {
  2: { wood: 130, stone: 110, timeSec: 35 },
  3: { wood: 320, stone: 290, timeSec: 70 },
  4: { wood: 750, stone: 680, timeSec: 130 },
  5: { wood: 1650, stone: 1550, timeSec: 200 }
};

export const JOINT_CORE_UPGRADE_COSTS = {
  2: { wood: 240, stone: 210, timeSec: 40 },
  3: { wood: 580, stone: 520, timeSec: 80 },
  4: { wood: 1350, stone: 1250, timeSec: 140 },
  5: { wood: 3000, stone: 2800, timeSec: 210 },
  6: { wood: 5600, stone: 5200, timeSec: 280 }
};

// UNITS NOW HAVE EXPLICIT ATTACK (atk) AND DEFENSE (def) STATS!
const UNIT_SLOTS = [
  { id: 'gatherer', reqSlot: 'u1', wood: 22, stone: 12, timeSec: 6, pop: 1, atk: 2, def: 3 },
  { id: 'builder', reqSlot: 'u2', wood: 38, stone: 32, timeSec: 11, pop: 1, atk: 4, def: 6 },
  { id: 'scout', reqSlot: 'u3', wood: 55, stone: 40, timeSec: 16, pop: 1, atk: 12, def: 8 },
  { id: 'warrior', reqSlot: 'u4', wood: 95, stone: 85, timeSec: 24, pop: 2, atk: 28, def: 26 },
  { id: 'ranged', reqSlot: 'u5', wood: 125, stone: 110, timeSec: 30, pop: 2, atk: 42, def: 18 },
  { id: 'elite', reqSlot: 'u6', wood: 210, stone: 190, timeSec: 48, pop: 3, atk: 55, def: 45 },
  { id: 'titan', reqSlot: 'u7', wood: 480, stone: 450, timeSec: 85, pop: 5, atk: 130, def: 110 }
];

const JOINT_UNIT_SLOTS = [
  { id: 'gatherer', reqSlot: 'u1', wood: 35, stone: 25, timeSec: 6, pop: 1, atk: 6, def: 8, style: 'human', color: 0x38bdf8, name: '🤝 Allied Harvester Squad', desc: 'Multi-race gatherers auto-harvesting across all 4 biomes.' },
  { id: 'builder', reqSlot: 'u2', wood: 60, stone: 50, timeSec: 10, pop: 1, atk: 10, def: 14, style: 'tech', color: 0xf59e0b, name: '🏗️ Omni-Constructor Crew', desc: 'Each crew speeds up Citadel & structure builds by +25%.' },
  { id: 'scout', reqSlot: 'u3', wood: 90, stone: 70, timeSec: 14, pop: 1, atk: 28, def: 20, style: 'tech', color: 0x34d399, name: '🛰️ Astral Recon Wing', desc: 'High-speed recon wing finding bonus Wood & Stone caches.' },
  { id: 'xylar_vanguard', reqSlot: 'u4', wood: 150, stone: 130, timeSec: 20, pop: 2, atk: 65, def: 70, style: 'bug', color: 0xa3e635, name: '🪲 Xylar Bio-Juggernaut', desc: 'Armored insectoid shock-trooper from Xylar Prime.' },
  { id: 'terra_paladin', reqSlot: 'u5', wood: 185, stone: 165, timeSec: 24, pop: 2, atk: 80, def: 85, style: 'human', color: 0x60a5fa, name: '🪖 Terra Exo-Paladin', desc: 'Heavy Earthen mech-infantry with reactive shields.' },
  { id: 'aether_cruiser', reqSlot: 'u6', wood: 260, stone: 240, timeSec: 32, pop: 3, atk: 115, def: 75, style: 'tech', color: 0xe879f9, name: '🛸 Aetherion Ion-Lancer', desc: 'High-tech quantum beam striker shredding Empire hulls.' },
  { id: 'feralia_alpha', reqSlot: 'u7', wood: 320, stone: 290, timeSec: 38, pop: 3, atk: 140, def: 120, style: 'beast', color: 0xfb923c, name: '🐺 Feralia Storm-Behemoth', desc: 'Ferocious beastman apex warrior charged with lightning.' },
  { id: 'hybrid_archon', reqSlot: 'u8', wood: 520, stone: 480, timeSec: 52, pop: 4, atk: 210, def: 190, style: 'tech', color: 0xc084fc, name: '🧬 Bio-Quantum Archon', desc: 'Xylar + Aetherion fusion! +15% carry & +15% training speed.' },
  { id: 'alliance_titan', reqSlot: 'u9', wood: 950, stone: 900, timeSec: 80, pop: 6, atk: 340, def: 320, style: 'beast', color: 0xfde047, name: '🦾 Grand Alliance Colossus', desc: 'Terra + Feralia mega-walker! +12 Wood & Stone/sec.' },
  { id: 'star_dreadnought', reqSlot: 'u10', wood: 1800, stone: 1700, timeSec: 120, pop: 8, atk: 600, def: 550, style: 'tech', color: 0x00ff9d, name: '🚀 Star-Crown Dreadnought', desc: 'All 4 races fused into an orbital warship! +25 Wood/Stone/s.' }
];

const RES_SLOTS = [
  { id: 'r_harvest', tier: 1, wood: 120, stone: 90, timeSec: 25, desc: 'Gatherers harvest +35% faster & carry +4 resources.' },
  { id: 'r_build', tier: 1, wood: 150, stone: 140, timeSec: 30, desc: 'All construction times reduced by 22%.' },
  { id: 'r_speed', tier: 1, wood: 180, stone: 130, timeSec: 35, desc: 'Gatherers & Scouts move 40% faster.' },
  { id: 'r_defense', tier: 1, wood: 220, stone: 200, timeSec: 40, desc: '+45% Colony Attack & Defense from all structures & units.' },
  { id: 'r_storage', tier: 2, wood: 420, stone: 390, timeSec: 60, desc: '+60% Wood & Stone storage capacity.' },
  { id: 'r_train', tier: 2, wood: 520, stone: 480, timeSec: 75, desc: 'Unit training times reduced by 35%.' },
  { id: 'r_apex', tier: 2, wood: 850, stone: 800, timeSec: 110, desc: 'Double Gatherer haul & +50% passive Wood/Stone!' }
];

const JOINT_RES_SLOTS = [
  { id: 'r_harvest', tier: 1, wood: 220, stone: 190, timeSec: 28, name: '🤝 Four-Race Extraction Grid', desc: 'Harvesters gather +45% faster & carry +6 resources.' },
  { id: 'r_build', tier: 1, wood: 280, stone: 250, timeSec: 34, name: '🏗️ Nanite-Chitin Prefab', desc: 'All construction times reduced by 25%.' },
  { id: 'r_defense', tier: 1, wood: 360, stone: 330, timeSec: 42, name: '🛡️ Unified Aegis Doctrine', desc: '+45% Allied Army Attack & Defense!' },
  { id: 'r_speed', tier: 2, wood: 650, stone: 600, timeSec: 55, name: '⚡ Warp-Pulse Logistics', desc: 'Units move +45% faster & +60% resource storage.' },
  { id: 'r_train', tier: 2, wood: 850, stone: 800, timeSec: 68, name: '🎖️ Grand Alliance Academy', desc: 'Unit training times reduced by 38%.' },
  { id: 'r_armor', tier: 2, wood: 1150, stone: 1080, timeSec: 82, name: '💎 Star-Alloy Hull Plating', desc: 'Reduces unit combat casualties by 35% in all battles!' },
  { id: 'r_weapon', tier: 3, wood: 2200, stone: 2050, timeSec: 115, name: '🔥 Nova-Lance Warheads', desc: '+50% Bonus Attack Power against the Vexarion Empire!' },
  { id: 'r_apex', tier: 3, wood: 3400, stone: 3200, timeSec: 145, name: '🌟 Star-Crown Singularity', desc: 'Double Harvester haul & +60% passive Wood/Stone!' }
];

// ☠️ EVIL ALIEN EMPIRE CAMPAIGN (Attackable from Concordia Prime!)
export const EMPIRE_NAME = 'Dread Vexarion Empire';
export const EMPIRE_STRONGHOLDS = [
  { id: 'e1', name: '🛸 Vexarion Outer Listening Post', atk: 240, def: 210, costW: 300, costS: 250, rewW: 700, rewS: 650, gold: 25000, dia: 15, desc: 'Forward spy relay tracking all 4 allied worlds.' },
  { id: 'e2', name: '⚔️ Iron-Claw Asteroid Fortress', atk: 540, def: 480, costW: 650, costS: 600, rewW: 1500, rewS: 1400, gold: 75000, dia: 30, desc: 'Raider staging bastion launching planetary invasions.' },
  { id: 'e3', name: '🔥 Crimson Dread-Shipyard', atk: 1050, def: 960, costW: 1200, costS: 1100, rewW: 2800, rewS: 2600, gold: 180000, dia: 55, desc: 'Massive orbital forge manufacturing Vexarion warships.' },
  { id: 'e4', name: '☠️ Void-Reaper Battlecruiser Armada', atk: 1950, def: 1800, costW: 2100, costS: 1950, rewW: 4800, rewS: 4500, gold: 400000, dia: 90, desc: 'Elite imperial warfleet guarding the inner nebula.' },
  { id: 'e5', name: '🌑 Obsidian Planet-Cracker Moon', atk: 3400, def: 3150, costW: 3400, costS: 3200, rewW: 7500, rewS: 7200, gold: 900000, dia: 150, desc: 'Weaponized dark moon capable of shattering worlds.' },
  { id: 'e6', name: '👑 Vexarion Prime — Overlord Citadel', atk: 5800, def: 5400, costW: 5200, costS: 5000, rewW: 14000, rewS: 14000, gold: 2500000, dia: 300, desc: 'Throneworld of Overlord Vexar! Shatter the Empire!' }
];

// 4 COLONIZABLE BASE PLANETS IN OUTER SPACE:
export const PLANETS = {
  xylar: {
    id: 'xylar', saveKey: 'gem_miner_hive_v1',
    name: 'Xylar Prime', icon: '🪲', race: 'Insectoid Swarm', coreName: 'Prime Queen Hive',
    unitWord: 'Bugs', trainVerb: 'Hatch', raidEnemy: 'Vexarion Exterminators',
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
      { name: '⚔️ Goliath Warrior', color: 0xef4444, desc: 'Heavy armored frontline beetle soldier.' },
      { name: '🐝 Acid Spitter Wasp', color: 0xa3e635, desc: 'Airborne high-attack venom striker.' },
      { name: '🦋 Royal Weaver', color: 0xe879f9, desc: 'Boosts Gatherer carry +15% & hatching speed +15%.' },
      { name: '🐉 Leviathan Scarab', color: 0xfde047, desc: 'Apex bio-titan! Massive combat stats & +4 Wood/Stone/s.' }
    ],
    resNames: ['🦷 Serrated Mandibles', '🧱 Chitin Bio-Mortar', '✨ Pheromone Trails', '🧪 Hyper-Venom Glands', '📦 Compressed Honeycombs', '🧬 Rapid Metamorphosis', '🌌 Hive Mind Singularity']
  },
  terra: {
    id: 'terra', saveKey: 'gem_miner_planet_terra_v1',
    name: 'Terra Nova', icon: '🌍', race: 'Earthen Colonizers', coreName: 'Command Outpost',
    unitWord: 'Colonists', trainVerb: 'Recruit', raidEnemy: 'Vexarion Siege Cruisers',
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
      { name: '🪖 Colonial Trooper', color: 0xef4444, desc: 'Armored frontline infantry defender.' },
      { name: '🎯 Sniper Mech-Drone', color: 0x60a5fa, desc: 'Precision aerial high-attack strike unit.' },
      { name: '🎖️ Exo-Commander', color: 0xc084fc, desc: 'Boosts Gatherer carry +15% & training speed +15%.' },
      { name: '🦾 Siege Colossus', color: 0xfde047, desc: 'Heavy walker! Massive combat power & +4 Wood/Stone/s.' }
    ],
    resNames: ['🪓 Carbon-Steel Tools', '🏗️ Prefab Alloy Frames', '🚙 All-Terrain Rovers', '🛡️ Reactive Armor Plating', '📦 Automated Warehousing', '⚡ Rapid Boot-Camp', '🌍 Planetary Automation']
  },
  aetherion: {
    id: 'aetherion', saveKey: 'gem_miner_planet_aetherion_v1',
    name: 'Aetherion-9', icon: '🛸', race: 'High-Tech Aliens', coreName: 'Quantum Nexus',
    unitWord: 'Units', trainVerb: 'Warp', raidEnemy: 'Vexarion Void-Siphons',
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
      { name: '⚔️ Cyber Enforcer', color: 0xf43f5e, desc: 'Energy-blade frontline guardian.' },
      { name: '💥 Ion Disrupter', color: 0xe879f9, desc: 'Hovering high-attack plasma artillery.' },
      { name: '🔮 High Archon', color: 0xa855f7, desc: 'Boosts Probe carry +15% & warp speed +15%.' },
      { name: '🌌 Mothership Core', color: 0x00ff9d, desc: 'Orbital titan! Massive combat power & +4 Wood/Stone/s.' }
    ],
    resNames: ['⚡ Phase Extraction Beams', '🧬 Self-Assembling Nanites', '💨 Sub-Light Thrusters', '🛡️ Hard-Light Shields', '🧊 Pocket Dimensions', '🌀 Instant Warp Matrix', '✨ Zero-Point Singularity']
  },
  feralia: {
    id: 'feralia', saveKey: 'gem_miner_planet_feralia_v1',
    name: 'Feralia Wilds', icon: '🐺', race: 'Beastmen Clans', coreName: 'Great Totem Longhouse',
    unitWord: 'Kin', trainVerb: 'Summon', raidEnemy: 'Vexarion Bio-Hunters',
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
      { name: '🐺 Wolf Warrior', color: 0xef4444, desc: 'Fierce frontline pack fighter.' },
      { name: '🐆 Panther Hunter', color: 0xfacc15, desc: 'Agile high-attack ranged spear-hunter.' },
      { name: '🦁 Lion Shaman', color: 0xe879f9, desc: 'Boosts Gatherer carry +15% & summon speed +15%.' },
      { name: '🦏 Mammoth Behemoth', color: 0xfde047, desc: 'Colossal beast! Massive combat power & +4 Wood/Stone/s.' }
    ],
    resNames: ['🐾 Iron-Claw Harvesting', '🪵 Rune-Timber Framing', '💨 Wild Pack Sprint', '🛡️ Spirit-Hide Ward', '⛰️ Deep Clan Cellars', '🥁 Blood-Moon Drums', '🌳 Spirit of the Wilds']
  }
};

// 🌟 5TH MASSIVE JOINT SUPER-PLANET (Unlocks once all 4 base planets are 23/23, Core Lv 5, & populated with 10+ units!)
export const JOINT_PLANET = {
  id: 'concordia', isJoint: true, saveKey: 'gem_miner_planet_concordia_v1',
  name: 'Concordia Prime', icon: '🌟', race: 'Grand 4-Race Alliance', coreName: 'Grand Alliance Citadel',
  unitWord: 'Forces', trainVerb: 'Deploy', raidEnemy: 'Vexarion Dread Armada',
  accent: '#fde047', bgHex: 0x070a1f, groundHex: '#172554', dot1: 'rgba(253,224,71,0.22)', dot2: 'rgba(0,229,255,0.22)',
  skyHex: 0xfde047, moonHex: 0x38bdf8, treeTrunk: 0x713f12, treeTop: 0x22c55e, treeGlow: 0xfde047, rockBase: 0x334155, rockGlow: 0x00e5ff,
  structPrimary: 0x1e293b, structAccent: 0xfde047, structGlow: 0x00e5ff, agentStyle: 'tech',
  spacePos: [0, 8.2, -14.5], spaceCol: '#1e1b4b', spaceDots: ['#a3e635', '#38bdf8', '#e879f9', '#fb923c', '#fde047'], spaceRing: 0xfde047,
  structNames: [
    '🌟 Grand Alliance Citadel', '🪵 Quad-Biome Timber Vault', '🪨 Star-Stone Mega-Silo', '🏘️ Alliance Mega-Habitats', '🤝 Harvester Command Hub', '🏗️ Omni-Constructor Yard', '🛡️ Aegis Perimeter Bastion',
    '🔬 United War-Tech Lab', '🛰️ Astral Recon Array', '🪲 Xylar Bio-Spawning Spire', '🪖 Terra Exo-Barracks', '🏙️ Pan-Galactic Arcology',
    '⚡ Twin Ion-Railgun Battery', '🏦 Deep-Core Supply Vault', '🛸 Aetherion Cruiser Dock', '🐺 Feralia Behemoth Arena', '🪚 Bio-Laser Timber Mill', '⛏️ Graviton Quarry Complex',
    '🌌 Hyper-Alliance Lab', '📡 Warp-Gate Relay Hub', '🏛️ Grand Fleet Quarters', '🧬 Hybrid Archon Sanctum', '💥 Orbital Defense Grid',
    '🧊 Tesseract Megavault', '🔮 Star-Crown War Council', '🦾 Colossus Titan Foundry', '⚡ Aether-Core Synthesizer',
    '☄️ Planet-Defense Star-Cannon', '🚀 Dreadnought Orbital Shipyard', '🌌 Genesis Star-Citadel Wonder'
  ]
};

export const ALL_PLANETS = { ...PLANETS, concordia: JOINT_PLANET };
export const BASE_PLANET_IDS = ['xylar', 'terra', 'aetherion', 'feralia'];
export const JOINT_REQ_UNITS = 10;

function getPlanetDef(planetId) {
  return ALL_PLANETS[planetId] || PLANETS.xylar;
}

function getSlotsFor(p) {
  return p.isJoint ? JOINT_SLOTS : SLOTS;
}

function getStructuresFor(p) {
  const slots = getSlotsFor(p);
  const uList = getUnitsFor(p);
  return slots.map((sl, i) => ({
    ...sl,
    id: sl.key,
    name: p.structNames[i] || sl.key,
    req: i === 0 ? null : slots[i - 1].key,
    desc: sl.key === 'core' ? `Heart of ${p.name}. Upgrade to Lv 2–${p.isJoint ? 6 : 5} to unlock higher tiers.`
      : sl.unlocksUnit ? `Unlocks ${uList.find((u) => u.id === sl.unlocksUnit)?.name || sl.unlocksUnit}.`
      : sl.researchTier ? `Unlocks Tier ${sl.researchTier} ${p.race} Research.`
      : sl.cat === 'Defense' ? `+${sl.atk || 0} ATK · +${sl.def || 0} DEF against ${EMPIRE_NAME}.`
      : sl.cat === 'Population' ? `+${sl.pop} ${p.unitWord} Population capacity.`
      : sl.cat === 'Storage' ? `+${sl.woodCap || 0} Wood / +${sl.stoneCap || 0} Stone cap.`
      : sl.cat === 'Economy' ? `+${Math.round((sl.woodBoost || sl.stoneBoost || 0.35) * 100)}% harvest & passive Wood/Stone.`
      : sl.cat === 'Utility' ? `+${Math.round((sl.speedBoost || 0.25) * 100)}% movement & training speed.`
      : `Apex Wonder! +${sl.pop} Pop · +${sl.atk} ATK · +${sl.def} DEF · Massive Harvest & Speed!`
  }));
}

function getUnitsFor(p) {
  if (p.isJoint) return JOINT_UNIT_SLOTS.map((u) => ({ ...u }));
  return UNIT_SLOTS.map((u, i) => ({ ...u, ...p.units[i], style: p.agentStyle }));
}

function getResearchFor(p) {
  if (p.isJoint) return JOINT_RES_SLOTS.map((r) => ({ ...r }));
  return RES_SLOTS.map((r, i) => ({ ...r, name: p.resNames[i] }));
}

function defaultState(isJoint = false) {
  const units = isJoint
    ? { gatherer: 0, builder: 0, scout: 0, xylar_vanguard: 0, terra_paladin: 0, aether_cruiser: 0, feralia_alpha: 0, hybrid_archon: 0, alliance_titan: 0, star_dreadnought: 0 }
    : { gatherer: 0, builder: 0, scout: 0, warrior: 0, ranged: 0, elite: 0, titan: 0 };
  return {
    colonized: false, wood: isJoint ? 220 : 85, stone: isJoint ? 200 : 65, coreLevel: 0,
    built: {}, buildQueue: null, trainQueue: [], researchQueue: null, research: [],
    units, assign: { wood: 0, stone: 0 }, raidsRepelled: 0, coreBuiltAtMs: 0, lastTickMs: Date.now()
  };
}

function loadPState(planetId) {
  const p = getPlanetDef(planetId);
  try {
    const raw = localStorage.getItem(p.saveKey);
    if (!raw) return defaultState(!!p.isJoint);
    const d = defaultState(!!p.isJoint), parsed = JSON.parse(raw);
    const built = { ...d.built, ...(parsed.built || {}) };
    if (built.hive && !built.core) built.core = built.hive;
    const units = { ...d.units, ...(parsed.units || {}) };
    if (!p.isJoint) {
      if (parsed.units?.spitter && !parsed.units?.ranged) units.ranged = parsed.units.spitter;
      if (parsed.units?.weaver && !parsed.units?.elite) units.elite = parsed.units.weaver;
    }
    return {
      ...d, ...parsed,
      coreLevel: parsed.coreLevel ?? parsed.hiveLevel ?? 0,
      built, units,
      assign: { ...d.assign, ...(parsed.assign || {}) },
      research: Array.isArray(parsed.research) ? parsed.research : [],
      trainQueue: Array.isArray(parsed.trainQueue) ? parsed.trainQueue : []
    };
  } catch { return defaultState(!!p.isJoint); }
}

function savePState(planetId, st) {
  const p = getPlanetDef(planetId);
  try { localStorage.setItem(p.saveKey, JSON.stringify(st)); } catch {}
}

// === ☠️ GALACTIC WAR STATE (VEXARION EMPIRE) ===
const WAR_KEY = 'gem_miner_empire_war_v1';
function defaultWarState() {
  return {
    attacks: {},
    nextAttackAfterMs: {},
    empireStage: 0,
    empireVictories: 0,
    battlesWon: 0,
    totalUnitsLost: 0,
    planetsOverrun: 0
  };
}

export function getWarState() {
  try {
    const raw = localStorage.getItem(WAR_KEY);
    if (!raw) return defaultWarState();
    const d = defaultWarState(), p = JSON.parse(raw);
    return { ...d, ...p, attacks: p.attacks || {}, nextAttackAfterMs: p.nextAttackAfterMs || {} };
  } catch { return defaultWarState(); }
}

function saveWarState(w) {
  try { localStorage.setItem(WAR_KEY, JSON.stringify(w)); } catch {}
}

export function resetAllPlanets() {
  Object.values(ALL_PLANETS).forEach((p) => { try { localStorage.removeItem(p.saveKey); } catch {} });
  try { localStorage.removeItem(WAR_KEY); } catch {}
}

function getCapsAndBonuses(planetId, st) {
  const p = getPlanetDef(planetId), structs = getStructuresFor(p), units = getUnitsFor(p);
  let woodCap = p.isJoint ? 500 : 180, stoneCap = p.isJoint ? 500 : 180, popCap = p.isJoint ? 8 : 4;
  let structAtk = 0, structDef = 0, unitAtk = 0, unitDef = 0;
  let woodBoost = 1, stoneBoost = 1, speedBoost = 1, passiveWood = 0, passiveStone = 0, researchTier = 0;
  for (const s of structs) {
    if (!st.built[s.id]) continue;
    const mult = s.id === 'core' ? Math.max(1, st.coreLevel) : 1;
    if (s.woodCap) woodCap += s.woodCap * (s.id === 'core' ? mult : 1);
    if (s.stoneCap) stoneCap += s.stoneCap * (s.id === 'core' ? mult : 1);
    if (s.pop) popCap += s.pop + (s.id === 'core' ? (mult - 1) * (p.isJoint ? 8 : 4) : 0);
    if (s.atk) structAtk += s.atk * (s.id === 'core' ? mult : 1);
    if (s.def) structDef += s.def * (s.id === 'core' ? mult : 1);
    if (s.woodBoost) woodBoost += s.woodBoost;
    if (s.stoneBoost) stoneBoost += s.stoneBoost;
    if (s.speedBoost) speedBoost += s.speedBoost;
    if (s.passiveWood) passiveWood += s.passiveWood;
    if (s.passiveStone) passiveStone += s.passiveStone;
    if (s.researchTier) researchTier = Math.max(researchTier, s.researchTier);
  }
  const hasR = (id) => st.research.includes(id);
  if (hasR('r_storage') || (p.isJoint && hasR('r_speed'))) { woodCap = Math.round(woodCap * 1.6); stoneCap = Math.round(stoneCap * 1.6); }
  if (hasR('r_harvest')) { woodBoost += p.isJoint ? 0.45 : 0.35; stoneBoost += p.isJoint ? 0.45 : 0.35; }
  if (hasR('r_speed')) speedBoost += p.isJoint ? 0.45 : 0.4;
  if (hasR('r_apex')) { woodBoost *= 1.5; stoneBoost *= 1.5; passiveWood *= 1.5; passiveStone *= 1.5; }

  let popUsed = 0;
  for (const u of units) {
    const cnt = st.units[u.id] || 0;
    popUsed += cnt * u.pop;
    unitAtk += cnt * (u.atk || 0);
    unitDef += cnt * (u.def || 0);
  }
  for (const q of st.trainQueue) {
    const u = units.find((x) => x.id === q.unitId);
    if (u) popUsed += u.pop;
  }

  let atk = structAtk + unitAtk;
  let def = structDef + unitDef;
  if (hasR('r_defense')) { atk = Math.round(atk * 1.45); def = Math.round(def * 1.45); unitAtk = Math.round(unitAtk * 1.45); unitDef = Math.round(unitDef * 1.45); }
  if (p.isJoint && hasR('r_weapon')) { atk = Math.round(atk * 1.5); unitAtk = Math.round(unitAtk * 1.5); }

  if (p.isJoint) {
    passiveWood += (st.units.alliance_titan || 0) * 12 + (st.units.star_dreadnought || 0) * 25;
    passiveStone += (st.units.alliance_titan || 0) * 12 + (st.units.star_dreadnought || 0) * 25;
  } else {
    passiveWood += (st.units.titan || 0) * 4;
    passiveStone += (st.units.titan || 0) * 4;
  }

  const eliteCnt = p.isJoint ? (st.units.hybrid_archon || 0) : (st.units.elite || 0);
  const buildSpeedMult = (1 + (st.units.builder || 0) * (p.isJoint ? 0.25 : 0.2)) * (hasR('r_build') ? 1.3 : 1) * (st.built.wn ? 1.5 : 1);
  const trainSpeedMult = (1 + eliteCnt * 0.15) * (st.built.ut ? 1.25 : 1) * (hasR('r_train') ? 1.58 : 1);
  const carryAmt = Math.round(((p.isJoint ? 14 : 8) + (hasR('r_harvest') ? (p.isJoint ? 6 : 4) : 0) + eliteCnt * 2) * (hasR('r_apex') ? 2 : 1));
  const casualtyMult = (p.isJoint && hasR('r_armor')) ? 0.65 : 1.0;

  return {
    woodCap, stoneCap, popCap, popUsed, atk, def, structAtk, structDef, unitAtk, unitDef,
    woodBoost, stoneBoost, speedBoost, passiveWood, passiveStone, researchTier,
    buildSpeedMult, trainSpeedMult, carryAmt, casualtyMult
  };
}

function clampGathererAssign(st) {
  const g = st.units.gatherer || 0;
  let w = Math.max(0, st.assign.wood || 0), s = Math.max(0, st.assign.stone || 0);
  while (w + s > g) { if (w >= s && w > 0) w--; else if (s > 0) s--; else break; }
  st.assign.wood = w; st.assign.stone = s;
}

// Simulate unit casualties from combat damage; frontline units absorb losses first, then gatherers/builders only if overwhelmed
function applyUnitCasualties(planetId, st, lossRatio) {
  const p = getPlanetDef(planetId);
  const units = getUnitsFor(p);
  const order = p.isJoint
    ? ['xylar_vanguard', 'terra_paladin', 'scout', 'aether_cruiser', 'feralia_alpha', 'hybrid_archon', 'alliance_titan', 'star_dreadnought', 'builder', 'gatherer']
    : ['warrior', 'scout', 'ranged', 'elite', 'titan', 'builder', 'gatherer'];
  const losses = [];
  let totalLost = 0;
  for (const uid of order) {
    const owned = st.units[uid] || 0;
    if (owned <= 0) continue;
    const isWorker = uid === 'gatherer' || uid === 'builder';
    const effRatio = isWorker ? Math.max(0, lossRatio - 0.35) : lossRatio;
    if (effRatio <= 0.03) continue;
    let died = Math.floor(owned * effRatio + (Math.random() < (owned * effRatio) % 1 ? 1 : 0));
    died = Math.min(owned, died);
    if (died > 0) {
      st.units[uid] -= died;
      totalLost += died;
      const uDef = units.find((x) => x.id === uid);
      losses.push({ id: uid, name: uDef?.name || uid, count: died });
    }
  }
  clampGathererAssign(st);
  return { totalLost, losses };
}

function makeEmpireAttackFor(planetId, st, war) {
  const p = getPlanetDef(planetId);
  const builtCount = getSlotsFor(p).filter((s) => st.built[s.key] > 0).length;
  const weaken = Math.max(0.55, 1 - (war.empireStage || 0) * 0.07);
  const base = p.isJoint
    ? (160 + st.coreLevel * 180 + builtCount * 38 + (st.raidsRepelled || 0) * 55) * weaken
    : (16 + st.coreLevel * 32 + builtCount * 9 + (st.raidsRepelled || 0) * 14) * weaken;
  const atk = Math.max(18, Math.round(base * (0.9 + Math.random() * 0.28)));
  const def = Math.max(15, Math.round(base * (0.82 + Math.random() * 0.24)));
  const names = ['Vexarion Raider Wing', 'Vexarion Dread-Cruisers', 'Vexarion Void-Swarm', 'Vexarion Siege Armada'];
  const now = Date.now();
  return {
    wave: (st.raidsRepelled || 0) + 1,
    enemyName: names[Math.floor(Math.random() * names.length)],
    atk, def,
    startedAtMs: now,
    deadlineMs: now + 50000 // 50s live alert countdown to reinforce or engage!
  };
}

const EMPIRE_SHIELD_MS = 30 * 60 * 1000; // 30 minutes protection from Empire attacks after building start building (Core)

// Called periodically from Outer Space or inside a planet to randomly trigger Vexarion Empire attacks
export function tickGalacticWar(activePlanetId = null) {
  const war = getWarState();
  const now = Date.now();
  let newAttackPlanet = null;
  const checkIds = activePlanetId ? [activePlanetId] : Object.keys(ALL_PLANETS);

  for (const pid of checkIds) {
    const st = loadPState(pid);
    if (!st.colonized || st.coreLevel < 1) {
      if (war.attacks[pid]) { delete war.attacks[pid]; saveWarState(war); }
      continue;
    }
    if (!st.coreBuiltAtMs) {
      st.coreBuiltAtMs = now;
      savePState(pid, st);
    }
    const shieldUntil = st.coreBuiltAtMs + EMPIRE_SHIELD_MS;
    if (now < shieldUntil) {
      if (war.attacks[pid]) { delete war.attacks[pid]; saveWarState(war); }
      if ((war.nextAttackAfterMs[pid] || 0) < shieldUntil) {
        war.nextAttackAfterMs[pid] = shieldUntil;
        saveWarState(war);
      }
      continue;
    }
    if (war.attacks[pid]) continue;
    const nextAt = war.nextAttackAfterMs[pid] || 0;
    if (nextAt === 0) {
      war.nextAttackAfterMs[pid] = Math.max(shieldUntil, now + 45000 + Math.random() * 35000);
      saveWarState(war);
      continue;
    }
    if (now >= nextAt && Math.random() < (activePlanetId ? 0.14 : 0.08)) {
      war.attacks[pid] = makeEmpireAttackFor(pid, st, war);
      saveWarState(war);
      newAttackPlanet = pid;
      break;
    }
  }
  return newAttackPlanet;
}

function tickPlanetOffline(planetId, st) {
  const now = Date.now();
  const elapsedSec = Math.min(7200, Math.max(0, (now - (st.lastTickMs || now)) / 1000));
  st.lastTickMs = now;
  const c = getCapsAndBonuses(planetId, st);
  if (st.buildQueue && now >= st.buildQueue.endMs) {
    const q = st.buildQueue; st.buildQueue = null;
    if (q.type === 'upgrade_core') { st.coreLevel = q.targetLv; st.built.core = q.targetLv; }
    else { st.built[q.id] = 1; if (q.id === 'core') { st.coreLevel = 1; st.coreBuiltAtMs = now; } }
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
  const p = getPlanetDef(planetId);
  const st = loadPState(planetId);
  tickPlanetOffline(planetId, st);
  const slots = getSlotsFor(p);
  const builtCount = slots.filter((s) => st.built[s.key] > 0).length;
  const totalUnits = Object.values(st.units).reduce((a, b) => a + b, 0);
  const c = getCapsAndBonuses(planetId, st);
  const war = getWarState();
  return {
    colonized: st.colonized, coreLevel: st.coreLevel, maxCore: p.isJoint ? 6 : 5,
    builtCount, totalStructures: slots.length, totalUnits,
    wood: Math.floor(st.wood), stone: Math.floor(st.stone),
    atk: c.atk, def: c.def, underAttack: !!war.attacks[planetId]
  };
}

export function getJointUnlockStatus() {
  const planets = BASE_PLANET_IDS.map((pid) => {
    const pl = PLANETS[pid];
    const sum = getPlanetSummary(pid);
    const ready = sum.builtCount >= sum.totalStructures && sum.coreLevel >= 5 && sum.totalUnits >= JOINT_REQ_UNITS;
    return { id: pid, name: pl.name, icon: pl.icon, builtCount: sum.builtCount, totalStructures: sum.totalStructures, coreLevel: sum.coreLevel, totalUnits: sum.totalUnits, ready };
  });
  return { unlocked: planets.every((x) => x.ready), planets };
}

export function isJointPlanetUnlocked() {
  return getJointUnlockStatus().unlocked;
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

// 3D PROCEDURAL PLANET STRUCTURES
function buildPlanetStructureMesh(slotKey, coreLv, p) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: p.structPrimary, roughness: 0.45, metalness: p.agentStyle === 'tech' ? 0.7 : 0.25 });
  const accMat = new THREE.MeshStandardMaterial({ color: p.structAccent, emissive: p.structAccent, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.35 });
  const glowMat = new THREE.MeshStandardMaterial({ color: p.structGlow, emissive: p.structGlow, emissiveIntensity: 1.25, roughness: 0.2 });
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  const scale = p.isJoint ? 1.25 : 1.0;
  add(new THREE.CylinderGeometry(0.95 * scale, 1.15 * scale, 0.22, p.agentStyle === 'tech' ? 6 : 10), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }), 0, 0.08, 0);

  if (slotKey === 'core') {
    const sc = (0.9 + coreLv * 0.14) * (p.isJoint ? 1.35 : 1.0);
    if (p.isJoint) {
      add(new THREE.CylinderGeometry(0.9 * sc, 1.35 * sc, 2.2 * sc, 8), baseMat, 0, 1.1 * sc, 0);
      add(new THREE.OctahedronGeometry(0.75 * sc, 0), accMat, 0, 2.6 * sc, 0).name = 'bob';
      add(new THREE.TorusGeometry(1.6 * sc, 0.09, 8, 36), glowMat, 0, 1.7 * sc, 0, Math.PI / 2.2).name = 'spinY';
      if (coreLv >= 3) add(new THREE.TorusGeometry(2.1 * sc, 0.08, 8, 36), accMat, 0, 2.5 * sc, 0, Math.PI / 2).name = 'spinYFast';
    } else if (p.agentStyle === 'bug') {
      add(new THREE.ConeGeometry(1.15 * sc, 1.7 * sc, 7), baseMat, 0, 0.9 * sc, 0);
    } else if (p.agentStyle === 'human') {
      add(new THREE.BoxGeometry(1.4 * sc, 1.2 * sc, 1.4 * sc), baseMat, 0, 0.65 * sc, 0);
      add(new THREE.BoxGeometry(0.8 * sc, 0.6 * sc, 0.8 * sc), accMat, 0, 1.45 * sc, 0);
    } else if (p.agentStyle === 'tech') {
      add(new THREE.OctahedronGeometry(1.0 * sc, 0), baseMat, 0, 1.1 * sc, 0);
      add(new THREE.TorusGeometry(1.25 * sc, 0.07, 8, 28), accMat, 0, 1.1 * sc, 0, Math.PI / 2.2).name = 'spinY';
    } else {
      add(new THREE.ConeGeometry(1.25 * sc, 1.6 * sc, 5), baseMat, 0, 0.85 * sc, 0);
      add(new THREE.CylinderGeometry(0.18, 0.24, 2.2 * sc, 7), accMat, 0, 1.1 * sc, 0);
    }
    if (!p.isJoint) {
      add(new THREE.OctahedronGeometry(0.32 * sc, 0), glowMat, 0, 2.05 * sc, 0).name = 'bob';
      if (coreLv >= 3) add(new THREE.TorusGeometry(1.35 * sc, 0.06, 8, 26), glowMat, 0, 1.6 * sc, 0, Math.PI / 2.3).name = 'spinY';
      if (coreLv >= 5) add(new THREE.TorusGeometry(1.7, 0.08, 8, 32), accMat, 0, 2.3 * sc, 0, Math.PI / 2).name = 'spinYFast';
    }
  } else if (slotKey.startsWith('s')) {
    const big = slotKey === 's3' || slotKey === 's4';
    add(new THREE.CylinderGeometry(big ? 0.78 * scale : 0.6 * scale, big ? 0.88 * scale : 0.7 * scale, big ? 1.1 * scale : 0.75 * scale, 6), baseMat, 0, big ? 0.65 * scale : 0.48 * scale, 0);
    add(new THREE.SphereGeometry(0.28 * scale, 10, 10), glowMat, 0, big ? 1.32 * scale : 0.98 * scale, 0).name = 'pulse';
  } else if (slotKey.startsWith('p')) {
    const cnt = slotKey === 'p3' ? 6 : slotKey === 'p2' ? 5 : 3;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      add(new THREE.SphereGeometry(0.28 * scale, 10, 10), accMat, Math.cos(a) * 0.46 * scale, 0.48 * scale, Math.sin(a) * 0.46 * scale).name = 'pulse';
    }
  } else if (slotKey.startsWith('d')) {
    const tall = slotKey === 'd3' || slotKey === 'd4';
    add(new THREE.CylinderGeometry(0.26 * scale, 0.52 * scale, tall ? 1.9 * scale : 1.35 * scale, 8), baseMat, 0, 0.9 * scale, 0);
    add(new THREE.SphereGeometry(0.32 * scale, 10, 10), glowMat, 0, tall ? 2.05 * scale : 1.62 * scale, 0).name = 'pulse';
    add(new THREE.TorusGeometry(0.56 * scale, 0.05, 8, 20), accMat, 0, 1.65 * scale, 0, Math.PI / 3).name = 'spinYFast';
  } else if (slotKey.startsWith('r')) {
    add(new THREE.CylinderGeometry(0.28 * scale, 0.44 * scale, 1.25 * scale, 8), baseMat, 0, 0.75 * scale, 0);
    add(new THREE.SphereGeometry(0.68 * scale, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), accMat, 0, 1.2 * scale, 0);
    add(new THREE.TorusGeometry(0.84 * scale, 0.05, 8, 22), glowMat, 0, 1.2 * scale, 0, Math.PI / 2).name = 'spinY';
  } else if (slotKey.startsWith('e')) {
    add(new THREE.BoxGeometry(1.0 * scale, 0.72 * scale, 0.84 * scale), baseMat, 0, 0.5 * scale, 0);
    add(new THREE.CylinderGeometry(0.45 * scale, 0.45 * scale, 0.08, 12), glowMat, 0, 1.05 * scale, 0, Math.PI / 2).name = 'spinZFast';
  } else if (slotKey === 'wn') {
    add(new THREE.ConeGeometry(1.2 * scale, 2.7 * scale, 6), baseMat, 0, 1.5 * scale, 0);
    add(new THREE.SphereGeometry(0.48 * scale, 14, 14), glowMat, 0, 3.1 * scale, 0).name = 'bob';
    add(new THREE.TorusGeometry(1.45 * scale, 0.08, 8, 30), accMat, 0, 2.0 * scale, 0, Math.PI / 2.2).name = 'spinYFast';
  } else {
    add(new THREE.BoxGeometry(0.95 * scale, 0.72 * scale, 0.85 * scale), baseMat, 0, 0.5 * scale, 0);
    add(new THREE.ConeGeometry(0.42 * scale, 0.7 * scale, 6), accMat, 0, 1.18 * scale, 0).name = 'spinY';
  }
  return g;
}

// 3D ANIMATED COLONIST AGENT
function buildAgentMesh(unitId, colorHex, style) {
  const g = new THREE.Group();
  const isFlyer = unitId === 'scout' || unitId === 'ranged' || unitId === 'elite' || unitId === 'aether_cruiser' || unitId === 'hybrid_archon' || unitId === 'star_dreadnought' || style === 'tech';
  const sc = (unitId === 'titan' || unitId === 'alliance_titan') ? 1.55 : unitId === 'star_dreadnought' ? 2.1 : (unitId === 'warrior' || unitId === 'feralia_alpha' || unitId === 'xylar_vanguard') ? 1.18 : 0.9;
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.38, roughness: 0.32, metalness: style === 'tech' ? 0.75 : 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  if (unitId === 'star_dreadnought') {
    const hull = new THREE.Mesh(new THREE.ConeGeometry(0.42 * sc, 1.2 * sc, 6), bodyMat); hull.rotation.x = Math.PI / 2; hull.position.y = 0.6 * sc; g.add(hull);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48 * sc, 0.05 * sc, 8, 22), eyeMat); ring.position.y = 0.6 * sc; g.add(ring);
  } else if (style === 'bug') {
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
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32 * sc, 0.36 * sc, 0.22 * sc), bodyMat); torso.position.y = 0.36 * sc; g.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22 * sc, 0.2 * sc, 0.24 * sc), bodyMat); head.position.set(0, 0.62 * sc, 0.04 * sc); g.add(head);
    [-0.08, 0.08].forEach((ex) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05 * sc, 0.14 * sc, 4), darkMat); ear.position.set(ex * sc, 0.78 * sc, 0); g.add(ear); });
  }

  if (isFlyer && style !== 'tech' && unitId !== 'star_dreadnought') {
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

// 3D VEXARION EMPIRE INVADER WARSHIP
function buildEmpireShipMesh() {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3, metalness: 0.85 });
  const redGlow = new THREE.MeshStandardMaterial({ color: 0xff1e42, emissive: 0xff1e42, emissiveIntensity: 1.8 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 5), hullMat); body.rotation.x = Math.PI / 2; g.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 6, 18), redGlow); ring.rotation.x = Math.PI / 2; g.add(ring);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), redGlow); core.position.y = 0.25; g.add(core);
  return g;
}
export function openHivePlanet(container, onExitToSpace, planetId = 'xylar', onMainReward = null) {
  disposeHivePlanet();
  const p = getPlanetDef(planetId);
  const isJoint = !!p.isJoint;
  const maxCore = isJoint ? 6 : 5;
  const coreCosts = isJoint ? JOINT_CORE_UPGRADE_COSTS : CORE_UPGRADE_COSTS;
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
  resBadge.style.cssText = `pointer-events:auto;background:rgba(7,15,24,0.92);border:1px solid ${p.accent};border-radius:10px;padding:6px 9px;font-size:10.5px;font-weight:900;color:#f8fafc;line-height:1.35;`;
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

  // FLASHING VEXARION EMPIRE INVASION ALERT BANNER
  const attackBar = document.createElement('div');
  attackBar.style.cssText = 'position:absolute;top:62px;left:8px;right:8px;z-index:8;display:none;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,rgba(159,18,57,0.96),rgba(127,29,29,0.96));border:2px solid #fb7185;border-radius:10px;padding:7px 10px;font-size:11px;font-weight:900;color:#fff;box-shadow:0 4px 18px rgba(244,63,94,0.6);';
  const attackText = document.createElement('div');
  const attackFightBtn = document.createElement('button');
  attackFightBtn.className = 'act-btn';
  attackFightBtn.style.cssText = 'background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;padding:6px 10px;font-size:11px;flex-shrink:0;';
  attackFightBtn.textContent = '⚔️ Defend!';
  attackBar.append(attackText, attackFightBtn);
  wrap.appendChild(attackBar);

  const queueBar = document.createElement('div');
  queueBar.style.cssText = 'position:absolute;top:62px;left:8px;right:8px;z-index:5;pointer-events:none;display:none;background:rgba(15,23,42,0.88);border:1px solid #f59e0b;border-radius:9px;padding:5px 9px;font-size:11px;font-weight:800;color:#fde047;';
  wrap.appendChild(queueBar);

  const toast = document.createElement('div');
  toast.style.cssText = `position:absolute;top:114px;left:50%;transform:translateX(-50%);z-index:12;background:rgba(15,23,42,0.96);border:1.5px solid ${p.accent};color:#fff;border-radius:10px;padding:7px 12px;font-size:11.5px;font-weight:900;opacity:0;pointer-events:none;transition:opacity 0.25s;max-width:92%;text-align:center;`;
  wrap.appendChild(toast);
  let toastT = null;
  const showToast = (msg, dur = 3000) => { toast.textContent = msg; toast.style.opacity = '1'; clearTimeout(toastT); toastT = setTimeout(() => { toast.style.opacity = '0'; }, dur); };

  // BATTLE REPORT / OVERRUN MODAL
  const battleModal = document.createElement('div');
  battleModal.style.cssText = 'position:absolute;inset:0;z-index:15;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,0.84);';
  wrap.appendChild(battleModal);
  const showBattleModal = (title, col, htmlBody) => {
    battleModal.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = `width:100%;max-width:360px;background:#0f172a;border:2px solid ${col};border-radius:16px;padding:16px;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,0.75);`;
    box.innerHTML = `<div style="font-size:17px;font-weight:900;color:${col};margin-bottom:8px;">${title}</div><div style="font-size:12px;color:#e2e8f0;line-height:1.45;margin-bottom:14px;">${htmlBody}</div>`;
    const ok = document.createElement('button'); ok.className = 'act-btn'; ok.style.cssText = 'width:100%;padding:11px;font-size:13px;'; ok.textContent = 'Continue';
    ok.addEventListener('click', () => { battleModal.style.display = 'none'; });
    box.appendChild(ok); battleModal.appendChild(box); battleModal.style.display = 'flex';
  };

  const botBar = document.createElement('div');
  botBar.style.cssText = `position:absolute;bottom:8px;left:8px;right:8px;z-index:6;display:grid;grid-template-columns:repeat(${isJoint ? 5 : 4},1fr);gap:5px;`;
  const mkNav = (txt, grad, col = '#03150e') => { const b = document.createElement('button'); b.className = 'act-btn'; b.style.cssText = `padding:9px 3px;font-size:10.5px;background:${grad};color:${col};`; b.textContent = txt; return b; };
  const btnBuild = mkNav('🏗️ Build', `linear-gradient(180deg,${p.accent},#0f766e)`);
  const btnUnits = mkNav(`${p.icon} ${p.unitWord}`, 'linear-gradient(180deg,#fde047,#f59e0b)');
  const btnRes = mkNav('🧬 Tech', 'linear-gradient(180deg,#38bdf8,#0284c7)', '#031520');
  const btnDef = mkNav('🛡️ War', 'linear-gradient(180deg,#fb7185,#e11d48)', '#fff');
  botBar.append(btnBuild, btnUnits, btnRes, btnDef);
  let btnEmpire = null;
  if (isJoint) {
    btnEmpire = mkNav('☠️ Attack', 'linear-gradient(180deg,#c084fc,#7e22ce)', '#fff');
    botBar.appendChild(btnEmpire);
  }
  wrap.appendChild(botBar);

  const drawer = document.createElement('div');
  drawer.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:75%;z-index:9;display:none;flex-direction:column;background:rgba(7,15,22,0.97);border-top:2px solid ${p.accent};border-radius:16px 16px 0 0;padding:10px;`;
  const dHead = document.createElement('div'); dHead.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;';
  const dTitle = document.createElement('strong'); dTitle.style.cssText = `font-size:13.5px;color:${p.accent};`;
  const dClose = mkBtn('✕'); dClose.addEventListener('click', () => { drawer.style.display = 'none'; activeDrawer = null; });
  dHead.append(dTitle, dClose);
  const dBody = document.createElement('div'); dBody.style.cssText = 'display:flex;flex-direction:column;gap:7px;overflow-y:auto;flex:1;padding-bottom:10px;';
  drawer.append(dHead, dBody); wrap.appendChild(drawer); container.appendChild(wrap);

  let activeDrawer = null;

  // === THREE.JS PLANET SCENE ===
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(p.bgHex);
  scene.fog = new THREE.FogExp2(p.bgHex, isJoint ? 0.0085 : 0.015);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 240);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  planetRenderer = renderer;

  const resize = () => { const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || 460; camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); renderer.setSize(w, h, false); };
  resize();

  scene.add(new THREE.HemisphereLight(p.skyHex, 0x1e293b, 1.2));
  const sun = new THREE.DirectionalLight(0xfef9c3, 1.9); sun.position.set(22, 34, 16); sun.castShadow = true;
  const sLim = isJoint ? 30 : 18;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -sLim; sun.shadow.camera.right = sLim; sun.shadow.camera.top = sLim; sun.shadow.camera.bottom = -sLim;
  scene.add(sun);

  const gCanvas = document.createElement('canvas'); gCanvas.width = 512; gCanvas.height = 512;
  const gCtx = gCanvas.getContext('2d');
  if (isJoint) {
    // 4 FUSED BIOME QUADRANTS ON MASSIVE CONCORDIA PRIME!
    gCtx.fillStyle = '#1b3b2b'; gCtx.fillRect(0, 0, 256, 256); // NW Xylar
    gCtx.fillStyle = '#245338'; gCtx.fillRect(256, 0, 256, 256); // NE Terra
    gCtx.fillStyle = '#1e1b4b'; gCtx.fillRect(256, 256, 256, 256); // SE Aetherion
    gCtx.fillStyle = '#4a3219'; gCtx.fillRect(0, 256, 256, 256); // SW Feralia
    const cols = ['rgba(163,230,53,0.28)', 'rgba(56,189,248,0.26)', 'rgba(232,121,249,0.26)', 'rgba(251,146,60,0.28)'];
    for (let i = 0; i < 650; i++) {
      gCtx.fillStyle = cols[i % 4];
      gCtx.beginPath(); gCtx.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 8, 0, Math.PI * 2); gCtx.fill();
    }
    // Golden Central Alliance Plaza Ring
    gCtx.strokeStyle = 'rgba(253,224,71,0.55)'; gCtx.lineWidth = 8;
    gCtx.beginPath(); gCtx.arc(256, 256, 90, 0, Math.PI * 2); gCtx.stroke();
  } else {
    gCtx.fillStyle = p.groundHex; gCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) {
      gCtx.fillStyle = Math.random() < 0.5 ? p.dot1 : p.dot2;
      gCtx.beginPath(); gCtx.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 9, 0, Math.PI * 2); gCtx.fill();
    }
  }
  const gTex = new THREE.CanvasTexture(gCanvas);
  if (!isJoint) { gTex.wrapS = gTex.wrapT = THREE.RepeatWrapping; gTex.repeat.set(4, 4); }
  const planetRad = isJoint ? 28.0 : 15.5;
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(planetRad, planetRad + 1.2, 1.0, 48), new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.85 }));
  ground.position.y = -0.5; ground.receiveShadow = true; scene.add(ground);

  const skyRing = new THREE.Mesh(new THREE.TorusGeometry(isJoint ? 44 : 26, isJoint ? 0.42 : 0.25, 8, 72), new THREE.MeshBasicMaterial({ color: p.skyHex, transparent: true, opacity: 0.4 }));
  skyRing.rotation.set(Math.PI / 2.6, 0.3, 0); skyRing.position.y = isJoint ? 10 : 6; scene.add(skyRing);
  if (isJoint) {
    const skyRing2 = new THREE.Mesh(new THREE.TorusGeometry(50, 0.28, 8, 72), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.32 }));
    skyRing2.rotation.set(Math.PI / 2.2, -0.4, 0); skyRing2.position.y = 12; scene.add(skyRing2);
    const moon2 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 16), new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xe879f9, emissiveIntensity: 0.5 }));
    moon2.position.set(34, 24, -36); scene.add(moon2);
  }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(isJoint ? 4.2 : 2.6, 16, 16), new THREE.MeshStandardMaterial({ color: p.moonHex, emissive: p.moonHex, emissiveIntensity: 0.45 }));
  moon.position.set(isJoint ? -34 : -22, isJoint ? 26 : 18, isJoint ? -38 : -24); scene.add(moon);

  const treePositions = isJoint
    ? [[-21, -7], [-22, 3], [-19, 13], [-12, 20], [-4, 23], [-22, -14], [-14, -20], [-6, -23], [-18, 17], [-24, -2], [-9, 22], [-17, -16]]
    : [[-11.2, -3.5], [-10.5, 4.8], [-12.0, 0.8], [-8.8, 9.6], [-4.5, 11.4], [-11.4, -7.8], [-6.8, -10.8]];
  const rockPositions = isJoint
    ? [[21, -7], [22, 3], [19, 13], [12, 20], [4, 23], [22, -14], [14, -20], [6, -23], [18, 17], [24, -2], [9, 22], [17, -16]]
    : [[11.2, -3.2], [10.8, 4.5], [12.1, 0.6], [8.6, 9.5], [4.2, 11.2], [11.0, -7.8], [6.6, -10.6]];

  const resourceGroup = new THREE.Group(); scene.add(resourceGroup);
  const clickTargets = [];

  treePositions.forEach(([tx, tz], idx) => {
    const tr = new THREE.Group(); tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.7, 7), new THREE.MeshStandardMaterial({ color: p.treeTrunk, roughness: 0.85 })); trunk.position.y = 0.85; trunk.castShadow = true;
    const cap1 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.3, 7), new THREE.MeshStandardMaterial({ color: isJoint ? (idx % 2 ? 0x65a30d : 0x16a34a) : p.treeTop, emissive: p.treeTop, emissiveIntensity: 0.25 })); cap1.position.y = 1.9; cap1.castShadow = true;
    const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshStandardMaterial({ color: p.treeGlow, emissive: p.treeGlow, emissiveIntensity: 0.55 })); cap2.position.y = 2.5;
    tr.add(trunk, cap1, cap2); tr.userData = { type: 'tree', idx };
    resourceGroup.add(tr); clickTargets.push(tr);
  });

  rockPositions.forEach(([rx, rz], idx) => {
    const rk = new THREE.Group(); rk.position.set(rx, 0, rz);
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), new THREE.MeshStandardMaterial({ color: p.rockBase, roughness: 0.8 })); base.position.y = 0.48; base.scale.set(1.15, 0.82, 1.0); base.castShadow = true;
    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({ color: isJoint ? (idx % 2 ? 0x00e5ff : 0xe879f9) : p.rockGlow, emissive: p.rockGlow, emissiveIntensity: 0.75 })); crys.position.set(0.22, 1.0, 0.1);
    rk.add(base, crys); rk.userData = { type: 'rock', idx };
    resourceGroup.add(rk); clickTargets.push(rk);
  });

  const structuresGroup = new THREE.Group(); scene.add(structuresGroup);
  const agentsGroup = new THREE.Group(); scene.add(agentsGroup);
  const invadersGroup = new THREE.Group(); scene.add(invadersGroup);
  const invaderShips = [];
  const fxParts = [], pGeo = new THREE.OctahedronGeometry(0.16, 0);
  const burst3D = (x, y, z, hex = p.skyHex, count = 14) => {
    const mat = new THREE.MeshBasicMaterial({ color: hex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(pGeo, mat); m.position.set(x, y + 0.5, z); scene.add(m);
      fxParts.push({ m, vx: (Math.random() - 0.5) * 0.16, vy: 0.12 + Math.random() * 0.14, vz: (Math.random() - 0.5) * 0.16, life: 38 });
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
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.1, transparent: true, opacity: 0.82 }));
        egg.position.y = 0.7; egg.scale.set(0.95, 1.25, 0.95); egg.name = 'pulse';
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; ring.name = 'spinYFast';
        coc.add(egg, ring); coc.userData = { type: 'struct', id: s.id };
        structuresGroup.add(coc); structClickables.push(coc);
      } else if (canUnlock(s)) {
        const pad = new THREE.Group(); pad.position.set(bx, 0, bz);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: p.skyHex, side: THREE.DoubleSide })); ring.position.y = 0.06;
        const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: p.skyHex, emissive: p.skyHex, emissiveIntensity: 1.2 })); marker.position.y = 0.56; marker.name = 'bob';
        pad.add(ring, marker); pad.userData = { type: 'struct', id: s.id };
        structuresGroup.add(pad); structClickables.push(pad);
      }
    }
  }

  const agents = [];
  function syncAgents() {
    while (agentsGroup.children.length) agentsGroup.remove(agentsGroup.children[0]);
    agents.length = 0;
    const maxVisG = isJoint ? 16 : 12;
    const woodA = Math.min(maxVisG, st.assign.wood || 0), stoneA = Math.min(maxVisG, st.assign.stone || 0);
    const idleG = Math.min(6, Math.max(0, (st.units.gatherer || 0) - (st.assign.wood || 0) - (st.assign.stone || 0)));
    const spawn = (unitId, role, idx) => {
      const uDef = units.find((x) => x.id === unitId);
      const stStyle = uDef?.style || p.agentStyle;
      const mesh = buildAgentMesh(unitId, uDef ? uDef.color : p.skyHex, stStyle);
      const ang = Math.random() * Math.PI * 2;
      const isAir = unitId === 'scout' || unitId === 'ranged' || unitId === 'elite' || unitId === 'aether_cruiser' || unitId === 'hybrid_archon' || unitId === 'star_dreadnought' || stStyle === 'tech';
      mesh.position.set(Math.cos(ang) * (isJoint ? 3.8 : 2.2), isAir ? (unitId === 'star_dreadnought' ? 3.2 : 0.95) : 0.02, Math.sin(ang) * (isJoint ? 3.8 : 2.2));
      agentsGroup.add(mesh);
      const resArr = role === 'wood' ? treePositions : rockPositions;
      const tPos = resArr[idx % resArr.length];
      agents.push({
        mesh, unitId, role, state: 'to_res', tx: tPos[0], tz: tPos[1], harvestTimer: 0, patrolAng: ang,
        patrolRad: unitId === 'scout' ? (isJoint ? 20 : 10.5) : unitId === 'star_dreadnought' ? 14 : (isJoint ? 8.5 + Math.random() * 8 : 4.5 + Math.random() * 4),
        speed: unitId === 'scout' ? 4.2 : unitId === 'star_dreadnought' ? 2.2 : unitId === 'titan' || unitId === 'alliance_titan' ? 1.5 : 2.6
      });
    };
    for (let i = 0; i < woodA; i++) spawn('gatherer', 'wood', i);
    for (let i = 0; i < stoneA; i++) spawn('gatherer', 'stone', i);
    for (let i = 0; i < idleG; i++) spawn('gatherer', 'idle', i);
    for (const u of units) {
      if (u.id === 'gatherer') continue;
      for (let i = 0; i < Math.min(8, st.units[u.id] || 0); i++) spawn(u.id, u.id, i);
    }
  }

  function syncInvaders() {
    while (invadersGroup.children.length) invadersGroup.remove(invadersGroup.children[0]);
    invaderShips.length = 0;
    const war = getWarState(), atk = war.attacks[p.id];
    if (!atk) return;
    const count = isJoint ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const ship = buildEmpireShipMesh();
      const ang = (i / count) * Math.PI * 2;
      const rad = isJoint ? 18 + (i % 2) * 4 : 10.5 + (i % 2) * 2.5;
      ship.position.set(Math.cos(ang) * rad, 4.2 + (i % 3) * 1.1, Math.sin(ang) * rad);
      invadersGroup.add(ship);
      invaderShips.push({ mesh: ship, ang, rad, yBase: ship.position.y, sp: 0.45 + (i % 3) * 0.12 });
    }
  }

  // === RESOLVE VEXARION EMPIRE INVASION (WIN WITH CASUALTIES OR OVERRUN & RESET BASE!) ===
  function resolveEmpireDefense(forcedByTimer = false) {
    const war = getWarState();
    const attack = war.attacks[p.id];
    if (!attack) return;
    const c = getCapsAndBonuses(p.id, st);
    const myScore = c.atk * 1.05 + c.def;
    const enemyScore = attack.atk + attack.def * 0.95;

    delete war.attacks[p.id];
    war.nextAttackAfterMs[p.id] = Date.now() + 70000 + Math.random() * 50000;

    if (myScore >= enemyScore) {
      // VICTORY — compute unit casualties based on Empire ATK vs Colony DEF!
      const threatRatio = Math.max(0, (attack.atk - c.structDef * 0.55) / Math.max(30, c.def + c.atk * 0.45));
      const lossRatio = Math.min(0.42, threatRatio * 0.45 * c.casualtyMult);
      const cas = applyUnitCasualties(p.id, st, lossRatio);
      st.raidsRepelled = (st.raidsRepelled || 0) + 1;
      war.battlesWon++;
      war.totalUnitsLost += cas.totalLost;
      const wGain = Math.round((isJoint ? 260 : 75) + st.raidsRepelled * (isJoint ? 120 : 45));
      const sGain = Math.round((isJoint ? 240 : 65) + st.raidsRepelled * (isJoint ? 110 : 40));
      addRes(wGain, sGain);
      savePState(p.id, st); saveWarState(war);
      sfx.jackpot(); burst3D(0, 2.5, 0, 0x00ff9d, 30);
      syncAgents(); syncInvaders(); updateHud(); refreshDrawer();
      const lossTxt = cas.totalLost > 0
        ? `<div style="color:#fb7185;margin-top:6px;">💀 Units Lost (${cas.totalLost}): ${cas.losses.map((l) => `${l.count}× ${l.name}`).join(', ')}<br><span style="color:#94a3b8;">Population freed — train replacements anytime!</span></div>`
        : '<div style="color:#34d399;margin-top:6px;">✨ Zero casualties! Your defenses held strong!</div>';
      showBattleModal(`🛡️ ${attack.enemyName} Repelled!`, '#34d399',
        `Your Colony (<strong>⚔️${c.atk} / 🛡️${c.def}</strong>) defeated the Vexarion fleet (<strong>⚔️${attack.atk} / 🛡️${attack.def}</strong>)!<br><strong style="color:#fde047;">War Spoils: +${wGain}🪵 Wood · +${sGain}🪨 Stone</strong>${lossTxt}`);
    } else {
      // ☠️ OVERRUN — BASE DESTROYED AND MUST START OVER!
      const prevUnits = Object.values(st.units).reduce((a, b) => a + b, 0);
      war.planetsOverrun++;
      war.totalUnitsLost += prevUnits;
      war.nextAttackAfterMs[p.id] = Date.now() + 90000;
      const fresh = defaultState(isJoint);
      fresh.colonized = true;
      Object.keys(fresh).forEach((k) => { st[k] = fresh[k]; });
      savePState(p.id, st); saveWarState(war);
      sfx.rockBreak(); burst3D(0, 2.5, 0, 0xff1e42, 42);
      syncStructures(); syncAgents(); syncInvaders(); updateHud(); refreshDrawer();
      showBattleModal(`☠️ ${p.name} OVERRUN!`, '#ff4d6d',
        `${forcedByTimer ? 'You did not repel the invasion in time! ' : ''}The <strong>${attack.enemyName}</strong> (⚔️${attack.atk} / 🛡️${attack.def}) crushed your defenses (⚔️${c.atk} / 🛡️${c.def}).<br><br><strong style="color:#fde047;">Your base was destroyed and must start over from scratch!</strong><br><span style="color:#94a3b8;">Rebuild your ${p.coreName}, defenses, and combat units to hold off the ${EMPIRE_NAME}.</span>`);
    }
  }

  // === LAUNCH OFFENSIVE ASSAULT ON THE VEXARION EMPIRE FROM CONCORDIA PRIME! ===
  function launchEmpireAssault() {
    if (!isJoint) return;
    const war = getWarState();
    const stageIdx = war.empireStage || 0;
    const isRemnant = stageIdx >= EMPIRE_STRONGHOLDS.length;
    const remLv = stageIdx - EMPIRE_STRONGHOLDS.length + 1;
    const target = isRemnant
      ? {
          name: `☠️ Vexarion Remnant Armada #${remLv}`,
          atk: 5800 + remLv * 1400, def: 5400 + remLv * 1300,
          costW: 4500, costS: 4500, rewW: 12000, rewS: 12000, gold: 1500000 + remLv * 500000, dia: 150 + remLv * 40
        }
      : EMPIRE_STRONGHOLDS[stageIdx];

    if (st.wood < target.costW || st.stone < target.costS) { showToast('❌ Need more Wood & Stone to fuel the Assault Fleet!'); return; }
    const c = getCapsAndBonuses(p.id, st);
    if (c.unitAtk <= 0) { showToast('❌ Deploy combat units before launching an Empire Assault!'); return; }

    st.wood -= target.costW; st.stone -= target.costS;
    const myPower = c.unitAtk * 1.15 + c.unitDef * 0.9;
    const empPower = target.atk * 0.95 + target.def;

    if (myPower >= empPower) {
      // STRONGHOLD CONQUERED!
      const lossRatio = Math.min(0.45, Math.max(0.05, (target.atk / Math.max(100, c.unitDef * 1.3 + c.unitAtk * 0.6)) * 0.42 * c.casualtyMult));
      const cas = applyUnitCasualties(p.id, st, lossRatio);
      war.empireStage = stageIdx + 1;
      war.empireVictories++;
      war.battlesWon++;
      war.totalUnitsLost += cas.totalLost;
      addRes(target.rewW, target.rewS);
      savePState(p.id, st); saveWarState(war);
      if (onMainReward) onMainReward(target.gold, target.dia);
      sfx.jackpot(); burst3D(0, 4, 0, 0xfde047, 45);
      syncAgents(); updateHud(); refreshDrawer();
      const lossTxt = cas.totalLost > 0
        ? `<div style="color:#fb7185;margin-top:6px;">💀 Assault Casualties (${cas.totalLost}): ${cas.losses.map((l) => `${l.count}× ${l.name}`).join(', ')}</div>`
        : '<div style="color:#34d399;margin-top:6px;">✨ Flawless Victory! Zero ships lost!</div>';
      const capMsg = stageIdx === EMPIRE_STRONGHOLDS.length - 1
        ? '<div style="color:#fde047;font-weight:900;margin-top:8px;">🏆 OVERLORD VEXAR DEFEATED! THE VEXARION EMPIRE IS SHATTERED!</div>' : '';
      showBattleModal(`🚀 ${target.name} CONQUERED!`, '#fde047',
        `Your Grand Alliance Army (<strong>⚔️${c.unitAtk} / 🛡️${c.unitDef}</strong>) obliterated the Empire Stronghold (<strong>⚔️${target.atk} / 🛡️${target.def}</strong>)!<br><br><strong style="color:#34d399;">Rewards: +${target.rewW}🪵 +${target.rewS}🪨 · +${target.gold.toLocaleString()}g · +💎${target.dia}</strong>${lossTxt}${capMsg}`);
    } else {
      // ASSAULT REPULSED (Heavy unit casualties, base survives!)
      const lossRatio = Math.min(0.65, 0.35 * c.casualtyMult + 0.15);
      const cas = applyUnitCasualties(p.id, st, lossRatio);
      war.totalUnitsLost += cas.totalLost;
      savePState(p.id, st); saveWarState(war);
      sfx.rockBreak(); burst3D(0, 3, 0, 0xff1e42, 30);
      syncAgents(); updateHud(); refreshDrawer();
      const lossTxt = cas.totalLost > 0
        ? `<div style="color:#fb7185;margin-top:6px;">💀 Fleet Casualties (${cas.totalLost}): ${cas.losses.map((l) => `${l.count}× ${l.name}`).join(', ')}</div>` : '';
      showBattleModal(`💥 Assault Repulsed!`, '#fb7185',
        `Your Assault Fleet (<strong>⚔️${c.unitAtk} / 🛡️${c.unitDef}</strong>) was pushed back by <strong>${target.name}</strong> (⚔️${target.atk} / 🛡️${target.def}).${lossTxt}<br><span style="color:#94a3b8;">Train more Dreadnoughts & Colossus units and strike again!</span>`);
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
    const nextLv = st.coreLevel + 1, up = coreCosts[nextLv];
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

  function triggerManualSkirmish() {
    const war = getWarState();
    if (!war.attacks[p.id]) {
      war.attacks[p.id] = makeEmpireAttackFor(p.id, st, war);
      saveWarState(war);
      syncInvaders();
    }
    resolveEmpireDefense(false);
  }

  attackFightBtn.addEventListener('click', () => resolveEmpireDefense(false));

  function updateHud() {
    const c = getCapsAndBonuses(p.id, st), builtN = structs.filter((s) => st.built[s.id] > 0).length;
    resBadge.innerHTML = `${p.icon} ${p.name} · Core Lv ${st.coreLevel}/${maxCore} (${builtN}/${structs.length})<br>🪵 ${Math.floor(st.wood)}/${c.woodCap} · 🪨 ${Math.floor(st.stone)}/${c.stoneCap} · 👥 ${c.popUsed}/${c.popCap}<br>⚔️ ATK ${c.atk} · 🛡️ DEF ${c.def}`;

    const war = getWarState(), atk = war.attacks[p.id], now = Date.now();
    if (atk) {
      const rem = Math.max(0, Math.ceil((atk.deadlineMs - now) / 1000));
      attackBar.style.display = 'flex';
      attackText.innerHTML = `⚠️ ${atk.enemyName} ATTACKING! (⚔️${atk.atk}/🛡️${atk.def}) · ⏱️ ${rem}s`;
      queueBar.style.top = '112px';
    } else {
      attackBar.style.display = 'none';
      queueBar.style.top = '66px';
    }

    const parts = [];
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
      const builtN = structs.filter((s) => st.built[s.id] > 0).length;
      dTitle.textContent = `🏗️ ${p.name} Structures (${builtN}/${structs.length} · Strict Order)`;
      if (st.coreLevel >= 1 && st.coreLevel < maxCore) {
        const nextLv = st.coreLevel + 1, up = coreCosts[nextLv], dur = Math.max(5, Math.round(up.timeSec / c.buildSpeedMult));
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
      dTitle.textContent = `${p.icon} ${p.race} (${c.popUsed}/${c.popCap} Pop · ⚔️${c.unitAtk}/🛡️${c.unitDef})`;
      const gTotal = st.units.gatherer || 0, gIdle = Math.max(0, gTotal - (st.assign.wood || 0) - (st.assign.stone || 0));
      const aCard = document.createElement('div'); aCard.className = 'card'; aCard.style.cssText = `flex-direction:column;align-items:stretch;border-color:${p.accent};`;
      aCard.innerHTML = `<div style="font-size:13px;font-weight:900;color:${p.accent};">Auto-Gatherer Assignment (Total: ${gTotal} · Idle: ${gIdle})</div><div class="sub">Killed units free up Population so you can always train replacements!</div>`;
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
        card.innerHTML = `<div><strong>${u.name}</strong> <span style="color:#38bdf8;">Owned: ${st.units[u.id] || 0}</span><div class="sub" style="color:#fb7185;font-weight:800;">⚔️ ATK ${u.atk} · 🛡️ DEF ${u.def} · 👥 Pop ${u.pop}</div><div class="sub">${u.desc}</div><div class="sub" style="color:${unlocked ? '#fde047' : '#fb7185'};">${unlocked ? `🪵${u.wood} · 🪨${u.stone} · ⏱️${fmtSec(dur)}` : `🔒 Build ${reqS} first`}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn'; b.textContent = unlocked ? p.trainVerb : 'Locked';
        b.disabled = !unlocked || c.popUsed + u.pop > c.popCap || st.wood < u.wood || st.stone < u.stone;
        b.addEventListener('click', () => startTrain(u)); card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'research') {
      dTitle.textContent = `🧬 ${p.race} Research (Tier ${c.researchTier}/${isJoint ? 3 : 2})`;
      for (const r of researches) {
        const done = st.research.includes(r.id), running = st.researchQueue?.id === r.id, unlocked = c.researchTier >= r.tier;
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = `<div><strong>${r.name}</strong> <span style="color:${done ? '#34d399' : '#38bdf8'};">${done ? 'DONE ✓' : running ? `⏱️ ${fmtSec((st.researchQueue.endMs - now) / 1000)}` : `Tier ${r.tier}`}</span><div class="sub">${r.desc}</div><div class="sub" style="color:#fde047;">🪵${r.wood} · 🪨${r.stone} · ⏱️${fmtSec(r.timeSec)}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn'; b.textContent = done ? 'Done ✓' : running ? 'Active...' : unlocked ? 'Research' : `Tier ${r.tier}`;
        b.disabled = done || running || !unlocked || !!st.researchQueue || st.wood < r.wood || st.stone < r.stone;
        b.addEventListener('click', () => startResearch(r)); card.appendChild(b); dBody.appendChild(card);
      }
    } else if (activeDrawer === 'defense') {
      const war = getWarState(), atk = war.attacks[p.id];
      dTitle.textContent = `🛡️ War vs ${EMPIRE_NAME}`;
      const statCard = document.createElement('div'); statCard.className = 'card'; statCard.style.borderColor = '#38bdf8';
      statCard.innerHTML = `<div><strong style="color:#38bdf8;">Colony Military Power</strong><div class="sub">Total: <strong style="color:#fb7185;">⚔️ ${c.atk} ATK</strong> · <strong style="color:#34d399;">🛡️ ${c.def} DEF</strong> (Units: ⚔️${c.unitAtk}/🛡️${c.unitDef} · Turrets: ⚔️${c.structAtk}/🛡️${c.structDef})</div><div class="sub" style="color:#fde047;">Galactic Record: ${war.battlesWon} Wins · ${war.totalUnitsLost} Units KIA · ${war.planetsOverrun} Overruns</div></div>`;
      dBody.appendChild(statCard);

      const card = document.createElement('div'); card.className = 'card';
      card.style.borderColor = atk ? '#ff4d6d' : '#a3e635';
      if (atk) {
        const rem = Math.max(0, Math.ceil((atk.deadlineMs - now) / 1000));
        card.innerHTML = `<div><strong style="color:#ff4d6d;">⚠️ UNDER ATTACK: ${atk.enemyName}</strong><div class="sub">Enemy Fleet: <strong style="color:#fb7185;">⚔️ ${atk.atk} ATK · 🛡️ ${atk.def} DEF</strong> · ⏱️ ${rem}s left!</div><div class="sub" style="color:#fde047;">⚠️ If overrun, your ${p.name} base is destroyed and must start over!</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn'; b.style.cssText = 'background:linear-gradient(180deg,#ff4d6d,#be123c);color:#fff;'; b.textContent = '⚔️ Defend Now!';
        b.addEventListener('click', () => resolveEmpireDefense(false)); card.appendChild(b);
      } else {
        const shieldRem = st.coreLevel >= 1 && st.coreBuiltAtMs ? Math.max(0, Math.ceil((st.coreBuiltAtMs + EMPIRE_SHIELD_MS - now) / 1000)) : 0;
        if (shieldRem > 0) {
          card.style.borderColor = '#38bdf8';
          card.innerHTML = `<div><strong style="color:#38bdf8;">🛡️ New Colony Peace Shield: ${fmtSec(shieldRem)}</strong><div class="sub">The <strong>${EMPIRE_NAME}</strong> cannot randomly attack this base for 30 minutes after building the ${p.coreName}. Build up defenses & troops!</div></div>`;
        } else {
          card.innerHTML = `<div><strong style="color:#34d399;">✅ Perimeter Clear (Empire Scouts Nearby)</strong><div class="sub">The <strong>${EMPIRE_NAME}</strong> randomly attacks colonized planets. Keep defenses & combat units ready or intercept a patrol now for War Spoils!</div></div>`;
        }
        const b = document.createElement('button'); b.className = 'act-btn'; b.style.cssText = 'background:linear-gradient(180deg,#fb7185,#e11d48);color:#fff;'; b.textContent = '⚔️ Intercept';
        b.disabled = st.coreLevel < 1;
        b.addEventListener('click', triggerManualSkirmish); card.appendChild(b);
      }
      dBody.appendChild(card);

      const tip = document.createElement('div'); tip.className = 'card';
      tip.innerHTML = '<div><strong>💡 Manual Harvesting</strong><div class="sub">Tap any <strong>Tree</strong> on the left for Wood or any <strong>Rock</strong> on the right for Stone!</div></div>';
      dBody.appendChild(tip);
    } else if (activeDrawer === 'empire' && isJoint) {
      const war = getWarState(), stageIdx = war.empireStage || 0;
      dTitle.textContent = `☠️ Attack ${EMPIRE_NAME} (${Math.min(stageIdx, EMPIRE_STRONGHOLDS.length)}/${EMPIRE_STRONGHOLDS.length} Conquered)`;
      const armyCard = document.createElement('div'); armyCard.className = 'card'; armyCard.style.borderColor = '#fde047';
      armyCard.innerHTML = `<div><strong style="color:#fde047;">🌟 Grand Alliance Assault Force</strong><div class="sub">Deployable Army: <strong style="color:#fb7185;">⚔️ ${c.unitAtk} ATK</strong> · <strong style="color:#34d399;">🛡️ ${c.unitDef} DEF</strong></div><div class="sub">Each conquered Stronghold permanently weakens Vexarion attacks on all 4 home planets and awards Gold & 💎!</div></div>`;
      dBody.appendChild(armyCard);

      EMPIRE_STRONGHOLDS.forEach((es, idx) => {
        const conquered = idx < stageIdx, isNext = idx === stageIdx;
        const card = document.createElement('div'); card.className = 'card';
        if (isNext) card.style.borderColor = '#c084fc';
        card.innerHTML = `<div><strong>${idx + 1}. ${es.name}</strong> ${conquered ? '<span style="color:#34d399;">CONQUERED ✓</span>' : isNext ? '<span style="color:#c084fc;">ACTIVE TARGET</span>' : '<span style="color:#94a3b8;">🔒 Locked</span>'}<div class="sub">${es.desc}</div><div class="sub" style="color:#fb7185;">Enemy: ⚔️ ${es.atk} ATK · 🛡️ ${es.def} DEF</div><div class="sub" style="color:#fde047;">Fuel: 🪵${es.costW} 🪨${es.costS} · Reward: +${es.gold.toLocaleString()}g +💎${es.dia}</div></div>`;
        const b = document.createElement('button'); b.className = 'act-btn';
        if (isNext) b.style.cssText = 'background:linear-gradient(180deg,#c084fc,#7e22ce);color:#fff;';
        b.textContent = conquered ? 'Cleared ✓' : isNext ? '🚀 Attack!' : 'Locked';
        b.disabled = !isNext || c.unitAtk <= 0 || st.wood < es.costW || st.stone < es.costS;
        b.addEventListener('click', launchEmpireAssault);
        card.appendChild(b); dBody.appendChild(card);
      });

      if (stageIdx >= EMPIRE_STRONGHOLDS.length) {
        const remLv = stageIdx - EMPIRE_STRONGHOLDS.length + 1;
        const rCard = document.createElement('div'); rCard.className = 'card'; rCard.style.borderColor = '#fde047';
        rCard.innerHTML = `<div><strong style="color:#fde047;">☠️ Vexarion Remnant Armada #${remLv}</strong><div class="sub">Enemy: ⚔️ ${5800 + remLv * 1400} ATK · 🛡️ ${5400 + remLv * 1300} DEF · Fuel: 🪵4500 🪨4500</div><div class="sub" style="color:#34d399;">Reward: +${(1500000 + remLv * 500000).toLocaleString()}g · +💎${150 + remLv * 40}</div></div>`;
        const rb = document.createElement('button'); rb.className = 'act-btn'; rb.style.cssText = 'background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;'; rb.textContent = '🚀 Attack!';
        rb.disabled = c.unitAtk <= 0 || st.wood < 4500 || st.stone < 4500;
        rb.addEventListener('click', launchEmpireAssault);
        rCard.appendChild(rb); dBody.appendChild(rCard);
      }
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
  if (btnEmpire) btnEmpire.addEventListener('click', () => toggleDrawer('empire'));

  const minDist = isJoint ? 15 : 10, maxDist = isJoint ? 56 : 34;
  let yaw = 0.4, pitch = 0.62, dist = isJoint ? 36 : 21.5, dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0, movedPx = 0, pinchDist = 0;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  zIn.addEventListener('click', () => { dist = Math.max(minDist, dist - 3.5); });
  zOut.addEventListener('click', () => { dist = Math.min(maxDist, dist + 3.5); });

  const handleTap = (cx, cy) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1; pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([...clickTargets, ...structClickables], true);
    if (!hits.length) return;
    let obj = hits[0].object; while (obj && !obj.userData?.type) obj = obj.parent;
    if (obj?.userData?.type === 'tree') {
      const amt = Math.round((isJoint ? 8 : 4) * getCapsAndBonuses(p.id, st).woodBoost);
      addRes(amt, 0); savePState(p.id, st); sfx.rockBreak(); burst3D(obj.position.x, 1.2, obj.position.z, p.treeTop, 10); showToast(`🪵 +${amt} Wood!`);
    } else if (obj?.userData?.type === 'rock') {
      const amt = Math.round((isJoint ? 8 : 4) * getCapsAndBonuses(p.id, st).stoneBoost);
      addRes(0, amt); savePState(p.id, st); sfx.veinBreak(); burst3D(obj.position.x, 0.8, obj.position.z, p.rockGlow, 10); showToast(`🪨 +${amt} Stone!`);
    } else if (obj?.userData?.type === 'struct') { sfx.coin(); toggleDrawer('build'); }
  };

  canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); dragging = false; } else if (e.touches[0]) { dragging = true; movedPx = 0; downX = lastX = e.touches[0].clientX; downY = lastY = e.touches[0].clientY; } }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinchDist > 0) dist = Math.max(minDist, Math.min(maxDist, dist - (d - pinchDist) * 0.055)); pinchDist = d; } else if (dragging && e.touches[0]) { const x = e.touches[0].clientX, y = e.touches[0].clientY; movedPx += Math.hypot(x - lastX, y - lastY); yaw -= (x - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (y - lastY) * 0.007)); lastX = x; lastY = y; } }, { passive: true });
  canvas.addEventListener('touchend', () => { if (dragging && movedPx < 10) handleTap(downX, downY); dragging = false; pinchDist = 0; });
  canvas.addEventListener('mousedown', (e) => { dragging = true; movedPx = 0; downX = lastX = e.clientX; downY = lastY = e.clientY; });
  window.addEventListener('mousemove', (e) => { if (!dragging) return; movedPx += Math.hypot(e.clientX - lastX, e.clientY - lastY); yaw -= (e.clientX - lastX) * 0.009; pitch = Math.max(0.28, Math.min(1.18, pitch + (e.clientY - lastY) * 0.007)); lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { if (dragging && movedPx < 8) handleTap(downX, downY); dragging = false; });

  syncStructures(); syncAgents(); syncInvaders(); updateHud();
  if (st.coreLevel === 0) showToast(`👑 Build the ${p.coreName} first! (Tap 🏗️ Build)`);

  let lastFrame = performance.now(), lastSec = 0, scoutTimer = 0, laserTimer = 0;
  function animate(now) {
    planetRaf = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now; const t = now * 0.001;
    const c = getCapsAndBonuses(p.id, st);
    if (c.passiveWood > 0 || c.passiveStone > 0) addRes(c.passiveWood * dt, c.passiveStone * dt);
    if ((st.units.scout || 0) > 0 && (scoutTimer += dt) >= 12) { scoutTimer = 0; addRes(st.units.scout * (isJoint ? 14 : 6), st.units.scout * (isJoint ? 14 : 6)); }

    // Animate orbiting Vexarion Empire Invaders
    if (invaderShips.length) {
      laserTimer += dt;
      for (const s of invaderShips) {
        s.ang += s.sp * dt;
        const nx = Math.cos(s.ang) * s.rad, nz = Math.sin(s.ang) * s.rad;
        s.mesh.position.set(nx, s.yBase + Math.sin(t * 3 + s.ang) * 0.45, nz);
        s.mesh.lookAt(0, 1.0, 0);
      }
      if (laserTimer >= 1.2) {
        laserTimer = 0;
        const sh = invaderShips[Math.floor(Math.random() * invaderShips.length)];
        burst3D(sh.mesh.position.x * 0.5, 1.4, sh.mesh.position.z * 0.5, 0xff1e42, 8);
      }
    }

    for (const a of agents) {
      const sp = a.speed * c.speedBoost * dt;
      const wL = a.mesh.getObjectByName('wingL'), wR = a.mesh.getObjectByName('wingR');
      if (wL && wR) { wL.rotation.z = Math.sin(t * 28) * 0.55; wR.rotation.z = -Math.sin(t * 28) * 0.55; }
      if (a.role === 'wood' || a.role === 'stone') {
        const cw = a.mesh.getObjectByName('cargoWood'), cs = a.mesh.getObjectByName('cargoStone');
        if (a.state === 'to_res') {
          if (cw) cw.visible = false; if (cs) cs.visible = false;
          const dx = a.tx - a.mesh.position.x, dz = a.tz - a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < 1.1) { a.state = 'harvest'; a.harvestTimer = 1.6; }
          else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        } else if (a.state === 'harvest') {
          a.harvestTimer -= dt * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
          if (a.harvestTimer <= 0) { a.state = 'to_base'; burst3D(a.mesh.position.x, 0.4, a.mesh.position.z, a.role === 'wood' ? p.treeTop : p.rockGlow, 4); }
        } else {
          if (cw) cw.visible = a.role === 'wood'; if (cs) cs.visible = a.role === 'stone';
          const dx = -a.mesh.position.x, dz = -a.mesh.position.z, d = Math.hypot(dx, dz);
          if (d < (isJoint ? 2.2 : 1.35)) {
            const maxV = isJoint ? 16 : 12;
            const scaleB = Math.max(1, (st.assign[a.role] || 1) / Math.min(maxV, Math.max(1, st.assign[a.role] || 1)));
            const haul = c.carryAmt * scaleB * (a.role === 'wood' ? c.woodBoost : c.stoneBoost);
            if (a.role === 'wood') addRes(haul, 0); else addRes(0, haul);
            a.state = 'to_res';
          } else { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        }
      } else if (a.role === 'builder' && st.buildQueue) {
        const tgt = structs.find((x) => x.id === st.buildQueue.id), bx = tgt ? tgt.pos[0] : 0, bz = tgt ? tgt.pos[1] : 0;
        const dx = bx - a.mesh.position.x, dz = bz - a.mesh.position.z, d = Math.hypot(dx, dz);
        if (d > 1.4) { a.mesh.position.x += (dx / d) * sp; a.mesh.position.z += (dz / d) * sp; a.mesh.rotation.y = Math.atan2(dx, dz); }
        else a.mesh.rotation.y += 0.08;
      } else {
        a.patrolAng += a.speed * (isJoint ? 0.14 : 0.22) * dt;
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
        else { st.built[q.id] = 1; if (q.id === 'core') { st.coreLevel = 1; st.coreBuiltAtMs = wn; } const s = structs.find((x) => x.id === q.id); if (s) burst3D(s.pos[0], 0.8, s.pos[1], p.skyHex, 24); showToast(q.id === 'core' ? `✅ Built ${s?.name}! 🛡️ 30m Empire Peace Shield active!` : `✅ Built ${s?.name || q.id}!`); }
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

      // Check for random Vexarion Empire invasions or active attack deadline!
      const triggered = tickGalacticWar(p.id);
      if (triggered === p.id) {
        sfx.rockBreak(); syncInvaders();
        showToast(`⚠️ RED ALERT! ${EMPIRE_NAME} is attacking ${p.name}!`, 4000);
      }
      const curAtk = getWarState().attacks[p.id];
      if (curAtk && wn >= curAtk.deadlineMs) {
        resolveEmpireDefense(true);
      }

      updateHud(); if (activeDrawer) refreshDrawer();
    }

    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(0, 1.0, 0); renderer.render(scene, camera);
  }
  planetRaf = requestAnimationFrame(animate);
}
