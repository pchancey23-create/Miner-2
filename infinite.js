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

// RUN-ONLY ROGUELIKE UPGRADES (ALL LOST UPON DEATH!)
const RUN_UPGRADES = [
  { id: 'hp', name: '❤️ Titan Vitality', desc: '+28 Max HP & Heal +35 HP now', apply: (r) => { r.maxHp += 28; r.hp = Math.min(r.maxHp, r.hp + 35); } },
  { id: 'pick', name: '⛏️ Diamond Edge', desc: '+24% faster rock mining speed', apply: (r) => { r.mineSpeedMult *= 1.24; } },
  { id: 'dps', name: '⚔️ Brutal Strikes', desc: '+30% combat DPS against monsters', apply: (r) => { r.dps = Math.round(r.dps * 1.3); } },
  { id: 'armor', name: '🛡️ Obsidian Plate', desc: '+12% Damage Reduction (max 65%)', apply: (r) => { r.armor = Math.min(0.65, r.armor + 0.12); } },
  { id: 'spd', name: '💨 Shadow Boots', desc: '+16% movement speed', apply: (r) => { r.moveSpeed *= 1.16; } },
  { id: 'vamp', name: '🩸 Vampiric Fang', desc: '+9 HP restored every monster kill', apply: (r) => { r.vamp += 9; } },
  { id: 'regen', name: '💚 Bio-Regeneration', desc: '+2.5 HP/sec passive healing', apply: (r) => { r.regen += 2.5; } },
  { id: 'crit', name: '💥 Executioner Crit', desc: '+18% chance for 2.2× critical hits', apply: (r) => { r.crit = Math.min(0.8, r.crit + 0.18); } },
  { id: 'frost', name: '❄️ Frost Nova Aura', desc: 'Monsters move 22% slower near you', apply: (r) => { r.frost = Math.min(0.55, r.frost + 0.22); } },
  { id: 'heal', name: '🧪 Full Elixir', desc: 'Restore 100% HP & +12% DPS', apply: (r) => { r.hp = r.maxHp; r.dps = Math.round(r.dps * 1.12); } }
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

  // Completely isolated base-stat run state (all lost on death!)
  const run = {
    floor: 1, score: 0, kills: 0, rocksMined: 0,
    hp: 50, maxHp: 50, moveSpeed: 1.48, mineSpeedMult: 1,
    dps: 26, armor: 0, vamp: 0, regen: 0, crit: 0.05, frost: 0,
    newMilestones: []
  };

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;flex-direction:column;background:#090d1a;overflow:hidden;';

  // HUD
  const hud = document.createElement('div');
  hud.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;background:linear-gradient(180deg,#1e1033,#0f0a1e);border-bottom:1px solid #a855f7;font-size:12px;font-weight:900;z-index:5;';
  const hudLeft = document.createElement('div'); hudLeft.style.color = '#e879f9';
  const hudMid = document.createElement('div'); hudMid.style.color = '#fb7185';
  const hudRight = document.createElement('div'); hudRight.style.cssText = 'display:flex;align-items:center;gap:6px;';
  const scoreLbl = document.createElement('span'); scoreLbl.style.color = '#fde047';
  const quitBtn = document.createElement('button');
  quitBtn.textContent = '🏠 Menu';
  quitBtn.style.cssText = 'background:#1e293b;border:1px solid #475569;color:#f8fafc;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:900;cursor:pointer;';
  quitBtn.addEventListener('click', () => { stopInfiniteMode(); onExitToMenu(); });
  hudRight.append(scoreLbl, quitBtn);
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
  modal.style.cssText = 'position:absolute;inset:0;z-index:25;display:none;flex-direction:column;align-items:center;justify-content:center;padding:16px;background:rgba(6,8,18,0.92);gap:10px;overflow-y:auto;';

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

  function canStand(wx, wy, r = 0.24) {
    for (const [px, py] of [[wx - r, wy - r], [wx + r, wy - r], [wx - r, wy + r], [wx + r, wy + r]]) {
      const gx = Math.round(px), gy = Math.round(py);
      if (gx < 1 || gx >= GRID - 1 || gy < 1 || gy >= GRID - 1) return false;
      const t = map[gy][gx];
      if (t !== 0 && t !== 4) return false;
    }
    return true;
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
    box.style.cssText = 'width:100%;max-width:360px;background:#11182b;border:2px solid #e879f9;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:9px;';
    box.innerHTML = `<div style="font-size:16px;font-weight:900;color:#fde047;text-align:center;">${titleText}</div><div class="sub" style="text-align:center;color:#cbd5e1;">Choose 1 temporary run upgrade (lost upon death!):</div>`;
    const pool = [...RUN_UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3);
    pool.forEach((u) => {
      const btn = document.createElement('button');
      btn.style.cssText = 'text-align:left;background:linear-gradient(180deg,#1e293b,#0f172a);border:1.5px solid #38bdf8;border-radius:12px;padding:11px;color:#fff;cursor:pointer;';
      btn.innerHTML = `<div style="font-size:14px;font-weight:900;color:#38bdf8;">${u.name}</div><div class="sub" style="color:#e2e8f0;margin-top:3px;">${u.desc}</div>`;
      btn.addEventListener('click', () => {
        u.apply(run); sfx.jackpot(); modal.style.display = 'none'; paused = false;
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
    box.style.cssText = 'width:100%;max-width:350px;background:#1a0b16;border:2px solid #fb7185;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;text-align:center;';
    const msHtml = run.newMilestones.length
      ? `<div style="background:#102a1e;border:1px solid #34d399;border-radius:10px;padding:8px;font-size:12px;color:#6ee7b7;"><strong>🏆 Permanent Milestones Unlocked:</strong><br>${run.newMilestones.map((m) => `${m.title} (+${m.gold.toLocaleString()}g, +${m.dia}💎)`).join('<br>')}</div>`
      : '<div class="sub">All run upgrades were lost upon death. Milestones stay forever!</div>';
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
    hudLeft.textContent = `♾️ Floor ${run.floor} (Best ${Math.max(meta.bestFloor, run.floor)})`;
    hudMid.textContent = `HP ${Math.ceil(run.hp)}/${run.maxHp}`;
    scoreLbl.textContent = `⭐ ${run.score.toLocaleString()}`;
    subBar.textContent = `Ore:${countRocks()} · Foes:${enemies.length}${boss ? '+BOSS' : ''} · Rock Hard:${durPct}% · DPS:${run.dps} · Arm:${Math.round(run.armor * 100)}%`;
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
    updateHud();
    if (paused || dead) return;

    if (run.regen > 0 && run.hp < run.maxHp) run.hp = Math.min(run.maxHp, run.hp + run.regen * dt);
    if (shakeAmt > 0.2) shakeAmt *= 0.85; else shakeAmt = 0;

    // Enemies chase & attack
    for (const e of enemies) {
      if (e.hitFlash > 0) e.hitFlash--;
      const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy);
      if (dist > 0.05) e.angle = Math.atan2(dx, dy);
      if (dist <= 0.85) {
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
        if (canStand(e.x + vx, e.y)) e.x += vx;
        if (canStand(e.x, e.y + vy)) e.y += vy;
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
      if (canStand(player.x + nx * step, player.y)) player.x += nx * step;
      if (canStand(player.x, player.y + ny * step)) player.y += ny * step;
      stepPhase += step * 5.2;

      const gx = Math.round(player.x), gy = Math.round(player.y);
      if (map[gy]?.[gx] === 4) {
        map[gy][gx] = 0; view3d.removeTile(gx, gy); sfx.shrine();
        openUpgradeDraft('🔮 Abyssal Relic Shrine!', null);
        return;
      }

      const px = Math.round(player.x + nx * 0.72), py = Math.round(player.y + ny * 0.72);
      const frontTile = map[py]?.[px];
      const nearEnemy = enemies.find((e) => Math.hypot(e.x - (player.x + nx * 0.55), e.y - (player.y + ny * 0.55)) < 0.8);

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
        }
      } else if (boss && Math.hypot(boss.x - (player.x + nx * 0.6), boss.y - (player.y + ny * 0.6)) < 1.2) {
        digging = null; digPct = (now * 0.005) % 1;
        if (Math.random() < 0.16) sfx.hitEnemy();
        boss.hp -= run.dps * (Math.random() < run.crit ? 2.2 : 1) * dt; boss.hitFlash = 2;
        if (boss.hp <= 0) {
          run.kills++; run.score += 250 * run.floor; sfx.jackpot();
          view3d.spawnParticles(boss.x, boss.y, '#fde047', 28, 0);
          addFloat(boss.x, boss.y, `👑 BOSS SLAIN! +${250 * run.floor}`, '#fde047', 85, 1.5);
          boss = null;
        }
      } else if (frontTile >= 1 && frontTile <= 3) {
        const rockDur = (920 * (1 + (run.floor - 1) * 0.16) * (frontTile === 3 ? 2.2 : 1)) / run.mineSpeedMult;
        if (!digging || digging.x !== px || digging.y !== py) digging = { x: px, y: py, start: now, duration: rockDur };
        else if (now - digging.start >= digging.duration) {
          map[py][px] = 0; view3d.removeTile(px, py);
          run.rocksMined++; run.score += (frontTile * 15) * run.floor;
          if (frontTile === 3) sfx.jackpot(); else sfx.rockBreak();
          view3d.spawnParticles(px, py, '#e879f9', 12, 0);
          digging = null;
        }
      } else digging = null;
    } else digging = null;

    if (!boss && countRocks() === 0) {
      run.score += 100 * run.floor;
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
