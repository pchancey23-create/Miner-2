import { Mine3DRenderer } from './render3d.js?v=12';
import { state, addGold, saveState } from './economy.js?v=21';
import { sfx } from './sfx.js?v=1';

const INF_SAVE_KEY = 'gem_miner_infinite_v1';

// ONE-TIME PERSISTENT MILESTONE REWARDS (Persist through death, cannot be claimed twice!)
export const INFINITE_MILESTONES = [
  { floor: 3, title: '🏅 Abyssal Scout', gold: 1000, dia: 5 },
  { floor: 5, title: '⚔️ Boss Slayer', gold: 5000, dia: 15 },
  { floor: 10, title: '🔥 Iron Delver', gold: 25000, dia: 35 },
  { floor: 15, title: '⚡ Void Breaker', gold: 75000, dia: 60 },
  { floor: 25, title: '👑 Deep Sovereign', gold: 250000, dia: 120 },
  { floor: 40, title: '🌌 Immortal Legend', gold: 1000000, dia: 250 }
];

// 9 RUN-ONLY EQUIPMENT SLOTS (All gear & bonuses are lost when the run ends!)
const EQUIP_SLOTS = [
  { key: 'mainHand', label: 'Main Weapon', icon: '⚔️' },
  { key: 'offHand', label: 'Off-Hand / Shield', icon: '🛡️' },
  { key: 'tool', label: 'Mining Tool', icon: '⛏️' },
  { key: 'helmet', label: 'Helmet', icon: '🪖' },
  { key: 'tunic', label: 'Tunic', icon: '👕' },
  { key: 'gloves', label: 'Gloves', icon: '🧤' },
  { key: 'belt', label: 'Belt', icon: '🥋' },
  { key: 'pants', label: 'Pants', icon: '👖' },
  { key: 'accessory', label: 'Accessory', icon: '💍' }
];

const RARITIES = [
  { id: 'common', name: 'Common', color: '#cbd5e1', mult: 1.0, salvageHp: 8, salvageScore: 25 },
  { id: 'uncommon', name: 'Uncommon', color: '#4ade80', mult: 1.35, salvageHp: 12, salvageScore: 50 },
  { id: 'rare', name: 'Rare', color: '#38bdf8', mult: 1.75, salvageHp: 18, salvageScore: 90 },
  { id: 'epic', name: 'Epic', color: '#c084fc', mult: 2.3, salvageHp: 26, salvageScore: 160 },
  { id: 'mythic', name: 'Mythic', color: '#fde047', mult: 3.1, salvageHp: 40, salvageScore: 300 }
];

const ITEM_TEMPLATES = {
  mainHand: [
    { name: 'Iron Cutlass', icon: '🗡️', dps: 10, crit: 0.03 },
    { name: 'Crystal Broadsword', icon: '⚔️', dps: 14, crit: 0.04 },
    { name: 'Obsidian Waraxe', icon: '🪓', dps: 17, maxHp: 8 },
    { name: 'Plasma Halberd', icon: '🔱', dps: 15, crit: 0.06, vamp: 2 },
    { name: 'Star-Crown Greatsword', icon: '🌟', dps: 20, crit: 0.07, maxHp: 14 }
  ],
  offHand: [
    { name: 'Oak Buckler', icon: '🛡️', armor: 0.05, maxHp: 14 },
    { name: 'Spiked Dirk', icon: '🔪', dps: 8, crit: 0.05 },
    { name: 'Aegis Heater Shield', icon: '🔰', armor: 0.08, maxHp: 22 },
    { name: 'Twin Void Fang', icon: '⚡', dps: 11, crit: 0.07, vamp: 3 },
    { name: 'Star-Forged Bulwark', icon: '💠', armor: 0.11, maxHp: 30, regen: 1.2 }
  ],
  tool: [
    { name: 'Steel Pickaxe', icon: '⛏️', minePct: 0.22, dps: 4 },
    { name: 'Crag Maul', icon: '🔨', minePct: 0.16, dps: 11 },
    { name: 'Trench Shovel', icon: '🪏', minePct: 0.28, movePct: 0.05 },
    { name: 'Plasma Bore-Drill', icon: '⚙️', minePct: 0.36, dps: 8 },
    { name: 'Star-Crown Mattock', icon: '✨', minePct: 0.44, dps: 13, crit: 0.04 }
  ],
  helmet: [
    { name: 'Miner Hardhat', icon: '⛑️', maxHp: 15, armor: 0.03 },
    { name: 'Iron Greathelm', icon: '🪖', maxHp: 22, armor: 0.05 },
    { name: 'Crystal Visor', icon: '🥽', maxHp: 18, crit: 0.05, armor: 0.04 },
    { name: 'Astral Crown', icon: '👑', maxHp: 28, armor: 0.07, regen: 1.2 }
  ],
  tunic: [
    { name: 'Padded Tunic', icon: '👕', maxHp: 22, armor: 0.04 },
    { name: 'Chainmail Hauberk', icon: '🦺', maxHp: 30, armor: 0.07 },
    { name: 'Obsidian Coat', icon: '🧥', maxHp: 36, armor: 0.09, regen: 1.0 },
    { name: 'Star-Plate Tunic', icon: '🛡️', maxHp: 45, armor: 0.11, regen: 1.8 }
  ],
  gloves: [
    { name: 'Leather Work Mitts', icon: '🧤', minePct: 0.12, dps: 5 },
    { name: 'Steel Gauntlets', icon: '🥊', dps: 9, armor: 0.03 },
    { name: 'Thunder Grips', icon: '⚡', dps: 11, crit: 0.06, minePct: 0.14 },
    { name: 'Vampiric Claws', icon: '🩸', dps: 10, vamp: 4, crit: 0.04 }
  ],
  belt: [
    { name: 'Utility Belt', icon: '🥋', maxHp: 14, minePct: 0.10 },
    { name: 'Champion Sash', icon: '🎗️', maxHp: 20, dps: 6, regen: 1.0 },
    { name: 'Titan Girdle', icon: '⛓️', maxHp: 30, armor: 0.05, regen: 1.5 },
    { name: 'Bloodstone Belt', icon: '💎', maxHp: 24, vamp: 4, dps: 7 }
  ],
  pants: [
    { name: 'Reinforced Denim', icon: '👖', maxHp: 16, movePct: 0.07 },
    { name: 'Iron Greaves', icon: '🥾', maxHp: 24, armor: 0.05, movePct: 0.05 },
    { name: 'Shadow Leggings', icon: '🌑', movePct: 0.14, crit: 0.05, maxHp: 14 },
    { name: 'Voidwalker Cuisses', icon: '🌌', maxHp: 28, armor: 0.06, movePct: 0.12 }
  ],
  accessory: [
    { name: 'Lucky Quartz Charm', icon: '🍀', crit: 0.08, minePct: 0.12 },
    { name: 'Crimson Leech Ring', icon: '💍', vamp: 6, dps: 6 },
    { name: 'Heartstone Amulet', icon: '📿', maxHp: 28, regen: 2.2 },
    { name: 'Quicksilver Brooch', icon: '🪽', movePct: 0.15, dps: 8, crit: 0.05 },
    { name: 'Star-Core Pendant', icon: '🌟', maxHp: 25, dps: 12, armor: 0.05, regen: 1.5 }
  ]
};

let nextItemUid = 1;
function rollLootItem(floor, forceMinRarity = 0) {
  const slotObj = EQUIP_SLOTS[Math.floor(Math.random() * EQUIP_SLOTS.length)];
  const rRoll = Math.random() + Math.min(0.35, (floor - 1) * 0.025);
  let rIdx = rRoll > 1.05 ? 4 : rRoll > 0.86 ? 3 : rRoll > 0.62 ? 2 : rRoll > 0.34 ? 1 : 0;
  if (rIdx < forceMinRarity) rIdx = forceMinRarity;
  const rar = RARITIES[rIdx];
  const pool = ITEM_TEMPLATES[slotObj.key];
  const tmpl = pool[Math.floor(Math.random() * pool.length)];
  const scale = rar.mult * (1 + (floor - 1) * 0.11);
  const stats = {};
  if (tmpl.maxHp) stats.maxHp = Math.max(4, Math.round(tmpl.maxHp * scale));
  if (tmpl.dps) stats.dps = Math.max(2, Math.round(tmpl.dps * scale));
  if (tmpl.armor) stats.armor = Math.min(0.22, +(tmpl.armor * Math.min(2.2, rar.mult * (1 + (floor - 1) * 0.03))).toFixed(3));
  if (tmpl.minePct) stats.minePct = +(tmpl.minePct * Math.min(2.4, rar.mult * (1 + (floor - 1) * 0.035))).toFixed(2);
  if (tmpl.movePct) stats.movePct = Math.min(0.32, +(tmpl.movePct * Math.min(2.0, rar.mult * (1 + (floor - 1) * 0.02))).toFixed(2));
  if (tmpl.crit) stats.crit = Math.min(0.28, +(tmpl.crit * Math.min(2.2, rar.mult * (1 + (floor - 1) * 0.025))).toFixed(3));
  if (tmpl.vamp) stats.vamp = Math.max(1, Math.round(tmpl.vamp * scale * 0.75));
  if (tmpl.regen) stats.regen = +(tmpl.regen * scale * 0.7).toFixed(1);
  return {
    uid: nextItemUid++,
    slot: slotObj.key,
    slotLabel: slotObj.label,
    name: `${rar.id === 'common' ? '' : rar.name + ' '}${tmpl.name}`.trim(),
    icon: tmpl.icon,
    rarity: rar,
    floor,
    stats
  };
}

function formatItemStats(s) {
  const parts = [];
  if (s.dps) parts.push(`+${s.dps} DPS`);
  if (s.maxHp) parts.push(`+${s.maxHp} HP`);
  if (s.armor) parts.push(`+${Math.round(s.armor * 100)}% Arm`);
  if (s.minePct) parts.push(`+${Math.round(s.minePct * 100)}% Mine`);
  if (s.movePct) parts.push(`+${Math.round(s.movePct * 100)}% Spd`);
  if (s.crit) parts.push(`+${Math.round(s.crit * 100)}% Crit`);
  if (s.vamp) parts.push(`+${s.vamp} Vamp`);
  if (s.regen) parts.push(`+${s.regen}/s Reg`);
  return parts.join(' · ') || 'No stats';
}

function itemPowerScore(item) {
  if (!item) return 0;
  const s = item.stats;
  return (s.dps || 0) * 3 + (s.maxHp || 0) * 1.4 + (s.armor || 0) * 420 + (s.minePct || 0) * 120 + (s.movePct || 0) * 150 + (s.crit || 0) * 260 + (s.vamp || 0) * 5 + (s.regen || 0) * 12;
}

// RUN-ONLY ROGUELIKE UPGRADES (ALL LOST UPON DEATH!)
const RUN_UPGRADES = [
  { id: 'hp', name: '❤️ Titan Vitality', desc: '+30 Max HP & Heal +40 HP now', apply: (r) => { r.baseMaxHp += 30; r.hp += 40; } },
  { id: 'pick', name: '⛏️ Diamond Edge', desc: '+24% faster rock mining speed', apply: (r) => { r.baseMineMult *= 1.24; } },
  { id: 'dps', name: '⚔️ Brutal Strikes', desc: '+30% base combat DPS', apply: (r) => { r.baseDps = Math.round(r.baseDps * 1.3); } },
  { id: 'armor', name: '🛡️ Obsidian Plate', desc: '+12% Damage Reduction (cap 70%)', apply: (r) => { r.baseArmor += 0.12; } },
  { id: 'spd', name: '💨 Shadow Boots', desc: '+16% movement speed', apply: (r) => { r.baseMoveSpeed *= 1.16; } },
  { id: 'vamp', name: '🩸 Vampiric Fang', desc: '+10 HP restored every monster kill', apply: (r) => { r.baseVamp += 10; } },
  { id: 'regen', name: '💚 Bio-Regeneration', desc: '+2.5 HP/sec passive healing', apply: (r) => { r.baseRegen += 2.5; } },
  { id: 'crit', name: '💥 Executioner Crit', desc: '+18% chance for 2.2× critical hits', apply: (r) => { r.baseCrit += 0.18; } },
  { id: 'frost', name: '❄️ Frost Nova Aura', desc: 'Monsters move 22% slower near you', apply: (r) => { r.frost = Math.min(0.55, r.frost + 0.22); } },
  { id: 'heal', name: '🧪 Full Elixir', desc: 'Restore 100% HP & +12% base DPS', apply: (r) => { r.baseDps = Math.round(r.baseDps * 1.12); r._fullHeal = true; } }
];

const INF_THEMES = [
  { name: 'Abyssal Caverns', bg: '#162038', floor: '#334155', rock: '#64748b', vein: '#38bdf8' },
  { name: 'Obsidian Rift', bg: '#221438', floor: '#3b2458', rock: '#6b4c8a', vein: '#e879f9' },
  { name: 'Magma Depths', bg: '#2d1216', floor: '#4c1d24', rock: '#7f1d1d', vein: '#fb923c' },
  { name: 'Void Singularity', bg: '#0c1d2e', floor: '#1e3a5f', rock: '#334155', vein: '#00ff9d' }
];

export function loadInfiniteMeta() {
  try {
    const raw = localStorage.getItem(INF_SAVE_KEY);
    if (!raw) return { bestFloor: 0, bestScore: 0, runs: 0, claimedMilestones: [] };
    const p = JSON.parse(raw);
    return {
      bestFloor: p.bestFloor || 0,
      bestScore: p.bestScore || 0,
      runs: p.runs || 0,
      claimedMilestones: Array.isArray(p.claimedMilestones) ? p.claimedMilestones : []
    };
  } catch { return { bestFloor: 0, bestScore: 0, runs: 0, claimedMilestones: [] }; }
}

function saveInfiniteMeta(meta) {
  try { localStorage.setItem(INF_SAVE_KEY, JSON.stringify(meta)); } catch {}
}

export function resetInfiniteMeta() {
  try { localStorage.removeItem(INF_SAVE_KEY); } catch {}
}

let activeInfCleanup = null;
export function stopInfiniteMode() {
  if (activeInfCleanup) { activeInfCleanup(); activeInfCleanup = null; }
}

export function startInfiniteMode(mountEl, onExitToMenu, settings = { shake: true }) {
  stopInfiniteMode();
  mountEl.innerHTML = '';
  mountEl.style.display = 'flex';

  const meta = loadInfiniteMeta();
  meta.runs++;
  saveInfiniteMeta(meta);

  // Completely isolated base-stat & gear run state (ALL lost on death / new run!)
  const run = {
    floor: 1, score: 0, kills: 0, rocksMined: 0,
    baseMaxHp: 100, baseDps: 50, baseMoveSpeed: 1.48, baseMineMult: 1,
    baseArmor: 0, baseVamp: 0, baseRegen: 0, baseCrit: 0.05, frost: 0,
    hp: 100, maxHp: 100, dps: 50, moveSpeed: 1.48, mineSpeedMult: 1,
    armor: 0, vamp: 0, regen: 0, crit: 0.05,
    equipped: { mainHand: null, offHand: null, tool: null, helmet: null, tunic: null, gloves: null, belt: null, pants: null, accessory: null },
    bag: [],
    unseenLoot: 0,
    newMilestones: []
  };

  function recalcStats(adjustHpDelta = true) {
    const prevMax = run.maxHp;
    let eqHp = 0, eqDps = 0, eqArm = 0, eqMine = 0, eqMove = 0, eqCrit = 0, eqVamp = 0, eqReg = 0;
    for (const sl of EQUIP_SLOTS) {
      const it = run.equipped[sl.key];
      if (!it) continue;
      eqHp += it.stats.maxHp || 0;
      eqDps += it.stats.dps || 0;
      eqArm += it.stats.armor || 0;
      eqMine += it.stats.minePct || 0;
      eqMove += it.stats.movePct || 0;
      eqCrit += it.stats.crit || 0;
      eqVamp += it.stats.vamp || 0;
      eqReg += it.stats.regen || 0;
    }
    run.maxHp = Math.round(run.baseMaxHp + eqHp);
    run.dps = Math.round(run.baseDps + eqDps);
    run.armor = Math.min(0.75, run.baseArmor + eqArm);
    run.mineSpeedMult = +(run.baseMineMult * (1 + eqMine)).toFixed(3);
    run.moveSpeed = +(run.baseMoveSpeed * (1 + eqMove)).toFixed(3);
    run.crit = Math.min(0.85, run.baseCrit + eqCrit);
    run.vamp = Math.round(run.baseVamp + eqVamp);
    run.regen = +(run.baseRegen + eqReg).toFixed(1);
    if (run._fullHeal) {
      run.hp = run.maxHp;
      run._fullHeal = false;
    } else if (adjustHpDelta && run.maxHp > prevMax) {
      run.hp = Math.min(run.maxHp, run.hp + (run.maxHp - prevMax));
    } else {
      run.hp = Math.min(run.maxHp, run.hp);
    }
  }
  recalcStats(false);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;flex-direction:column;background:#090d1a;overflow:hidden;';

  // HUD
  const hud = document.createElement('div');
  hud.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:5px;padding:7px 8px;background:linear-gradient(180deg,#1e1033,#0f0a1e);border-bottom:1px solid #a855f7;font-size:11.5px;font-weight:900;z-index:5;';
  const hudLeft = document.createElement('div'); hudLeft.style.color = '#e879f9';
  const hudMid = document.createElement('div'); hudMid.style.color = '#fb7185';
  const hudRight = document.createElement('div'); hudRight.style.cssText = 'display:flex;align-items:center;gap:5px;';
  const scoreLbl = document.createElement('span'); scoreLbl.style.color = '#fde047';
  const gearBtn = document.createElement('button');
  gearBtn.style.cssText = 'background:linear-gradient(180deg,#38bdf8,#0284c7);border:1px solid #7dd3fc;color:#031520;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:900;cursor:pointer;';
  gearBtn.textContent = '🎒 Gear';
  const quitBtn = document.createElement('button');
  quitBtn.textContent = '🏠';
  quitBtn.style.cssText = 'background:#1e293b;border:1px solid #475569;color:#f8fafc;border-radius:8px;padding:4px 7px;font-size:11px;font-weight:900;cursor:pointer;';
  quitBtn.addEventListener('click', () => { stopInfiniteMode(); onExitToMenu(); });
  hudRight.append(scoreLbl, gearBtn, quitBtn);
  hud.append(hudLeft, hudMid, hudRight);

  const subBar = document.createElement('div');
  subBar.style.cssText = 'background:#120d24;border-bottom:1px solid #2e1d4d;padding:4px 10px;font-size:11px;font-weight:700;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';

  const stage = document.createElement('div');
  stage.style.cssText = 'position:relative;flex:1;overflow:hidden;background:#090d1a;';
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  const fxCanvas = document.createElement('canvas'); fxCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
  const joyBase = document.createElement('div');
  joyBase.style.cssText = 'position:absolute;width:108px;height:108px;border-radius:50%;background:rgba(232,121,249,0.16);border:2px solid rgba(232,121,249,0.6);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;z-index:12;transition:opacity 0.12s;';
  const joyKnob = document.createElement('div');
  joyKnob.style.cssText = 'width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f0abfc,#9333ea);border:2px solid #fae8ff;';
  joyBase.appendChild(joyKnob);

  const modal = document.createElement('div');
  modal.style.cssText = 'position:absolute;inset:0;z-index:25;display:none;flex-direction:column;align-items:center;justify-content:flex-start;padding:12px;background:rgba(6,8,18,0.94);gap:10px;overflow-y:auto;';

  stage.append(canvas, fxCanvas, joyBase, modal);
  wrap.append(hud, subBar, stage);
  mountEl.appendChild(wrap);

  const GRID = 21, CENTER = 10;
  const view3d = new Mine3DRenderer(canvas, fxCanvas, GRID);
  const onResize = () => view3d.resize();
  window.addEventListener('resize', onResize);

  let map = [], elev = [], player = { x: CENTER, y: CENTER }, playerAngle = 0, stepPhase = 0, shakeAmt = 0;
  let digging = null, boss = null, paused = false, dead = false, stunUntil = 0;
  const enemies = [], floats = [];
  let enemyId = 1, rafId = null, lastFrame = performance.now();

  // Touch / Mouse Floating Joystick
  let joyActive = false, joyTouchId = null, joyOX = 0, joyOY = 0, joyX = 0, joyY = 0;
  const showJoy = (cx, cy) => { const r = stage.getBoundingClientRect(); joyOX = cx; joyOY = cy; joyBase.style.left = `${cx - r.left - 54}px`; joyBase.style.top = `${cy - r.top - 54}px`; joyBase.style.opacity = '1'; joyKnob.style.transform = 'translate(0,0)'; };
  const moveJoy = (cx, cy) => { let dx = cx - joyOX, dy = cy - joyOY; const d = Math.hypot(dx, dy), maxR = 40; if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; } joyKnob.style.transform = `translate(${dx}px,${dy}px)`; joyX = d < 6 ? 0 : dx / maxR; joyY = d < 6 ? 0 : dy / maxR; };
  const resetJoy = () => { joyActive = false; joyTouchId = null; joyX = 0; joyY = 0; joyBase.style.opacity = '0'; joyKnob.style.transform = 'translate(0,0)'; };

  stage.addEventListener('touchstart', (e) => { if (paused || dead || e.target.closest('button')) return; const t = e.changedTouches[0]; if (!t) return; e.preventDefault(); joyActive = true; joyTouchId = t.identifier; showJoy(t.clientX, t.clientY); }, { passive: false });
  stage.addEventListener('touchmove', (e) => { if (!joyActive) return; for (const t of e.changedTouches) if (t.identifier === joyTouchId) { e.preventDefault(); moveJoy(t.clientX, t.clientY); break; } }, { passive: false });
  stage.addEventListener('touchend', (e) => { for (const t of e.changedTouches) if (t.identifier === joyTouchId) resetJoy(); });
  stage.addEventListener('mousedown', (e) => { if (paused || dead || e.target.closest('button')) return; joyActive = true; showJoy(e.clientX, e.clientY); });
  const onMM = (e) => { if (joyActive && joyTouchId === null) moveJoy(e.clientX, e.clientY); };
  const onMU = () => { if (joyActive && joyTouchId === null) resetJoy(); };
  window.addEventListener('mousemove', onMM);
  window.addEventListener('mouseup', onMU);

  const addFloat = (wx, wz, text, color, life = 55, wy = 1.2) => floats.push({ wx, wy, wz, text, color, life });
  const countRocks = () => { let n = 0; for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (map[y][x] >= 1 && map[y][x] <= 3) n++; return n; };

  function awardLootDrop(wx, wz, forceMinRarity = 0) {
    const it = rollLootItem(run.floor, forceMinRarity);
    if (run.bag.length >= 18) {
      // Auto-salvage oldest weakest item if bag is full
      run.hp = Math.min(run.maxHp, run.hp + it.rarity.salvageHp);
      run.score += it.rarity.salvageScore;
      addFloat(wx, wz, `♻️ Bag Full: +${it.rarity.salvageHp} HP`, '#94a3b8', 55, 1.45);
      return;
    }
    run.bag.unshift(it);
    run.unseenLoot++;
    addFloat(wx, wz, `🎁 ${it.icon} ${it.name}!`, it.rarity.color, 72, 1.55);
  }

  function openGearModal() {
    if (dead) return;
    paused = true; resetJoy(); run.unseenLoot = 0;
    modal.innerHTML = ''; modal.style.display = 'flex';
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:400px;background:#11182b;border:2px solid #38bdf8;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:9px;margin:auto 0;';

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    topRow.innerHTML = `<div><div style="font-size:15px;font-weight:900;color:#fde047;">🎒 Run Equipment Inventory</div><div class="sub" style="color:#94a3b8;">Bonuses apply only to this run (lost on death)</div></div>`;
    const closeBtn = document.createElement('button');
    closeBtn.className = 'act-btn'; closeBtn.textContent = '✖ Resume';
    closeBtn.style.cssText = 'padding:6px 10px;font-size:11px;background:#334155;color:#fff;';
    closeBtn.addEventListener('click', () => { modal.style.display = 'none'; paused = false; });
    topRow.appendChild(closeBtn);
    box.appendChild(topRow);

    // Live effective stat strip
    const statStrip = document.createElement('div');
    statStrip.style.cssText = 'background:#090d1a;border:1px solid #263554;border-radius:10px;padding:7px 9px;font-size:11px;font-weight:800;color:#e2e8f0;line-height:1.5;';
    statStrip.innerHTML = `❤️ HP: <span style="color:#fb7185">${Math.ceil(run.hp)}/${run.maxHp}</span> · ⚔️ DPS: <span style="color:#fde047">${run.dps}</span> · 🛡️ Arm: <span style="color:#38bdf8">${Math.round(run.armor * 100)}%</span><br>⛏️ Mine: <span style="color:#a78bfa">${Math.round(run.mineSpeedMult * 100)}%</span> · 💨 Spd: <span style="color:#34d399">${run.moveSpeed.toFixed(2)}</span> · 💥 Crit: ${Math.round(run.crit * 100)}% · 🩸 Vamp: ${run.vamp} · 💚 Reg: ${run.regen}/s`;
    box.appendChild(statStrip);

    // 9 Equipment Slots Grid
    const eqTitle = document.createElement('div');
    eqTitle.style.cssText = 'font-size:11px;font-weight:900;color:#38bdf8;text-transform:uppercase;';
    eqTitle.textContent = 'Equipped Gear (9 Slots — Tap slot to unequip)';
    box.appendChild(eqTitle);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;';
    EQUIP_SLOTS.forEach((sl) => {
      const it = run.equipped[sl.key];
      const cell = document.createElement('button');
      cell.style.cssText = `text-align:left;background:${it ? '#162038' : '#0b1020'};border:1.5px solid ${it ? it.rarity.color : '#24324d'};border-radius:10px;padding:6px;color:#fff;cursor:pointer;min-height:66px;display:flex;flex-direction:column;justify-content:space-between;`;
      cell.innerHTML = `<div style="font-size:9.5px;font-weight:800;color:#94a3b8;">${sl.icon} ${sl.label}</div>` +
        (it
          ? `<div style="font-size:11px;font-weight:900;color:${it.rarity.color};line-height:1.2;">${it.icon} ${it.name}</div><div style="font-size:9.5px;color:#cbd5e1;line-height:1.2;">${formatItemStats(it.stats)}</div>`
          : `<div style="font-size:10px;color:#475569;font-style:italic;">Empty</div>`);
      if (it) {
        cell.addEventListener('click', () => {
          if (run.bag.length >= 18) return;
          run.bag.unshift(it);
          run.equipped[sl.key] = null;
          recalcStats(false); sfx.coin(); openGearModal();
        });
      }
      grid.appendChild(cell);
    });
    box.appendChild(grid);

    // Bag Header + Salvage Junk button
    const bagHdr = document.createElement('div');
    bagHdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-top:2px;';
    bagHdr.innerHTML = `<div style="font-size:11px;font-weight:900;color:#e879f9;text-transform:uppercase;">Run Bag (${run.bag.length}/18)</div>`;
    if (run.bag.length > 0) {
      const salvAll = document.createElement('button');
      salvAll.className = 'act-btn';
      salvAll.style.cssText = 'padding:4px 8px;font-size:10px;background:#475569;color:#fff;';
      salvAll.textContent = '♻️ Salvage Weaker';
      salvAll.addEventListener('click', () => {
        let count = 0, hpSum = 0, scSum = 0;
        run.bag = run.bag.filter((it) => {
          const cur = run.equipped[it.slot];
          if (cur && itemPowerScore(it) <= itemPowerScore(cur)) {
            count++; hpSum += it.rarity.salvageHp; scSum += it.rarity.salvageScore;
            return false;
          }
          return true;
        });
        if (count > 0) {
          run.hp = Math.min(run.maxHp, run.hp + hpSum);
          run.score += scSum; sfx.coin(); openGearModal();
        }
      });
      bagHdr.appendChild(salvAll);
    }
    box.appendChild(bagHdr);

    if (run.bag.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'sub';
      empty.style.cssText = 'text-align:center;padding:10px;background:#0b1020;border-radius:10px;color:#64748b;';
      empty.textContent = 'Kill monsters, mine rich crystal veins, or clear floors to loot run equipment!';
      box.appendChild(empty);
    } else {
      run.bag.forEach((it, idx) => {
        const cur = run.equipped[it.slot];
        const diff = itemPowerScore(it) - itemPowerScore(cur);
        const cmpBadge = !cur ? '<span style="color:#4ade80;font-weight:900;">NEW SLOT</span>' : diff > 2 ? '<span style="color:#4ade80;font-weight:900;">▲ UPGRADE</span>' : diff < -2 ? '<span style="color:#fb7185;font-weight:900;">▼ WEAKER</span>' : '<span style="color:#fde047;font-weight:900;">≈ SIDEGRADE</span>';
        const row = document.createElement('div');
        row.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:8px;background:#162038;border:1px solid ${it.rarity.color};border-radius:10px;padding:8px;`;
        row.innerHTML = `<div style="min-width:0;"><div style="font-size:12px;font-weight:900;color:${it.rarity.color};">${it.icon} ${it.name} ${cmpBadge}</div><div class="sub" style="color:#94a3b8;">${it.slotLabel} · F${it.floor} · ${formatItemStats(it.stats)}</div></div>`;
        const btns = document.createElement('div');
        btns.style.cssText = 'display:flex;gap:4px;flex-shrink:0;';
        const eqBtn = document.createElement('button');
        eqBtn.className = 'act-btn'; eqBtn.style.cssText = 'padding:5px 8px;font-size:10.5px;';
        eqBtn.textContent = 'Equip';
        eqBtn.addEventListener('click', () => {
          const prev = run.equipped[it.slot];
          run.equipped[it.slot] = it;
          run.bag.splice(idx, 1);
          if (prev) run.bag.splice(idx, 0, prev);
          recalcStats(true); sfx.jackpot(); openGearModal();
        });
        const svBtn = document.createElement('button');
        svBtn.className = 'act-btn'; svBtn.style.cssText = 'padding:5px 7px;font-size:10.5px;background:#334155;color:#e2e8f0;';
        svBtn.textContent = `♻️ +${it.rarity.salvageHp}HP`;
        svBtn.addEventListener('click', () => {
          run.bag.splice(idx, 1);
          run.hp = Math.min(run.maxHp, run.hp + it.rarity.salvageHp);
          run.score += it.rarity.salvageScore;
          sfx.coin(); openGearModal();
        });
        btns.append(eqBtn, svBtn);
        row.appendChild(btns);
        box.appendChild(row);
      });
    }

    modal.appendChild(box);
  }
  gearBtn.addEventListener('click', openGearModal);

  // Solid collision radii so the miner NEVER runs through monsters (must kill or go around!)
  const PLAYER_R = 0.28, ENEMY_R = 0.34, BOSS_R = 0.56;

  function canStand(wx, wy, r = 0.24) {
    for (const [px, py] of [[wx - r, wy - r], [wx + r, wy - r], [wx - r, wy + r], [wx + r, wy + r]]) {
      const gx = Math.round(px), gy = Math.round(py);
      if (gx < 1 || gx >= GRID - 1 || gy < 1 || gy >= GRID - 1) return false;
      const t = map[gy][gx];
      if (t !== 0 && t !== 4) return false;
    }
    return true;
  }

  function isBlockedByMonster(wx, wy) {
    for (const e of enemies) {
      if (Math.hypot(wx - e.x, wy - e.y) < PLAYER_R + ENEMY_R) return true;
    }
    if (boss && Math.hypot(wx - boss.x, wy - boss.y) < PLAYER_R + BOSS_R) return true;
    return false;
  }

  function isEnemyBlocked(ex, ey, selfId) {
    if (Math.hypot(ex - player.x, ey - player.y) < PLAYER_R + ENEMY_R - 0.02) return true;
    for (const o of enemies) {
      if (o.id !== selfId && Math.hypot(ex - o.x, ey - o.y) < ENEMY_R * 1.55) return true;
    }
    return false;
  }

  function checkMilestones() {
    for (const m of INFINITE_MILESTONES) {
      if (run.floor >= m.floor && !meta.claimedMilestones.includes(m.floor)) {
        meta.claimedMilestones.push(m.floor);
        saveInfiniteMeta(meta);
        addGold(m.gold);
        state.diamonds += m.dia;
        saveState();
        run.newMilestones.push(m);
        sfx.jackpot();
        addFloat(player.x, player.y, `🏆 MILESTONE F${m.floor}: ${m.title}! +${m.gold.toLocaleString()}g +${m.dia}💎`, '#fde047', 120, 1.6);
      }
    }
  }

  function openUpgradeDraft(titleText, onPicked) {
    paused = true; resetJoy(); modal.innerHTML = ''; modal.style.display = 'flex';
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:360px;background:#11182b;border:2px solid #e879f9;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:9px;margin:auto 0;';
    box.innerHTML = `<div style="font-size:16px;font-weight:900;color:#fde047;text-align:center;">${titleText}</div><div class="sub" style="text-align:center;color:#cbd5e1;">Choose 1 temporary run upgrade (lost upon death!):</div>`;
    const pool = [...RUN_UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3);
    pool.forEach((u) => {
      const btn = document.createElement('button');
      btn.style.cssText = 'text-align:left;background:linear-gradient(180deg,#1e293b,#0f172a);border:1.5px solid #38bdf8;border-radius:12px;padding:11px;color:#fff;cursor:pointer;';
      btn.innerHTML = `<div style="font-size:14px;font-weight:900;color:#38bdf8;">${u.name}</div><div class="sub" style="color:#e2e8f0;margin-top:3px;">${u.desc}</div>`;
      btn.addEventListener('click', () => {
        u.apply(run); recalcStats(true); sfx.jackpot(); modal.style.display = 'none'; paused = false;
        if (onPicked) onPicked();
      });
      box.appendChild(btn);
    });
    modal.appendChild(box);
  }

  function showDeathScreen() {
    dead = true; paused = true; resetJoy();
    const isNewBest = run.score > meta.bestScore || run.floor > meta.bestFloor;
    if (run.floor > meta.bestFloor) meta.bestFloor = run.floor;
    if (run.score > meta.bestScore) meta.bestScore = run.score;
    saveInfiniteMeta(meta);

    modal.innerHTML = ''; modal.style.display = 'flex';
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:350px;background:#1a0b16;border:2px solid #fb7185;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;text-align:center;margin:auto 0;';
    const msHtml = run.newMilestones.length
      ? `<div style="background:#102a1e;border:1px solid #34d399;border-radius:10px;padding:8px;font-size:12px;color:#6ee7b7;"><strong>🏆 Permanent Milestones Unlocked:</strong><br>${run.newMilestones.map((m) => `${m.title} (+${m.gold.toLocaleString()}g, +${m.dia}💎)`).join('<br>')}</div>`
      : '<div class="sub">All run upgrades & equipment were lost upon death. Milestones stay forever!</div>';
    box.innerHTML = `
      <div style="font-size:22px;font-weight:900;color:#fb7185;">💀 YOU PERISHED</div>
      ${isNewBest ? '<div style="color:#fde047;font-weight:900;font-size:13px;">✨ NEW INFINITE HIGH SCORE! ✨</div>' : ''}
      <div style="font-size:14px;font-weight:800;color:#fff;">Reached Floor ${run.floor} · Score: ${run.score.toLocaleString()}</div>
      <div class="sub">Best Floor: ${meta.bestFloor} · High Score: ${meta.bestScore.toLocaleString()} · Kills: ${run.kills}</div>
      ${msHtml}`;
    const retry = document.createElement('button'); retry.className = 'act-btn'; retry.style.cssText = 'padding:11px;font-size:13px;';
    retry.textContent = '🔄 Try Again (Floor 1)';
    retry.addEventListener('click', () => startInfiniteMode(mountEl, onExitToMenu, settings));
    const back = document.createElement('button'); back.className = 'act-btn'; back.style.cssText = 'padding:10px;font-size:12px;background:#334155;color:#fff;';
    back.textContent = '🏠 Main Menu';
    back.addEventListener('click', () => { stopInfiniteMode(); onExitToMenu(); });
    box.append(retry, back);
    modal.appendChild(box);
  }

  function generateInfiniteFloor() {
    map = Array.from({ length: GRID }, () => Array(GRID).fill(5));
    elev = Array.from({ length: GRID }, () => Array(GRID).fill(0));
    const carveRoom = (cx, cy, r) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (x >= 1 && x < GRID - 1 && y >= 1 && y < GRID - 1) map[y][x] = 0; };
    const carveTun = (x1, y1, x2, y2) => { let x = x1, y = y1; while (x !== x2) { map[y][x] = 0; x += Math.sign(x2 - x); } while (y !== y2) { map[y][x] = 0; y += Math.sign(y2 - y); } map[y2][x2] = 0; };

    carveRoom(CENTER, CENTER, 2);
    const rooms = [[4, 4], [16, 4], [4, 16], [16, 16], [10, 4], [10, 16], [4, 10], [16, 10]];
    rooms.forEach(([rx, ry]) => { carveRoom(rx, ry, 2); carveTun(CENTER, CENTER, rx, ry); });

    const open = [];
    for (let y = 2; y < GRID - 2; y++) for (let x = 2; x < GRID - 2; x++) if (map[y][x] === 0 && Math.hypot(x - CENTER, y - CENTER) >= 3.2) open.push([x, y]);
    open.sort(() => Math.random() - 0.5);

    const rockTarget = Math.min(28, 12 + Math.floor(run.floor * 1.1));
    for (let i = 0; i < Math.min(rockTarget, open.length); i++) {
      const [rx, ry] = open.pop();
      map[ry][rx] = Math.random() < 0.22 ? 3 : Math.random() < 0.58 ? 2 : 1;
    }
    // Bonus mid-floor Upgrade Shrine on every odd floor >= 3!
    if (run.floor >= 3 && run.floor % 2 === 1 && open.length) {
      const [sx, sy] = open.pop();
      map[sy][sx] = 4;
    }

    enemies.length = 0;
    const eCount = Math.min(9, 2 + Math.floor(run.floor * 0.65));
    const fMult = run.floor - 1;
    for (let i = 0; i < Math.min(eCount, open.length); i++) {
      const [ex, ey] = open.pop();
      const kind = run.floor >= 6 && i % 3 === 0 ? 'golem' : run.floor >= 3 && i % 2 === 0 ? 'bandit' : 'goblin';
      const maxHp = Math.round((42 + (kind === 'golem' ? 28 : 0)) * (1 + fMult * 0.28));
      const dmg = Math.round((11 + (kind === 'golem' ? 5 : 0)) * (1 + fMult * 0.22));
      const spd = Math.min(1.65, (kind === 'bandit' ? 1.15 : 0.92) + fMult * 0.035);
      enemies.push({ id: enemyId++, kind, x: ex, y: ey, el: 0, angle: 0, hp: maxHp, maxHp, dmg, spd, atkMs: Math.max(650, 1150 - fMult * 22), nextAtk: performance.now() + 900, hitFlash: 0 });
    }

    boss = null;
    if (run.floor % 5 === 0) {
      const bHp = Math.round(220 * (1 + fMult * 0.4));
      boss = { x: 10, y: 4, hp: bHp, maxHp: bHp, nextAttack: performance.now() + 2400, charging: false, chargeStart: 0, chargeMs: 1100, blastRadius: 2.4, hitFlash: 0 };
      addFloat(CENTER, CENTER, `⚠️ FLOOR ${run.floor} ABYSSAL BOSS!`, '#fb7185', 90, 1.5);
    }

    player = { x: CENTER, y: CENTER }; digging = null; stunUntil = 0;
    const theme = INF_THEMES[(run.floor - 1) % INF_THEMES.length];
    view3d.clearBoss();
    view3d.syncMap(map, elev, theme);
    checkMilestones();
  }

  generateInfiniteFloor();

  function updateHud() {
    const durPct = Math.round((1 + (run.floor - 1) * 0.16) * 100);
    const eqCount = EQUIP_SLOTS.filter((s) => !!run.equipped[s.key]).length;
    hudLeft.textContent = `♾️ F${run.floor} (Best ${Math.max(meta.bestFloor, run.floor)})`;
    hudMid.textContent = `HP ${Math.ceil(run.hp)}/${run.maxHp}`;
    scoreLbl.textContent = `⭐ ${run.score.toLocaleString()}`;
    gearBtn.textContent = run.unseenLoot > 0 ? `🎒 Gear (${run.unseenLoot} NEW!)` : `🎒 Gear ${eqCount}/9`;
    gearBtn.style.background = run.unseenLoot > 0 ? 'linear-gradient(180deg,#fde047,#f59e0b)' : 'linear-gradient(180deg,#38bdf8,#0284c7)';
    subBar.textContent = `Ore:${countRocks()} · Foes:${enemies.length}${boss ? '+BOSS' : ''} · Hard:${durPct}% · DPS:${run.dps} · Arm:${Math.round(run.armor * 100)}%`;
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
    updateHud();
    if (paused || dead) return;

    if (run.regen > 0 && run.hp < run.maxHp) run.hp = Math.min(run.maxHp, run.hp + run.regen * dt);
    if (shakeAmt > 0.2) shakeAmt *= 0.85; else shakeAmt = 0;

    // Enemies chase & attack (respecting solid collision with player & other enemies)
    for (const e of enemies) {
      if (e.hitFlash > 0) e.hitFlash--;
      const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy);
      if (dist > 0.05) e.angle = Math.atan2(dx, dy);
      if (dist <= 0.88) {
        if (now >= e.nextAtk) {
          e.nextAtk = now + e.atkMs;
          const dmg = Math.max(1, Math.round(e.dmg * (1 - run.armor)));
          run.hp = Math.max(0, run.hp - dmg); sfx.hurt();
          if (settings.shake) shakeAmt = 6;
          addFloat(player.x, player.y, `-${dmg} HP`, '#ef4444', 45);
          if (run.hp <= 0) { showDeathScreen(); return; }
        }
      } else {
        const slow = (run.frost > 0 && dist < 4.5) ? (1 - run.frost) : 1;
        const vx = (dx / dist) * e.spd * slow * dt, vy = (dy / dist) * e.spd * slow * dt;
        if (canStand(e.x + vx, e.y) && !isEnemyBlocked(e.x + vx, e.y, e.id)) e.x += vx;
        if (canStand(e.x, e.y + vy) && !isEnemyBlocked(e.x, e.y + vy, e.id)) e.y += vy;
      }
    }

    // Boss shockwave
    if (boss) {
      if (boss.hitFlash > 0) boss.hitFlash--;
      if (!boss.charging && now >= boss.nextAttack) { boss.charging = true; boss.chargeStart = now; }
      else if (boss.charging && now - boss.chargeStart >= boss.chargeMs) {
        boss.charging = false; boss.nextAttack = now + 2900; sfx.bossSlam();
        if (settings.shake) shakeAmt = 10;
        view3d.spawnParticles(boss.x, boss.y, '#ef4444', 18, 0);
        if (Math.hypot(player.x - boss.x, player.y - boss.y) <= boss.blastRadius) {
          stunUntil = now + 900;
          const dmg = Math.max(1, Math.round((22 + run.floor * 4) * (1 - run.armor)));
          run.hp = Math.max(0, run.hp - dmg); sfx.hurt();
          addFloat(player.x, player.y, `-${dmg} HP · STUNNED!`, '#ef4444', 60);
          if (run.hp <= 0) { showDeathScreen(); return; }
        }
      }
    }

    let digPct = 0;
    const joyMag = Math.hypot(joyX, joyY);
    if (joyMag > 0.08 && now >= stunUntil) {
      const nx = joyX / joyMag, ny = joyY / joyMag;
      playerAngle = Math.atan2(nx, ny);
      const step = run.moveSpeed * Math.min(1, joyMag) * dt;
      // Solid monster collision: miner cannot pass through living monsters or boss!
      if (canStand(player.x + nx * step, player.y) && !isBlockedByMonster(player.x + nx * step, player.y)) player.x += nx * step;
      if (canStand(player.x, player.y + ny * step) && !isBlockedByMonster(player.x, player.y + ny * step)) player.y += ny * step;
      stepPhase += step * 5.2;

      const gx = Math.round(player.x), gy = Math.round(player.y);
      if (map[gy]?.[gx] === 4) {
        map[gy][gx] = 0; view3d.removeTile(gx, gy); sfx.shrine();
        openUpgradeDraft('🔮 Abyssal Relic Shrine!', null);
        return;
      }

      const px = Math.round(player.x + nx * 0.72), py = Math.round(player.y + ny * 0.72);
      const frontTile = map[py]?.[px];
      // Melee reach slightly exceeds solid collision radius (0.62) so pushing into a monster attacks smoothly!
      const nearEnemy = enemies.find((e) => Math.hypot(e.x - (player.x + nx * 0.55), e.y - (player.y + ny * 0.55)) < 0.85);

      if (nearEnemy) {
        digging = null; digPct = (now * 0.005) % 1;
        if (Math.random() < 0.16) sfx.hitEnemy();
        const isCrit = Math.random() < run.crit;
        nearEnemy.hp -= run.dps * (isCrit ? 2.2 : 1) * dt; nearEnemy.hitFlash = 2;
        if (nearEnemy.hp <= 0) {
          enemies.splice(enemies.indexOf(nearEnemy), 1);
          run.kills++; run.score += 35 * run.floor; sfx.veinBreak();
          if (run.vamp > 0) run.hp = Math.min(run.maxHp, run.hp + run.vamp);
          view3d.spawnParticles(nearEnemy.x, nearEnemy.y, '#ef4444', 14, 0);
          addFloat(nearEnemy.x, nearEnemy.y, isCrit ? `💥 CRIT SLAIN! +${35 * run.floor}` : `SLAIN! +${35 * run.floor}`, '#00ff88', 45);
          if (Math.random() < 0.42) awardLootDrop(nearEnemy.x, nearEnemy.y, 0);
        }
      } else if (boss && Math.hypot(boss.x - (player.x + nx * 0.65), boss.y - (player.y + ny * 0.65)) < 1.25) {
        digging = null; digPct = (now * 0.005) % 1;
        if (Math.random() < 0.16) sfx.hitEnemy();
        boss.hp -= run.dps * (Math.random() < run.crit ? 2.2 : 1) * dt; boss.hitFlash = 2;
        if (boss.hp <= 0) {
          run.kills++; run.score += 250 * run.floor; sfx.jackpot();
          view3d.spawnParticles(boss.x, boss.y, '#fde047', 28, 0);
          addFloat(boss.x, boss.y, `👑 BOSS SLAIN! +${250 * run.floor}`, '#fde047', 85, 1.5);
          awardLootDrop(boss.x, boss.y, 2);
          boss = null;
        }
      } else if (frontTile >= 1 && frontTile <= 3) {
        const rockDur = (920 * (1 + (run.floor - 1) * 0.16) * (frontTile === 3 ? 2.2 : 1)) / run.mineSpeedMult;
        if (!digging || digging.x !== px || digging.y !== py) digging = { x: px, y: py, start: now, duration: rockDur };
        else if (now - digging.start >= digging.duration) {
          map[py][px] = 0; view3d.removeTile(px, py);
          run.rocksMined++; run.score += (frontTile * 15) * run.floor;
          if (frontTile === 3) {
            sfx.jackpot();
            if (Math.random() < 0.35) awardLootDrop(px, py, 1);
          } else {
            sfx.rockBreak();
            if (frontTile === 2 && Math.random() < 0.12) awardLootDrop(px, py, 0);
          }
          view3d.spawnParticles(px, py, '#e879f9', 12, 0);
          digging = null;
        }
      } else digging = null;
    } else digging = null;

    if (!boss && countRocks() === 0) {
      run.score += 100 * run.floor;
      awardLootDrop(player.x, player.y, run.floor >= 5 ? 1 : 0);
      run.floor++;
      sfx.shrine();
      openUpgradeDraft(`⬇️ Floor ${run.floor - 1} Cleared! Descend to F${run.floor}`, () => generateInfiniteFloor());
      return;
    }

    if (digging) digPct = Math.min(1, (now - digging.start) / digging.duration);
    const theme = INF_THEMES[(run.floor - 1) % INF_THEMES.length];
    view3d.render({ visX: player.x, visY: player.y, visElev: 0, playerAngle, stepPhase, digPct, digging, boss, enemies, mine: theme, miner: { body: '#a855f7', hat: '#fde047' }, hasDrone: false, stunned: now < stunUntil, visRadius: 9, shakeAmt, floats, now });
  }
  rafId = requestAnimationFrame(loop);

  activeInfCleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('mousemove', onMM);
    window.removeEventListener('mouseup', onMU);
    mountEl.innerHTML = '';
    mountEl.style.display = 'none';
  };
}
