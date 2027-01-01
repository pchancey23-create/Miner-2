import { state, addGold, saveState } from './economy.js?v=21';
import { getPlanetSummary } from './hive_planet.js?v=4';
import { loadInfiniteMeta } from './infinite.js?v=5';
import { sfx, setBgmTheme } from './sfx.js?v=1';

const EMPIRE_SAVE_KEY = 'gem_miner_empire_end_v1';

// 15 MULTI-RACE STRIKE TEAM HEROES (Choose any 5 for battle!)
export const STRIKE_HEROES = [
  // 🪲 XYLAR PRIME (HIVE)
  {
    id: 'kaelthar', name: 'Kael\'Thar', title: 'Hive Bulwark', race: '🪲 Xylar', role: 'Tank', color: '#a3e635',
    hp: 340, mp: 80, atk: 34, def: 24, spd: 14, crit: 0.08, gHp: 34, gMp: 6, gAtk: 4.0, gDef: 3.2, gSpd: 0.4,
    s1: { name: 'Carapace Taunt', mp: 28, type: 'taunt_shield', power: 0.38, desc: 'Gain 38% MaxHP Shield & Taunt for 2 turns' },
    s2: { name: 'Chitin Quake', mp: 46, type: 'aoe_stun', mult: 1.55, stun: 0.45, desc: '155% ATK AoE + 45% Stun chance' }
  },
  {
    id: 'vexia', name: 'Vexia', title: 'Venom Striker', race: '🪲 Xylar', role: 'Assassin', color: '#84cc16',
    hp: 215, mp: 90, atk: 54, def: 12, spd: 22, crit: 0.24, gHp: 20, gMp: 7, gAtk: 6.4, gDef: 1.6, gSpd: 0.7,
    s1: { name: 'Acid Fang', mp: 26, type: 'single_burn', mult: 1.75, burn: 0.45, desc: '175% ATK + Acid Burn (3 turns)' },
    s2: { name: 'Hive Execution', mp: 48, type: 'execute', mult: 2.45, desc: '245% ATK (+60% vs foes under 50% HP)' }
  },
  {
    id: 'zyrra', name: 'Zyrra', title: 'Brood Mender', race: '🪲 Xylar', role: 'Healer', color: '#4ade80',
    hp: 235, mp: 120, atk: 36, def: 14, spd: 18, crit: 0.10, gHp: 23, gMp: 10, gAtk: 4.5, gDef: 1.9, gSpd: 0.5,
    s1: { name: 'Bio-Spore Mend', mp: 32, type: 'team_heal', mult: 1.65, desc: 'Heal all allies (165% ATK)' },
    s2: { name: 'Symbiotic Bloom', mp: 55, type: 'team_heal_buff', mult: 2.1, desc: 'Massive Team Heal + +25% ATK Buff (3t)' }
  },
  // 🌍 TERRA NOVA (TERRAN)
  {
    id: 'vance', name: 'Cmdr. Vance', title: 'Exo-Paladin', race: '🌍 Terra', role: 'Tank', color: '#38bdf8',
    hp: 320, mp: 90, atk: 38, def: 22, spd: 15, crit: 0.10, gHp: 32, gMp: 7, gAtk: 4.6, gDef: 3.0, gSpd: 0.45,
    s1: { name: 'Aegis Barrier', mp: 34, type: 'team_shield', power: 0.24, desc: 'Grant all allies 24% MaxHP Shield' },
    s2: { name: 'Orbital Hammer', mp: 50, type: 'aoe_defdown', mult: 1.75, desc: '175% ATK AoE + -25% Enemy DEF (3t)' }
  },
  {
    id: 'kira', name: 'Sgt. Kira', title: 'Railgunner', race: '🌍 Terra', role: 'Ranger', color: '#0ea5e9',
    hp: 210, mp: 95, atk: 56, def: 11, spd: 20, crit: 0.26, gHp: 19, gMp: 7, gAtk: 6.8, gDef: 1.5, gSpd: 0.65,
    s1: { name: 'Piercing Railshot', mp: 28, type: 'pierce', mult: 1.95, desc: '195% ATK ignoring 55% DEF' },
    s2: { name: 'Ion Barrage', mp: 52, type: 'aoe', mult: 1.95, desc: '195% ATK Heavy AoE Strike' }
  },
  {
    id: 'solis', name: 'Dr. Solis', title: 'Combat Medic', race: '🌍 Terra', role: 'Healer', color: '#7dd3fc',
    hp: 230, mp: 125, atk: 35, def: 15, spd: 19, crit: 0.08, gHp: 22, gMp: 10, gAtk: 4.4, gDef: 2.0, gSpd: 0.55,
    s1: { name: 'Nano-Triage', mp: 28, type: 'single_heal_shield', mult: 2.9, desc: 'Huge heal + Shield on lowest-HP ally' },
    s2: { name: 'Adrenaline Surge', mp: 50, type: 'team_buff_heal', mult: 1.5, desc: 'Team Heal + +30% ATK & SPD (3t)' }
  },
  // 🛸 AETHERION-9 (AETHER)
  {
    id: 'lyra', name: 'Archon Lyra', title: 'Astral Mage', race: '🛸 Aether', role: 'Mage', color: '#e879f9',
    hp: 205, mp: 135, atk: 58, def: 11, spd: 18, crit: 0.18, gHp: 19, gMp: 11, gAtk: 7.0, gDef: 1.5, gSpd: 0.55,
    s1: { name: 'Starlight Bolt', mp: 26, type: 'single_stun', mult: 1.95, stun: 0.4, desc: '195% ATK + 40% Stun' },
    s2: { name: 'Supernova', mp: 56, type: 'aoe_burn', mult: 2.15, burn: 0.5, desc: '215% ATK Astral AoE + Burn (3t)' }
  },
  {
    id: 'korr9', name: 'Korr-9', title: 'Phase Sentinel', race: '🛸 Aether', role: 'Tank', color: '#c084fc',
    hp: 315, mp: 105, atk: 36, def: 23, spd: 16, crit: 0.10, gHp: 31, gMp: 8, gAtk: 4.3, gDef: 3.1, gSpd: 0.5,
    s1: { name: 'Phase Matrix', mp: 32, type: 'team_def_shield', power: 0.2, desc: 'Team Shield + +30% DEF (3t)' },
    s2: { name: 'Arc Overload', mp: 48, type: 'aoe_stun', mult: 1.65, stun: 0.5, desc: '165% ATK AoE + 50% Stun' }
  },
  {
    id: 'nyx', name: 'Nyx', title: 'Chrono Weaver', race: '🛸 Aether', role: 'Support', color: '#d8b4fe',
    hp: 225, mp: 130, atk: 44, def: 13, spd: 23, crit: 0.14, gHp: 21, gMp: 11, gAtk: 5.2, gDef: 1.8, gSpd: 0.75,
    s1: { name: 'Time Warp', mp: 34, type: 'team_mp_spd', desc: 'Restore +28 MP & +30% SPD to all allies' },
    s2: { name: 'Gravity Collapse', mp: 54, type: 'aoe_defdown', mult: 1.9, desc: '190% ATK AoE + -25% Enemy DEF' }
  },
  // 🐺 FERALIA WILDS (FERALIA)
  {
    id: 'fenris', name: 'Fenris', title: 'Alpha Berserker', race: '🐺 Feralia', role: 'Bruiser', color: '#fb923c',
    hp: 290, mp: 85, atk: 52, def: 17, spd: 19, crit: 0.20, gHp: 29, gMp: 6, gAtk: 6.2, gDef: 2.2, gSpd: 0.6,
    s1: { name: 'Bloodlust Cleave', mp: 26, type: 'lifesteal', mult: 1.95, desc: '195% ATK & heal for 55% of damage dealt' },
    s2: { name: 'Primal Rampage', mp: 48, type: 'aoe_lifesteal', mult: 1.85, desc: '185% ATK AoE & heal 35% of total dmg' }
  },
  {
    id: 'tala', name: 'Tala', title: 'Moonstalker', race: '🐺 Feralia', role: 'Assassin', color: '#f97316',
    hp: 220, mp: 90, atk: 55, def: 13, spd: 24, crit: 0.28, gHp: 21, gMp: 7, gAtk: 6.5, gDef: 1.7, gSpd: 0.8,
    s1: { name: 'Lunar Twin-Fang', mp: 28, type: 'double_hit', mult: 1.15, desc: '2 rapid strikes (115% ATK each)' },
    s2: { name: 'Apex Pack Hunt', mp: 48, type: 'execute', mult: 2.55, desc: 'Targets weakest foe for 255% ATK (+60% execute)' }
  },
  {
    id: 'oakhart', name: 'Oakhart', title: 'Wild Shaman', race: '🐺 Feralia', role: 'Healer', color: '#fdba74',
    hp: 265, mp: 115, atk: 40, def: 17, spd: 16, crit: 0.10, gHp: 26, gMp: 9, gAtk: 4.9, gDef: 2.2, gSpd: 0.45,
    s1: { name: 'Spirit Totem', mp: 32, type: 'team_heal', mult: 1.7, desc: 'Team Heal (170% ATK) + cleanse burn' },
    s2: { name: 'Tectonic Fury', mp: 52, type: 'aoe_defdown', mult: 1.8, desc: '180% ATK AoE + -25% Enemy DEF' }
  },
  // 🌟 CONCORDIA PRIME (HYBRID CHAMPIONS)
  {
    id: 'valeria', name: 'Valeria', title: 'Star-Crown Knight', race: '🌟 Concordia', role: 'Vanguard', color: '#fde047',
    hp: 310, mp: 105, atk: 50, def: 21, spd: 19, crit: 0.20, gHp: 31, gMp: 8, gAtk: 6.0, gDef: 2.8, gSpd: 0.6,
    s1: { name: 'Crown Judgment', mp: 30, type: 'lifesteal', mult: 2.1, desc: '210% ATK Holy Strike + 50% Lifesteal' },
    s2: { name: 'Alliance Banner', mp: 54, type: 'team_buff_shield', power: 0.26, desc: 'Team Shield + +30% ATK & DEF (3t)' }
  },
  {
    id: 'xelvorn', name: 'Xel-Vorn', title: 'Bio-Aether Warlock', race: '🌟 Concordia', role: 'Mage', color: '#facc15',
    hp: 235, mp: 135, atk: 57, def: 14, spd: 19, crit: 0.18, gHp: 22, gMp: 11, gAtk: 6.9, gDef: 1.9, gSpd: 0.6,
    s1: { name: 'Void Plague', mp: 32, type: 'aoe_burn', mult: 1.5, burn: 0.55, desc: '150% ATK AoE + heavy Burn (3t)' },
    s2: { name: 'Siphon Nova', mp: 58, type: 'aoe_team_heal', mult: 1.95, desc: '195% ATK AoE & heals entire squad!' }
  },
  {
    id: 'omega', name: 'Omega-Prime', title: 'Colossus Mech', race: '🌟 Concordia', role: 'Tank', color: '#f59e0b',
    hp: 365, mp: 100, atk: 46, def: 26, spd: 13, crit: 0.12, gHp: 37, gMp: 8, gAtk: 5.5, gDef: 3.4, gSpd: 0.35,
    s1: { name: 'Fortress Protocol', mp: 30, type: 'taunt_shield', power: 0.44, desc: '44% MaxHP Shield + Taunt (2t)' },
    s2: { name: 'Star-Cannon Salvo', mp: 56, type: 'aoe', mult: 2.25, desc: '225% ATK Orbital Star-Cannon AoE' }
  }
];

// 20 ESCALATING "END OF THE EMPIRE" STAGES (Moderate-to-High Difficulty!)
export const EMPIRE_STAGES = [
  { stage: 1, name: 'Outer Rim Checkpoint', recLv: 1, exp: 110, gold: 4000, dia: 10, foes: [{ n: 'Vexarion Scout', ic: '👾', hp: 230, atk: 34, def: 10, spd: 15 }, { n: 'Vexarion Trooper', ic: '🤖', hp: 280, atk: 38, def: 14, spd: 14 }, { n: 'Vexarion Scout', ic: '👾', hp: 230, atk: 34, def: 10, spd: 15 }] },
  { stage: 2, name: 'Smuggler Relay', recLv: 2, exp: 145, gold: 6000, dia: 12, foes: [{ n: 'Void Raider', ic: '⚔️', hp: 310, atk: 44, def: 14, spd: 17 }, { n: 'Shield Drone', ic: '🛡️', hp: 390, atk: 36, def: 20, spd: 13, skill: 'shield' }, { n: 'Void Raider', ic: '⚔️', hp: 310, atk: 44, def: 14, spd: 17 }] },
  { stage: 3, name: 'Plasma Fuel Depot', recLv: 3, exp: 185, gold: 8500, dia: 15, foes: [{ n: 'Pyro Trooper', ic: '🔥', hp: 380, atk: 52, def: 16, spd: 16, skill: 'burn' }, { n: 'Heavy Mech', ic: '🦾', hp: 510, atk: 50, def: 24, spd: 12 }, { n: 'Pyro Trooper', ic: '🔥', hp: 380, atk: 52, def: 16, spd: 16, skill: 'burn' }, { n: 'Sniper Drone', ic: '🎯', hp: 310, atk: 60, def: 12, spd: 20 }] },
  { stage: 4, name: 'Orbital Listening Post', recLv: 4, exp: 235, gold: 11000, dia: 18, foes: [{ n: 'Dark Medic', ic: '💉', hp: 410, atk: 44, def: 18, spd: 18, skill: 'heal' }, { n: 'Dread Enforcer', ic: '🛡️', hp: 620, atk: 58, def: 26, spd: 14 }, { n: 'Void Assassin', ic: '🗡️', hp: 420, atk: 68, def: 15, spd: 22 }, { n: 'Void Assassin', ic: '🗡️', hp: 420, atk: 68, def: 15, spd: 22 }] },
  { stage: 5, name: '☠️ BOSS: Dread Cruiser Iron Fang', boss: true, recLv: 5, exp: 340, gold: 22000, dia: 35, foes: [{ n: 'Cruiser Turret', ic: '🔫', hp: 540, atk: 62, def: 22, spd: 16 }, { n: 'IRON FANG CORE', ic: '🛸', boss: true, hp: 1450, atk: 84, def: 30, spd: 17, skill: 'aoe' }, { n: 'Repair Drone', ic: '🔧', hp: 480, atk: 48, def: 20, spd: 19, skill: 'heal' }] },
  { stage: 6, name: 'Nebula Minefield', recLv: 6, exp: 390, gold: 18000, dia: 20, foes: [{ n: 'Mine Layer', ic: '💣', hp: 650, atk: 78, def: 24, spd: 16, skill: 'aoe' }, { n: 'Plasma Guard', ic: '🛡️', hp: 820, atk: 70, def: 32, spd: 14, skill: 'shield' }, { n: 'Void Sniper', ic: '🎯', hp: 560, atk: 90, def: 18, spd: 22 }, { n: 'Mine Layer', ic: '💣', hp: 650, atk: 78, def: 24, spd: 16, skill: 'aoe' }] },
  { stage: 7, name: 'Bio-Weapon Foundry', recLv: 7, exp: 460, gold: 22000, dia: 22, foes: [{ n: 'Plague Alchemist', ic: '🧪', hp: 740, atk: 86, def: 25, spd: 18, skill: 'burn' }, { n: 'Mutant Brute', ic: '👹', hp: 1050, atk: 92, def: 30, spd: 15 }, { n: 'Mutant Brute', ic: '👹', hp: 1050, atk: 92, def: 30, spd: 15 }, { n: 'Plague Alchemist', ic: '🧪', hp: 740, atk: 86, def: 25, spd: 18, skill: 'burn' }] },
  { stage: 8, name: 'Slave-Mine Liberation', recLv: 8, exp: 540, gold: 28000, dia: 25, foes: [{ n: 'Warden Captain', ic: '⚡', hp: 1180, atk: 104, def: 35, spd: 18, skill: 'stun' }, { n: 'Shock Trooper', ic: '🤖', hp: 890, atk: 96, def: 30, spd: 19 }, { n: 'Shock Trooper', ic: '🤖', hp: 890, atk: 96, def: 30, spd: 19 }, { n: 'Dark Medic', ic: '💉', hp: 820, atk: 74, def: 26, spd: 20, skill: 'heal' }] },
  { stage: 9, name: 'Inquisition Gate', recLv: 9, exp: 630, gold: 34000, dia: 28, foes: [{ n: 'Inquisitor Blade', ic: '⚔️', hp: 1020, atk: 118, def: 32, spd: 22 }, { n: 'Void Templar', ic: '🛡️', hp: 1380, atk: 102, def: 44, spd: 15, skill: 'shield' }, { n: 'Inquisitor Mage', ic: '🔮', hp: 940, atk: 122, def: 28, spd: 20, skill: 'aoe' }, { n: 'Inquisitor Blade', ic: '⚔️', hp: 1020, atk: 118, def: 32, spd: 22 }] },
  { stage: 10, name: '☠️ BOSS: High Inquisitor Malakor', boss: true, recLv: 10, exp: 860, gold: 60000, dia: 60, foes: [{ n: 'Nullifier Guard', ic: '🛡️', hp: 1350, atk: 110, def: 45, spd: 16, skill: 'shield' }, { n: 'HIGH INQUISITOR MALAKOR', ic: '🧙‍♂️', boss: true, hp: 3200, atk: 148, def: 48, spd: 21, skill: 'aoe_burn' }, { n: 'Siphon Priest', ic: '💉', hp: 1150, atk: 98, def: 34, spd: 20, skill: 'heal' }] },
  { stage: 11, name: 'Void Citadel Outer Wall', recLv: 11, exp: 960, gold: 45000, dia: 32, foes: [{ n: 'Rail Turret Mk-IV', ic: '🔫', hp: 1350, atk: 142, def: 44, spd: 19 }, { n: 'Obsidian Golem', ic: '🗿', hp: 1850, atk: 132, def: 56, spd: 13, skill: 'stun' }, { n: 'Rail Turret Mk-IV', ic: '🔫', hp: 1350, atk: 142, def: 44, spd: 19 }, { n: 'Void Warlock', ic: '🔮', hp: 1280, atk: 148, def: 36, spd: 21, skill: 'burn' }] },
  { stage: 12, name: 'Star-Harvester Array', recLv: 12, exp: 1120, gold: 54000, dia: 35, foes: [{ n: 'Star-Reaper', ic: '⚡', hp: 1580, atk: 160, def: 46, spd: 23 }, { n: 'Star-Reaper', ic: '⚡', hp: 1580, atk: 160, def: 46, spd: 23 }, { n: 'Aegis Walker', ic: '🦾', hp: 2150, atk: 145, def: 60, spd: 15, skill: 'shield' }, { n: 'Repair Matrix', ic: '🔧', hp: 1450, atk: 115, def: 44, spd: 21, skill: 'heal' }] },
  { stage: 13, name: 'Plasma Titan Hangar', recLv: 13, exp: 1300, gold: 65000, dia: 40, foes: [{ n: 'Plasma Titan', ic: '🤖', hp: 2450, atk: 175, def: 62, spd: 16, skill: 'aoe' }, { n: 'Plasma Titan', ic: '🤖', hp: 2450, atk: 175, def: 62, spd: 16, skill: 'aoe' }, { n: 'Cryo Officer', ic: '❄️', hp: 1620, atk: 158, def: 48, spd: 22, skill: 'stun' }] },
  { stage: 14, name: 'Admiral\'s Armada', recLv: 14, exp: 1520, gold: 78000, dia: 45, foes: [{ n: 'Fleet Gunner', ic: '🎯', hp: 1780, atk: 192, def: 50, spd: 24 }, { n: 'Dread Knight', ic: '⚔️', hp: 2550, atk: 185, def: 66, spd: 19, skill: 'shield' }, { n: 'Fleet Surgeon', ic: '💉', hp: 1820, atk: 142, def: 52, spd: 22, skill: 'heal' }, { n: 'Fleet Gunner', ic: '🎯', hp: 1780, atk: 192, def: 50, spd: 24 }] },
  { stage: 15, name: '☠️ BOSS: Twin Admirals Vex & Kael', boss: true, recLv: 15, exp: 2050, gold: 130000, dia: 95, foes: [{ n: 'ADMIRAL VEX', ic: '☠️', boss: true, hp: 4400, atk: 215, def: 68, spd: 23, skill: 'aoe_burn' }, { n: 'ADMIRAL KAEL', ic: '⚔️', boss: true, hp: 4600, atk: 210, def: 74, spd: 20, skill: 'stun' }, { n: 'Imperial Medic', ic: '💉', hp: 2200, atk: 155, def: 58, spd: 22, skill: 'heal' }] },
  { stage: 16, name: 'Imperial Core Conduit', recLv: 16, exp: 2350, gold: 110000, dia: 55, foes: [{ n: 'Core Sentinel', ic: '🛡️', hp: 3100, atk: 210, def: 80, spd: 17, skill: 'shield' }, { n: 'Singularity Mage', ic: '🌌', hp: 2450, atk: 238, def: 58, spd: 24, skill: 'aoe' }, { n: 'Singularity Mage', ic: '🌌', hp: 2450, atk: 238, def: 58, spd: 24, skill: 'aoe' }, { n: 'Core Sentinel', ic: '🛡️', hp: 3100, atk: 210, def: 80, spd: 17, skill: 'shield' }] },
  { stage: 17, name: 'World-Eater Engine', recLv: 17, exp: 2700, gold: 135000, dia: 65, foes: [{ n: 'Reactor Guardian', ic: '🔥', hp: 3650, atk: 248, def: 82, spd: 20, skill: 'aoe_burn' }, { n: 'Void Executioner', ic: '🗡️', hp: 2850, atk: 272, def: 64, spd: 26 }, { n: 'Void Executioner', ic: '🗡️', hp: 2850, atk: 272, def: 64, spd: 26 }, { n: 'Nanite Hive', ic: '🔧', hp: 2700, atk: 185, def: 68, spd: 23, skill: 'heal' }] },
  { stage: 18, name: 'Throne Room Vanguard', recLv: 18, exp: 3150, gold: 165000, dia: 75, foes: [{ n: 'Royal Praetorian', ic: '👑', hp: 4100, atk: 268, def: 92, spd: 21, skill: 'shield' }, { n: 'Royal Praetorian', ic: '👑', hp: 4100, atk: 268, def: 92, spd: 21, skill: 'stun' }, { n: 'Imperial Archmage', ic: '🔮', hp: 3250, atk: 295, def: 72, spd: 25, skill: 'aoe_burn' }, { n: 'Royal Priest', ic: '💉', hp: 3100, atk: 215, def: 76, spd: 24, skill: 'heal' }] },
  { stage: 19, name: 'The Sovereign\'s Shield', recLv: 19, exp: 3700, gold: 210000, dia: 90, foes: [{ n: 'Dread Colossus', ic: '🦾', boss: true, hp: 5600, atk: 295, def: 102, spd: 19, skill: 'aoe' }, { n: 'Shadow Chancellor', ic: '🧙‍♂️', boss: true, hp: 4800, atk: 315, def: 86, spd: 26, skill: 'aoe_burn' }, { n: 'Aegis Core', ic: '💠', hp: 3800, atk: 235, def: 90, spd: 23, skill: 'heal' }] },
  { stage: 20, name: '☠️ FINAL STAGE: Emperor Vexarion the Undying', boss: true, final: true, recLv: 20, exp: 5500, gold: 500000, dia: 500, foes: [{ n: 'Imperial Champion', ic: '⚔️', hp: 4800, atk: 305, def: 96, spd: 24, skill: 'stun' }, { n: 'EMPEROR VEXARION', ic: '☠️', boss: true, hp: 10500, atk: 365, def: 112, spd: 25, skill: 'emperor' }, { n: 'Void Sovereign Core', ic: '🌌', hp: 4600, atk: 265, def: 94, spd: 24, skill: 'heal' }] }
];

function expNeededFor(lv) {
  return Math.round(100 * Math.pow(lv, 1.48));
}

export function getHeroStats(heroId, save) {
  const def = STRIKE_HEROES.find((h) => h.id === heroId) || STRIKE_HEROES[0];
  const prog = save.heroes[heroId] || { lv: 1, exp: 0 };
  const lv = prog.lv || 1;
  const g = lv - 1;
  return {
    ...def,
    lv,
    exp: prog.exp || 0,
    nextExp: expNeededFor(lv),
    maxHp: Math.round(def.hp + def.gHp * g),
    maxMp: Math.round(def.mp + def.gMp * g),
    atk: Math.round(def.atk + def.gAtk * g),
    def: Math.round(def.def + def.gDef * g),
    spd: +(def.spd + def.gSpd * g).toFixed(1),
    crit: Math.min(0.55, +(def.crit + g * 0.006).toFixed(3)),
    ultUnlocked: lv >= 5,
    skillBonus: 1 + Math.floor((lv - 1) / 4) * 0.12
  };
}


export function getSquadSynergies(squadIds) {
  const counts = {};
  squadIds.forEach((id) => {
    const h = STRIKE_HEROES.find((x) => x.id === id);
    if (h) counts[h.race] = (counts[h.race] || 0) + 1;
  });
  const races = Object.keys(counts).length;
  const active = [];
  const mult = { hp: 1, atk: 1, def: 1, spd: 1, crit: 0, startMp: 0.45 };
  if (races >= 4) {
    active.push({ name: '🌟 Grand Alliance', desc: '+15% All Stats (4+ Races)', color: '#fde047' });
    mult.hp += 0.15; mult.atk += 0.15; mult.def += 0.15; mult.spd += 0.15;
  }
  if ((counts['🪲 Xylar'] || 0) >= 2) {
    active.push({ name: '🪲 Swarm Fury', desc: '+18% SPD & +10% Crit', color: '#a3e635' });
    mult.spd += 0.18; mult.crit += 0.10;
  }
  if ((counts['🌍 Terra'] || 0) >= 2) {
    active.push({ name: '🌍 Terran Aegis', desc: '+15% HP & +15% DEF', color: '#38bdf8' });
    mult.hp += 0.15; mult.def += 0.15;
  }
  if ((counts['🛸 Aether'] || 0) >= 2) {
    active.push({ name: '🛸 Astral Conduit', desc: '+18% ATK & +20% Start MP', color: '#e879f9' });
    mult.atk += 0.18; mult.startMp += 0.20;
  }
  if ((counts['🐺 Feralia'] || 0) >= 2) {
    active.push({ name: '🐺 Primal Pack', desc: '+15% ATK & +12% Crit', color: '#fb923c' });
    mult.atk += 0.15; mult.crit += 0.12;
  }
  if ((counts['🌟 Concordia'] || 0) >= 2) {
    active.push({ name: '🌟 Concordia Vanguard', desc: '+12% HP, ATK & DEF', color: '#facc15' });
    mult.hp += 0.12; mult.atk += 0.12; mult.def += 0.12;
  }
  // Cross-mode Infinite Milestone Aura (+4% HP & ATK per claimed Infinite milestone)
  const infMs = (loadInfiniteMeta().claimedMilestones || []).length;
  if (infMs > 0) {
    const pct = infMs * 4;
    active.push({ name: `♾️ Abyssal Veteran (${infMs}/6)`, desc: `+${pct}% HP & ATK from Infinite Milestones`, color: '#c084fc' });
    mult.hp += infMs * 0.04; mult.atk += infMs * 0.04;
  }
  return { active, mult };
}

function buildEndlessWave(wave) {
  const sc = 1 + (wave - 1) * 0.32;
  return {
    stage: 20 + wave, endlessWave: wave, boss: true,
    name: `🌌 Endless Remnant Boss Rush — Wave ${wave}`,
    recLv: 20 + wave * 2,
    exp: Math.round(5200 * sc), gold: Math.round(120000 * sc), dia: Math.min(150, 25 + wave * 10),
    foes: [
      { n: `Remnant Dreadnought W${wave}`, ic: '🛸', boss: true, hp: Math.round(5200 * sc), atk: Math.round(310 * sc), def: Math.round(96 * sc), spd: 23, skill: 'aoe' },
      { n: `Vexarion Echo Mk-${wave}`, ic: '☠️', boss: true, hp: Math.round(8800 * sc), atk: Math.round(345 * sc), def: Math.round(108 * sc), spd: 25, skill: 'emperor' },
      { n: `Void Rebuilder W${wave}`, ic: '💉', hp: Math.round(4400 * sc), atk: Math.round(255 * sc), def: Math.round(88 * sc), spd: 24, skill: 'heal' }
    ]
  };
}

export function loadEmpireSave() {
  const defaultHeroes = {};
  STRIKE_HEROES.forEach((h) => { defaultHeroes[h.id] = { lv: 1, exp: 0 }; });
  const fallback = {
    highestCleared: 0,
    liberated: false,
    endlessBestWave: 0,
    squad: ['kaelthar', 'zyrra', 'kira', 'lyra', 'valeria'],
    heroes: defaultHeroes
  };
  try {
    const raw = localStorage.getItem(EMPIRE_SAVE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw);
    const heroes = { ...defaultHeroes, ...(p.heroes || {}) };
    const squad = Array.isArray(p.squad) && p.squad.length > 0
      ? p.squad.filter((id) => STRIKE_HEROES.some((h) => h.id === id)).slice(0, 5)
      : fallback.squad;
    return { highestCleared: p.highestCleared || 0, liberated: !!p.liberated, endlessBestWave: p.endlessBestWave || 0, squad, heroes };
  } catch { return fallback; }
}

function saveEmpireSave(sv) {
  try { localStorage.setItem(EMPIRE_SAVE_KEY, JSON.stringify(sv)); } catch {}
}

export function resetEmpireSave() {
  try { localStorage.removeItem(EMPIRE_SAVE_KEY); } catch {}
}

export function getEmpireEndUnlockStatus() {
  const sum = getPlanetSummary('concordia');
  const unlocked = sum.builtCount >= sum.totalStructures && sum.coreLevel >= sum.maxCore;
  return {
    unlocked,
    builtCount: sum.builtCount,
    totalStructures: sum.totalStructures,
    coreLevel: sum.coreLevel,
    maxCore: sum.maxCore
  };
}

let activeEmpireCleanup = null;
export function stopEmpireEndMode() {
  if (activeEmpireCleanup) { activeEmpireCleanup(); activeEmpireCleanup = null; }
}

export function startEmpireEndMode(mountEl, onExitToMenu) {
  stopEmpireEndMode();
  setBgmTheme('empire');
  mountEl.innerHTML = '';
  mountEl.style.display = 'flex';

  let sv = loadEmpireSave();
  let view = 'stages'; // 'stages' | 'squad' | 'battle'
  let battleTimer = null;
  let battleSpeed = 1;

  const stopTimer = () => { if (battleTimer) { clearInterval(battleTimer); battleTimer = null; } };
  activeEmpireCleanup = () => {
    stopTimer();
    mountEl.innerHTML = '';
    mountEl.style.display = 'none';
  };

  const unlock = getEmpireEndUnlockStatus();
  if (!unlock.unlocked) {
    const box = document.createElement('div');
    box.style.cssText = 'margin:auto;width:92%;max-width:370px;background:#11182b;border:2px solid #fb7185;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;text-align:center;';
    box.innerHTML = `
      <div style="font-size:20px;font-weight:900;color:#fb7185;">🔒 End of the Empire Locked</div>
      <div class="sub" style="color:#cbd5e1;font-size:12px;">Fully build and upgrade the Joint Super-Planet <strong>🌟 Concordia Prime</strong> to unlock the 20-Stage Liberation Campaign!</div>
      <div style="background:#090d1a;border:1px solid #263554;border-radius:12px;padding:10px;text-align:left;font-size:12px;line-height:1.7;">
        <div>${unlock.builtCount >= unlock.totalStructures ? '✅' : '⏳'} Concordia Structures: <strong>${unlock.builtCount}/${unlock.totalStructures}</strong></div>
        <div>${unlock.coreLevel >= unlock.maxCore ? '✅' : '⏳'} Grand Alliance Citadel: <strong>Lv ${unlock.coreLevel}/${unlock.maxCore}</strong></div>
      </div>`;
    const back = document.createElement('button');
    back.className = 'act-btn'; back.style.cssText = 'padding:11px;font-size:13px;';
    back.textContent = '⬅️ Back to Main Menu';
    back.addEventListener('click', () => { stopEmpireEndMode(); onExitToMenu(); });
    box.appendChild(back);
    mountEl.appendChild(box);
    return;
  }

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;background:radial-gradient(circle at top,#1c1033,#090d1a 70%);overflow:hidden;';

  const hdr = document.createElement('div');
  hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;background:linear-gradient(180deg,#27113b,#12091e);border-bottom:1.5px solid #fb7185;flex-shrink:0;';
  const hdrTitle = document.createElement('div');
  hdrTitle.style.cssText = 'font-size:14px;font-weight:900;color:#fde047;';
  const hdrBtns = document.createElement('div');
  hdrBtns.style.cssText = 'display:flex;gap:5px;';
  const tabStagesBtn = document.createElement('button');
  tabStagesBtn.className = 'act-btn'; tabStagesBtn.style.cssText = 'padding:5px 9px;font-size:11px;';
  tabStagesBtn.textContent = '🗺️ Stages';
  const tabSquadBtn = document.createElement('button');
  tabSquadBtn.className = 'act-btn'; tabSquadBtn.style.cssText = 'padding:5px 9px;font-size:11px;';
  tabSquadBtn.textContent = '👥 Squad (5)';
  const exitBtn = document.createElement('button');
  exitBtn.className = 'act-btn'; exitBtn.style.cssText = 'padding:5px 8px;font-size:11px;background:#334155;color:#fff;';
  exitBtn.textContent = '🏠';
  exitBtn.addEventListener('click', () => { stopEmpireEndMode(); onExitToMenu(); });
  hdrBtns.append(tabStagesBtn, tabSquadBtn, exitBtn);
  hdr.append(hdrTitle, hdrBtns);

  const body = document.createElement('div');
  body.style.cssText = 'flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;';
  wrap.append(hdr, body);
  mountEl.appendChild(wrap);

  tabStagesBtn.addEventListener('click', () => { stopTimer(); view = 'stages'; render(); });
  tabSquadBtn.addEventListener('click', () => { stopTimer(); view = 'squad'; render(); });

  function render() {
    hdrTitle.textContent = sv.liberated ? '🌌 Universe Liberated!' : `☠️ End of the Empire (${sv.highestCleared}/20)`;
    tabStagesBtn.style.opacity = view === 'stages' ? '1' : '0.6';
    tabSquadBtn.style.opacity = view === 'squad' ? '1' : '0.6';
    tabSquadBtn.textContent = `👥 Squad (${sv.squad.length}/5)`;
    body.innerHTML = '';

    if (view === 'stages') renderStages();
    else if (view === 'squad') renderSquad();
  }

  function renderStages() {
    if (sv.liberated) {
      const winBanner = document.createElement('div');
      winBanner.style.cssText = 'background:linear-gradient(135deg,#1e1b4b,#064e3b);border:2px solid #fde047;border-radius:14px;padding:12px;text-align:center;';
      winBanner.innerHTML = `<div style="font-size:16px;font-weight:900;color:#fde047;">🏆 DREAD VEXARION EMPIRE DESTROYED!</div><div class="sub" style="color:#a7f3d0;margin-top:3px;">The Universe is Liberated! Push into the Endless Remnant Boss Rush below.</div>`;
      body.appendChild(winBanner);

      const nextW = (sv.endlessBestWave || 0) + 1;
      const endCard = document.createElement('div');
      endCard.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(135deg,#2e1065,#4c0519);border:2px solid #e879f9;border-radius:12px;padding:10px 12px;';
      endCard.innerHTML = `<div><div style="font-size:13px;font-weight:900;color:#f0abfc;">🌌 Endless Remnant Boss Rush (Best Wave: ${sv.endlessBestWave || 0})</div><div class="sub" style="color:#e2e8f0;">Challenge Wave ${nextW} for huge EXP, Gold & 💎 Diamonds!</div></div>`;
      const endBtn = document.createElement('button');
      endBtn.className = 'act-btn'; endBtn.style.cssText = 'padding:8px 11px;font-size:11.5px;background:linear-gradient(180deg,#e879f9,#9333ea);color:#fff;';
      endBtn.textContent = `⚔️ Wave ${nextW}`;
      endBtn.disabled = sv.squad.length === 0;
      endBtn.addEventListener('click', () => { sfx.jackpot(); launchAutoBattle(buildEndlessWave(nextW)); });
      endCard.appendChild(endBtn);
      body.appendChild(endCard);
    }

    // Active 5-Hero Squad preview strip
    const sqBox = document.createElement('div');
    sqBox.style.cssText = 'background:#11182b;border:1px solid #38bdf8;border-radius:12px;padding:8px 10px;';
    const sqList = sv.squad.map((id) => {
      const h = getHeroStats(id, sv);
      return `<span style="display:inline-block;background:#1e293b;border:1px solid ${h.color};border-radius:8px;padding:2px 6px;margin:2px;font-size:10.5px;font-weight:800;color:${h.color};">${h.race.split(' ')[0]} ${h.name} Lv${h.lv}</span>`;
    }).join('');
    const syn = getSquadSynergies(sv.squad);
    const synHtml = syn.active.length
      ? `<div style="margin-top:5px;font-size:10px;color:#fde047;">✨ Synergies: ${syn.active.map((x) => `<span style="color:${x.color};font-weight:800;">${x.name}</span> (${x.desc})`).join(' · ')}</div>`
      : '<div style="margin-top:4px;font-size:10px;color:#94a3b8;">Tip: Bring 4+ different races for 🌟 Grand Alliance (+15% All Stats) or 2+ of a race for Faction Synergy!</div>';
    sqBox.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><span style="font-size:11px;font-weight:900;color:#38bdf8;">ACTIVE STRIKE TEAM (${sv.squad.length}/5)</span><span style="font-size:10px;color:#94a3b8;">Tap 👥 Squad to swap</span></div><div>${sqList || '<span class="sub">No heroes selected!</span>'}</div>${synHtml}`;
    body.appendChild(sqBox);

    // 20 Stages
    EMPIRE_STAGES.forEach((st) => {
      const cleared = sv.highestCleared >= st.stage;
      const unlockedSt = st.stage <= sv.highestCleared + 1;
      const card = document.createElement('div');
      card.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:8px;background:${st.boss ? 'linear-gradient(180deg,#2a1020,#160b14)' : '#121a2e'};border:1.5px solid ${cleared ? '#34d399' : unlockedSt ? (st.boss ? '#fb7185' : '#38bdf8') : '#1e293b'};border-radius:12px;padding:9px 11px;opacity:${unlockedSt ? '1' : '0.45'};`;
      card.innerHTML = `
        <div style="min-width:0;">
          <div style="font-size:12.5px;font-weight:900;color:${st.boss ? '#fb7185' : '#f8fafc'};">${cleared ? '✅' : unlockedSt ? '⚔️' : '🔒'} Stage ${st.stage}: ${st.name}</div>
          <div class="sub" style="color:#94a3b8;">Rec Lv ${st.recLv} · ${st.foes.length} Foes · +${st.exp} EXP · ${cleared ? 'Replay: +' + Math.round(st.gold * 0.35).toLocaleString() + 'g' : 'First Clear: +' + st.gold.toLocaleString() + 'g +' + st.dia + '💎'}</div>
        </div>`;
      const btn = document.createElement('button');
      btn.className = 'act-btn';
      btn.style.cssText = `padding:7px 11px;font-size:11.5px;${st.boss ? 'background:linear-gradient(180deg,#fb7185,#be123c);color:#fff;' : ''}`;
      btn.textContent = unlockedSt ? (cleared ? 'Replay' : 'Battle!') : 'Locked';
      btn.disabled = !unlockedSt || sv.squad.length === 0;
      btn.addEventListener('click', () => { sfx.coin(); launchAutoBattle(st); });
      card.appendChild(btn);
      body.appendChild(card);
    });
  }

  function renderSquad() {
    const info = document.createElement('div');
    info.style.cssText = 'background:#11182b;border:1px solid #a855f7;border-radius:12px;padding:8px 10px;font-size:11px;color:#cbd5e1;';
    info.innerHTML = `<strong style="color:#fde047;">Choose up to 5 Strike Team Members (15 Available)</strong><br>Heroes gain EXP & Levels in battle (+HP, ATK, DEF, MP, SPD). <strong>Ultimate Skill 2 unlocks at Lv 5!</strong>`;
    body.appendChild(info);

    STRIKE_HEROES.forEach((def) => {
      const h = getHeroStats(def.id, sv);
      const inSq = sv.squad.includes(def.id);
      const expPct = Math.min(100, Math.round((h.exp / h.nextExp) * 100));
      const card = document.createElement('div');
      card.style.cssText = `background:${inSq ? '#172544' : '#101728'};border:1.5px solid ${inSq ? h.color : '#24324d'};border-radius:12px;padding:9px 10px;display:flex;flex-direction:column;gap:5px;`;
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:13px;font-weight:900;color:${h.color};">${h.race} · ${h.name} <span style="color:#fde047;">Lv ${h.lv}</span> <span style="font-size:10px;background:#1e293b;padding:2px 6px;border-radius:6px;color:#cbd5e1;">${h.role}</span></div>
            <div class="sub" style="color:#cbd5e1;">❤️${h.maxHp} · 💧${h.maxMp}MP · ⚔️${h.atk} · 🛡️${h.def} · ⚡${h.spd} · 💥${Math.round(h.crit * 100)}%</div>
          </div>
        </div>
        <div style="height:5px;background:#090d1a;border-radius:4px;overflow:hidden;"><div style="height:100%;width:${expPct}%;background:linear-gradient(90deg,#38bdf8,#a855f7);"></div></div>
        <div style="font-size:10.5px;color:#94a3b8;line-height:1.35;">
          <div><strong style="color:#38bdf8;">S1 (${h.s1.mp}MP):</strong> ${h.s1.name} — ${h.s1.desc}</div>
          <div><strong style="color:${h.ultUnlocked ? '#fde047' : '#64748b'};">S2 ${h.ultUnlocked ? '' : '🔒Lv5 '} (${h.s2.mp}MP):</strong> ${h.s2.name} — ${h.s2.desc}</div>
        </div>`;
      const btn = document.createElement('button');
      btn.className = 'act-btn';
      btn.style.cssText = `align-self:flex-end;padding:5px 10px;font-size:11px;${inSq ? 'background:#ef4444;color:#fff;' : ''}`;
      btn.textContent = inSq ? 'Remove' : sv.squad.length >= 5 ? 'Squad Full (5/5)' : '+ Add to Squad';
      btn.disabled = !inSq && sv.squad.length >= 5;
      btn.addEventListener('click', () => {
        if (inSq) sv.squad = sv.squad.filter((x) => x !== def.id);
        else if (sv.squad.length < 5) sv.squad.push(def.id);
        saveEmpireSave(sv); sfx.coin(); render();
      });
      card.firstElementChild.appendChild(btn);
      body.appendChild(card);
    });
  }

  function launchAutoBattle(stageObj) {
    stopTimer();
    view = 'battle';
    body.innerHTML = '';

    // Build live fighter objects with active Faction & Infinite Synergies!
    const syn = getSquadSynergies(sv.squad);
    const sm = syn.mult;
    const allies = sv.squad.map((id, i) => {
      const h = getHeroStats(id, sv);
      const maxHp = Math.round(h.maxHp * sm.hp);
      return {
        uid: `a${i}`, side: 'ally', id: h.id, name: h.name, icon: h.race.split(' ')[0], color: h.color, role: h.role, lv: h.lv,
        hp: maxHp, maxHp, mp: Math.min(h.maxMp, Math.round(h.maxMp * sm.startMp)), maxMp: h.maxMp,
        atk: Math.round(h.atk * sm.atk), def: Math.round(h.def * sm.def), spd: +(h.spd * sm.spd).toFixed(1),
        crit: Math.min(0.75, h.crit + sm.crit), ultUnlocked: h.ultUnlocked, skillBonus: h.skillBonus,
        s1: h.s1, s2: h.s2, shield: 0, atb: Math.random() * 20,
        taunt: 0, atkUp: 0, defUp: 0, spdUp: 0, defDown: 0, burn: 0, burnDmg: 0, stun: 0, flash: ''
      };
    });

    const foes = stageObj.foes.map((f, i) => ({
      uid: `e${i}`, side: 'enemy', name: f.n, icon: f.ic, boss: !!f.boss, color: f.boss ? '#fb7185' : '#f87171',
      hp: f.hp, maxHp: f.hp, mp: 30, maxMp: 100,
      atk: f.atk, def: f.def, spd: f.spd, crit: f.boss ? 0.16 : 0.08, skill: f.skill || null,
      shield: 0, atb: Math.random() * 18,
      taunt: 0, atkUp: 0, defUp: 0, spdUp: 0, defDown: 0, burn: 0, burnDmg: 0, stun: 0, flash: ''
    }));

    const logs = [`⚔️ Stage ${stageObj.stage}: ${stageObj.name} — Automated Strike Engaged!`];
    let turnNum = 0, finished = false;

    const topCtrl = document.createElement('div');
    topCtrl.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#11182b;border:1px solid #fb7185;border-radius:10px;padding:7px 10px;';
    const stageLbl = document.createElement('div');
    stageLbl.style.cssText = 'font-size:12px;font-weight:900;color:#fde047;';
    stageLbl.textContent = `Stage ${stageObj.stage}: ${stageObj.name}`;
    const ctrlR = document.createElement('div'); ctrlR.style.cssText = 'display:flex;gap:5px;';
    const spdBtn = document.createElement('button');
    spdBtn.className = 'act-btn'; spdBtn.style.cssText = 'padding:4px 8px;font-size:11px;background:#38bdf8;color:#031520;';
    spdBtn.textContent = `${battleSpeed}× Spd`;
    spdBtn.addEventListener('click', () => { battleSpeed = battleSpeed === 1 ? 2 : battleSpeed === 2 ? 3 : 1; spdBtn.textContent = `${battleSpeed}× Spd`; restartLoop(); });
    const retBtn = document.createElement('button');
    retBtn.className = 'act-btn'; retBtn.style.cssText = 'padding:4px 8px;font-size:11px;background:#475569;color:#fff;';
    retBtn.textContent = 'Retreat';
    retBtn.addEventListener('click', () => { stopTimer(); view = 'stages'; render(); });
    ctrlR.append(spdBtn, retBtn);
    topCtrl.append(stageLbl, ctrlR);

    const enemyWrap = document.createElement('div');
    enemyWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;';
    const allyWrap = document.createElement('div');
    allyWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;';
    const logBox = document.createElement('div');
    logBox.style.cssText = 'background:#070a14;border:1px solid #24324d;border-radius:10px;padding:8px;font-size:11px;line-height:1.45;color:#cbd5e1;min-height:94px;';
    const resultBox = document.createElement('div');
    resultBox.style.cssText = 'display:none;flex-direction:column;gap:8px;';

    body.append(topCtrl, enemyWrap, allyWrap, logBox, resultBox);

    function pushLog(msg) {
      logs.unshift(msg);
      if (logs.length > 6) logs.pop();
    }

    function dealDamage(attacker, target, mult = 1, ignoreDefPct = 0) {
      if (target.hp <= 0) return 0;
      const effAtk = attacker.atk * (attacker.atkUp > 0 ? 1.28 : 1);
      const effDef = target.def * (target.defUp > 0 ? 1.3 : 1) * (target.defDown > 0 ? 0.72 : 1) * (1 - ignoreDefPct);
      const isCrit = Math.random() < attacker.crit;
      const raw = effAtk * mult * (100 / (100 + effDef * 1.35)) * (isCrit ? 1.55 : 1) * (0.94 + Math.random() * 0.12);
      let dmg = Math.max(4, Math.round(raw));
      let absorbed = 0;
      if (target.shield > 0) {
        absorbed = Math.min(target.shield, dmg);
        target.shield -= absorbed;
        dmg -= absorbed;
      }
      target.hp = Math.max(0, target.hp - dmg);
      target.flash = isCrit ? '💥' : '💢';
      return dmg + absorbed;
    }

    function healUnit(target, amt) {
      if (target.hp <= 0) return 0;
      const h = Math.min(target.maxHp - target.hp, Math.round(amt));
      target.hp += h;
      target.flash = '💚';
      return h;
    }

    function pickTarget(list, lowest = false) {
      const alive = list.filter((u) => u.hp > 0);
      if (!alive.length) return null;
      const taunters = alive.filter((u) => u.taunt > 0);
      if (taunters.length && !lowest) return taunters[Math.floor(Math.random() * taunters.length)];
      if (lowest) return alive.reduce((a, b) => (a.hp / a.maxHp < b.hp / b.maxHp ? a : b));
      return alive[Math.floor(Math.random() * alive.length)];
    }

    function executeTurn(u) {
      turnNum++;
      // Clear flashes
      [...allies, ...foes].forEach((x) => { x.flash = ''; });

      // Start-of-turn Burn tick
      if (u.burn > 0) {
        const bDmg = Math.max(5, Math.round(u.burnDmg));
        u.hp = Math.max(0, u.hp - bDmg);
        u.burn--;
        pushLog(`🔥 ${u.name} suffers ${bDmg} Burn damage!`);
        if (u.hp <= 0) { pushLog(`💀 ${u.name} fell to Burn!`); return; }
      }
      // Decrement buff/debuff timers
      if (u.taunt > 0) u.taunt--;
      if (u.atkUp > 0) u.atkUp--;
      if (u.defUp > 0) u.defUp--;
      if (u.spdUp > 0) u.spdUp--;
      if (u.defDown > 0) u.defDown--;

      if (u.stun > 0) {
        u.stun--;
        pushLog(`💫 ${u.name} is STUNNED and misses a turn!`);
        return;
      }

      const myTeam = u.side === 'ally' ? allies : foes;
      const oppTeam = u.side === 'ally' ? foes : allies;
      const aliveOpp = oppTeam.filter((x) => x.hp > 0);
      const aliveTeam = myTeam.filter((x) => x.hp > 0);
      if (!aliveOpp.length) return;

      if (u.side === 'ally') {
        const avgAllyHp = aliveTeam.reduce((s, x) => s + x.hp / x.maxHp, 0) / aliveTeam.length;
        const lowAlly = aliveTeam.reduce((a, b) => (a.hp / a.maxHp < b.hp / b.maxHp ? a : b));
        const canS2 = u.ultUnlocked && u.mp >= u.s2.mp;
        const canS1 = u.mp >= u.s1.mp;

        // Smart Tactical Skill Selection
        let chosen = null;
        if (u.role === 'Healer') {
          if (canS2 && avgAllyHp < 0.78) chosen = u.s2;
          else if (canS1 && (lowAlly.hp / lowAlly.maxHp < 0.82 || avgAllyHp < 0.85)) chosen = u.s1;
          else if (canS2 && u.s2.type.startsWith('aoe')) chosen = u.s2;
        } else if (canS2) {
          chosen = u.s2;
        } else if (canS1) {
          if (u.s1.type === 'taunt_shield' && u.shield > u.maxHp * 0.2) chosen = null;
          else chosen = u.s1;
        }

        if (!chosen) {
          const tgt = pickTarget(oppTeam, false);
          const dmg = dealDamage(u, tgt, 1.0);
          u.mp = Math.min(u.maxMp, u.mp + 22);
          pushLog(`${u.icon} ${u.name} hits ${tgt.name} for <strong>${dmg}</strong>`);
          return;
        }

        u.mp = Math.max(0, u.mp - chosen.mp);
        const sb = u.skillBonus;
        const t = chosen.type;
        if (t === 'taunt_shield') {
          const sh = Math.round(u.maxHp * chosen.power * sb);
          u.shield += sh; u.taunt = 2;
          pushLog(`🛡️ ${u.name} uses <strong>${chosen.name}</strong> (+${sh} Shield, Taunt!)`);
        } else if (t === 'team_shield' || t === 'team_def_shield' || t === 'team_buff_shield') {
          aliveTeam.forEach((a) => {
            a.shield += Math.round(a.maxHp * chosen.power * sb);
            if (t === 'team_def_shield' || t === 'team_buff_shield') a.defUp = 3;
            if (t === 'team_buff_shield') a.atkUp = 3;
            a.flash = '🛡️';
          });
          pushLog(`🛡️ ${u.name} casts <strong>${chosen.name}</strong> on the Strike Team!`);
        } else if (t === 'team_heal' || t === 'team_heal_buff' || t === 'team_buff_heal') {
          let tot = 0;
          aliveTeam.forEach((a) => {
            tot += healUnit(a, u.atk * chosen.mult * sb);
            a.burn = 0;
            if (t === 'team_heal_buff') a.atkUp = 3;
            if (t === 'team_buff_heal') { a.atkUp = 3; a.spdUp = 3; }
          });
          pushLog(`💚 ${u.name} casts <strong>${chosen.name}</strong> (+${tot} team HP)!`);
        } else if (t === 'single_heal_shield') {
          const hAmt = healUnit(lowAlly, u.atk * chosen.mult * sb);
          lowAlly.shield += Math.round(lowAlly.maxHp * 0.22);
          pushLog(`💉 ${u.name} uses <strong>${chosen.name}</strong> on ${lowAlly.name} (+${hAmt} HP & Shield)!`);
        } else if (t === 'team_mp_spd') {
          aliveTeam.forEach((a) => { a.mp = Math.min(a.maxMp, a.mp + 28); a.spdUp = 3; a.atb += 25; a.flash = '⚡'; });
          pushLog(`⏳ ${u.name} casts <strong>${chosen.name}</strong> (+28 MP & Haste to squad)!`);
        } else if (t === 'aoe' || t === 'aoe_stun' || t === 'aoe_burn' || t === 'aoe_defdown' || t === 'aoe_lifesteal' || t === 'aoe_team_heal') {
          let tot = 0;
          aliveOpp.forEach((o) => {
            const d = dealDamage(u, o, chosen.mult * sb);
            tot += d;
            if (t === 'aoe_stun' && Math.random() < chosen.stun) o.stun = 1;
            if (t === 'aoe_burn') { o.burn = 3; o.burnDmg = u.atk * chosen.burn; }
            if (t === 'aoe_defdown') o.defDown = 3;
          });
          if (t === 'aoe_lifesteal') healUnit(u, tot * 0.35);
          if (t === 'aoe_team_heal') aliveTeam.forEach((a) => healUnit(a, tot * 0.16));
          pushLog(`✨ ${u.name} unleashes <strong>${chosen.name}</strong> (${tot} total AoE)!`);
        } else if (t === 'pierce') {
          const tgt = pickTarget(oppTeam, false);
          const d = dealDamage(u, tgt, chosen.mult * sb, 0.55);
          pushLog(`🎯 ${u.name} fires <strong>${chosen.name}</strong> at ${tgt.name} for <strong>${d}</strong>!`);
        } else if (t === 'execute') {
          const tgt = pickTarget(oppTeam, true);
          const ex = tgt.hp / tgt.maxHp < 0.5 ? 1.6 : 1.0;
          const d = dealDamage(u, tgt, chosen.mult * sb * ex);
          pushLog(`🗡️ ${u.name} uses <strong>${chosen.name}</strong> on ${tgt.name} for <strong>${d}</strong>!`);
        } else if (t === 'double_hit') {
          const tgt = pickTarget(oppTeam, false);
          const d1 = dealDamage(u, tgt, chosen.mult * sb);
          const tgt2 = tgt.hp > 0 ? tgt : pickTarget(oppTeam, false);
          const d2 = tgt2 ? dealDamage(u, tgt2, chosen.mult * sb) : 0;
          pushLog(`🌙 ${u.name} strikes twice with <strong>${chosen.name}</strong> (${d1 + d2} dmg)!`);
        } else if (t === 'lifesteal') {
          const tgt = pickTarget(oppTeam, false);
          const d = dealDamage(u, tgt, chosen.mult * sb);
          const h = healUnit(u, d * 0.52);
          pushLog(`🩸 ${u.name} uses <strong>${chosen.name}</strong> (${d} dmg, +${h} HP)!`);
        } else if (t === 'single_burn' || t === 'single_stun') {
          const tgt = pickTarget(oppTeam, false);
          const d = dealDamage(u, tgt, chosen.mult * sb);
          if (t === 'single_burn') { tgt.burn = 3; tgt.burnDmg = u.atk * chosen.burn; }
          if (t === 'single_stun' && Math.random() < chosen.stun) tgt.stun = 1;
          pushLog(`⚡ ${u.name} hits ${tgt.name} with <strong>${chosen.name}</strong> for <strong>${d}</strong>!`);
        }
      } else {
        // Enemy AI
        if (u.skill && u.mp >= 55) {
          u.mp = 0;
          if (u.skill === 'heal') {
            const lowE = aliveTeam.reduce((a, b) => (a.hp / a.maxHp < b.hp / b.maxHp ? a : b));
            const h = healUnit(lowE, u.atk * 2.1);
            pushLog(`💉 ${u.name} repairs ${lowE.name} (+${h} HP)!`);
          } else if (u.skill === 'shield') {
            aliveTeam.forEach((e) => { e.shield += Math.round(e.maxHp * 0.22); e.flash = '🛡️'; });
            pushLog(`🛡️ ${u.name} activates Imperial Barrier!`);
          } else if (u.skill === 'aoe' || u.skill === 'aoe_burn' || u.skill === 'emperor') {
            let tot = 0;
            aliveOpp.forEach((a) => {
              const mult = u.skill === 'emperor' ? 1.55 : 1.28;
              tot += dealDamage(u, a, mult);
              if (u.skill === 'aoe_burn' || u.skill === 'emperor') { a.burn = 2; a.burnDmg = u.atk * 0.35; }
            });
            if (u.skill === 'emperor') u.shield += Math.round(u.maxHp * 0.12);
            pushLog(`☠️ <strong>${u.name}</strong> casts Void Cataclysm (${tot} AoE dmg)!`);
          } else if (u.skill === 'stun') {
            const tgt = pickTarget(oppTeam, false);
            const d = dealDamage(u, tgt, 1.45);
            if (Math.random() < 0.45) tgt.stun = 1;
            pushLog(`⚡ ${u.name} slams ${tgt.name} for <strong>${d}</strong>!`);
          } else if (u.skill === 'burn') {
            const tgt = pickTarget(oppTeam, false);
            const d = dealDamage(u, tgt, 1.35);
            tgt.burn = 3; tgt.burnDmg = u.atk * 0.38;
            pushLog(`🔥 ${u.name} scorches ${tgt.name} for <strong>${d}</strong>!`);
          }
        } else {
          const tgt = pickTarget(oppTeam, false);
          const d = dealDamage(u, tgt, 1.0);
          u.mp = Math.min(u.maxMp, u.mp + 24);
          pushLog(`${u.icon} ${u.name} attacks ${tgt.name} for <strong>${d}</strong>`);
        }
      }
    }

    function renderBattleState() {
      const mkUnitCard = (u) => {
        const hpPct = Math.max(0, Math.round((u.hp / u.maxHp) * 100));
        const mpPct = Math.max(0, Math.round((u.mp / u.maxMp) * 100));
        const deadU = u.hp <= 0;
        const badges = [
          u.shield > 0 ? `🛡️${u.shield}` : '',
          u.taunt > 0 ? '🎯Taunt' : '',
          u.atkUp > 0 ? '⬆️ATK' : '',
          u.defUp > 0 ? '⬆️DEF' : '',
          u.defDown > 0 ? '⬇️DEF' : '',
          u.burn > 0 ? '🔥Burn' : '',
          u.stun > 0 ? '💫Stun' : ''
        ].filter(Boolean).join(' ');
        return `<div style="background:${deadU ? '#0b0e17' : u.side === 'enemy' ? '#23101a' : '#111d36'};border:1.5px solid ${deadU ? '#1e293b' : u.flash ? '#fde047' : u.color};border-radius:10px;padding:6px 7px;opacity:${deadU ? '0.4' : '1'};">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900;color:${u.color};">
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.icon} ${u.name} ${u.lv ? 'Lv' + u.lv : ''}</span>
            <span>${u.flash || (deadU ? '💀' : '')}</span>
          </div>
          <div style="height:6px;background:#090d1a;border-radius:4px;overflow:hidden;margin-top:4px;"><div style="height:100%;width:${hpPct}%;background:${u.side === 'enemy' ? '#ef4444' : '#22c55e'};transition:width 0.15s;"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#e2e8f0;margin-top:2px;"><span>HP ${u.hp}/${u.maxHp}</span><span>MP ${u.mp}/${u.maxMp}</span></div>
          <div style="height:4px;background:#090d1a;border-radius:3px;overflow:hidden;margin-top:2px;"><div style="height:100%;width:${mpPct}%;background:#38bdf8;"></div></div>
          ${badges ? `<div style="font-size:9px;color:#fde047;margin-top:3px;">${badges}</div>` : ''}
        </div>`;
      };
      enemyWrap.innerHTML = foes.map(mkUnitCard).join('');
      allyWrap.innerHTML = allies.map(mkUnitCard).join('');
      logBox.innerHTML = logs.map((l, i) => `<div style="opacity:${1 - i * 0.12};">${l}</div>`).join('');
    }

    function finishBattle(won) {
      finished = true;
      stopTimer();
      const expGain = won ? stageObj.exp : Math.round(stageObj.exp * 0.4);
      const levelUps = [];
      sv.squad.forEach((id) => {
        const p = sv.heroes[id] || { lv: 1, exp: 0 };
        p.exp += expGain;
        let ups = 0;
        while (p.lv < 50 && p.exp >= expNeededFor(p.lv)) {
          p.exp -= expNeededFor(p.lv);
          p.lv++;
          ups++;
        }
        sv.heroes[id] = p;
        if (ups > 0) {
          const def = STRIKE_HEROES.find((h) => h.id === id);
          levelUps.push(`⬆️ ${def.name} reached <strong>Lv ${p.lv}</strong>${p.lv === 5 ? ' (🌟 Ultimate Unlocked!)' : ''}!`);
        }
      });

      let rewardLine = '';
      if (won) {
        sfx.jackpot();
        if (stageObj.endlessWave) {
          if (stageObj.endlessWave > (sv.endlessBestWave || 0)) sv.endlessBestWave = stageObj.endlessWave;
          addGold(stageObj.gold);
          state.diamonds += stageObj.dia;
          saveState();
          rewardLine = `Wave ${stageObj.endlessWave} Reward: <strong>+${stageObj.gold.toLocaleString()}g</strong> & <strong>+${stageObj.dia}💎</strong>`;
        } else {
          const firstClear = sv.highestCleared < stageObj.stage;
          if (firstClear) {
            sv.highestCleared = stageObj.stage;
            addGold(stageObj.gold);
            state.diamonds += stageObj.dia;
            saveState();
            rewardLine = `First Clear Reward: <strong>+${stageObj.gold.toLocaleString()}g</strong> & <strong>+${stageObj.dia}💎</strong>`;
          } else {
            const rGold = Math.round(stageObj.gold * 0.35);
            addGold(rGold);
            rewardLine = `Replay Reward: <strong>+${rGold.toLocaleString()}g</strong>`;
          }
          if (stageObj.final) { sv.liberated = true; setBgmTheme('victory'); }
        }
      } else {
        sfx.hurt();
        rewardLine = `Consolation Training: Your Strike Team still earned <strong>+${expGain} EXP</strong> to grow stronger!`;
      }
      saveEmpireSave(sv);

      resultBox.style.display = 'flex';
      resultBox.innerHTML = `
        <div style="background:${won ? (stageObj.final ? 'linear-gradient(135deg,#1e1b4b,#064e3b)' : '#0f291e') : '#2a0f18'};border:2px solid ${won ? '#fde047' : '#fb7185'};border-radius:14px;padding:14px;text-align:center;">
          <div style="font-size:18px;font-weight:900;color:${won ? '#fde047' : '#fb7185'};">${won ? (stageObj.final ? '🌌 EMPIRE DESTROYED — UNIVERSE LIBERATED!' : `🏆 STAGE ${stageObj.stage} CLEARED!`) : '💀 STRIKE TEAM DEFEATED'}</div>
          ${won && stageObj.final ? '<div style="font-size:12px;color:#a7f3d0;margin-top:6px;line-height:1.45;">Emperor Vexarion\'s Dread Citadel shatters into stardust! Across Xylar Prime, Terra Nova, Aetherion-9, Feralia Wilds, and Concordia Prime, billions cheer as peace returns to the cosmos forever.</div>' : ''}
          <div style="font-size:12px;color:#e2e8f0;margin-top:6px;">+${expGain} EXP to all 5 squad members · ${rewardLine}</div>
          ${levelUps.length ? `<div style="margin-top:6px;font-size:11.5px;color:#4ade80;">${levelUps.join('<br>')}</div>` : ''}
        </div>`;

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;justify-content:center;';
      if (won && stageObj.endlessWave) {
        const nextW = stageObj.endlessWave + 1;
        const nextBtn = document.createElement('button');
        nextBtn.className = 'act-btn'; nextBtn.style.cssText = 'padding:10px 14px;font-size:12px;background:linear-gradient(180deg,#e879f9,#9333ea);color:#fff;';
        nextBtn.textContent = `🌌 Next: Wave ${nextW}`;
        nextBtn.addEventListener('click', () => launchAutoBattle(buildEndlessWave(nextW)));
        row.appendChild(nextBtn);
      } else if (won && stageObj.stage < 20) {
        const nextSt = EMPIRE_STAGES[stageObj.stage];
        const nextBtn = document.createElement('button');
        nextBtn.className = 'act-btn'; nextBtn.style.cssText = 'padding:10px 14px;font-size:12px;';
        nextBtn.textContent = `⚔️ Next: Stage ${nextSt.stage}`;
        nextBtn.addEventListener('click', () => launchAutoBattle(nextSt));
        row.appendChild(nextBtn);
      }
      const retryBtn = document.createElement('button');
      retryBtn.className = 'act-btn'; retryBtn.style.cssText = 'padding:10px 12px;font-size:12px;background:#38bdf8;color:#031520;';
      retryBtn.textContent = '🔄 Replay Stage';
      retryBtn.addEventListener('click', () => launchAutoBattle(stageObj));
      const sqBtn = document.createElement('button');
      sqBtn.className = 'act-btn'; sqBtn.style.cssText = 'padding:10px 12px;font-size:12px;background:#334155;color:#fff;';
      sqBtn.textContent = '👥 Squad / Stages';
      sqBtn.addEventListener('click', () => { view = 'stages'; render(); });
      row.append(retryBtn, sqBtn);
      resultBox.appendChild(row);
    }

    function stepBattle() {
      if (finished) return;
      const aliveAllies = allies.filter((u) => u.hp > 0);
      const aliveFoes = foes.filter((u) => u.hp > 0);
      if (!aliveFoes.length) { finishBattle(true); return; }
      if (!aliveAllies.length) { finishBattle(false); return; }

      // Advance ATB until at least one unit reaches 100
      const all = [...aliveAllies, ...aliveFoes];
      let actor = null;
      for (let guard = 0; guard < 40 && !actor; guard++) {
        all.forEach((u) => { u.atb += u.spd * (u.spdUp > 0 ? 1.3 : 1) * 0.45; });
        const ready = all.filter((u) => u.atb >= 100).sort((a, b) => b.atb - a.atb);
        if (ready.length) actor = ready[0];
      }
      if (actor) {
        actor.atb -= 100;
        executeTurn(actor);
      }
      renderBattleState();
      if (!foes.some((u) => u.hp > 0)) finishBattle(true);
      else if (!allies.some((u) => u.hp > 0)) finishBattle(false);
    }

    function restartLoop() {
      stopTimer();
      battleTimer = setInterval(stepBattle, Math.round(560 / battleSpeed));
    }

    renderBattleState();
    restartLoop();
  }

  render();
}
