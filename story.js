import {
  state, MINES, getMineCollectibles, totalCollectiblesFound,
  hasShovelPiece, canCraftShovel, craftShovel
} from './economy.js?v=21';
import { sfx } from './sfx.js?v=1';

// THE SHATTERED STAR-CROWN: 13 Crystal Sanctum Guardians + 39 Hidden Mine Collectibles!
export const GUARDIANS = [
  {
    mineIdx: 0, name: 'Scarlett, Ember Warden', img: 'assets/scarlett.jpg', color: '#f43f5e',
    relic: 'Ember Crown Shard', blessing: '+15% Permanent Mining Speed',
    collectibles: ['🔥 Fossilized Cinder', '⚒️ Forgemaster\'s Signet', '🌋 Volcanic Heartstone'],
    victoryLine: 'Impressive swing, handsome~ You shattered the dark corruption sealing my Coal Sanctum! Keep my Ember Crown Shard—it\'ll make your pickaxe strike like wildfire.',
    heroReply: 'One shard of the Star-Crown reclaimed! Tell me where the deeper veins lead, Scarlett.',
    closingLine: 'Follow the glowing copper tremors below... and stop by the Guild Hall anytime you want to compare sparks. 🔥'
  },
  {
    mineIdx: 1, name: 'Tiffany, Gilded Vanguard', img: 'assets/tiffany.jpg', color: '#f59e0b',
    relic: 'Sun-Copper Shard', blessing: '+15% Permanent Movement Speed',
    collectibles: ['🪙 Sunken Guild Coin', '🧭 Brass Astrolabe', '⚡ Conductive Amber'],
    victoryLine: 'Ooh, quick on your feet AND strong enough to crack the Copper Sentinel! I like a miner who knows how to take charge~',
    heroReply: 'That boss packed a punch, but the Star-Crown won\'t rebuild itself!',
    closingLine: 'Take my Sun-Copper Shard, darling—you\'ll glide through the deep shafts faster than ever. ✨'
  },
  {
    mineIdx: 2, name: 'Roxanne, Sapphire Oracle', img: 'assets/roxanne.jpg', color: '#0284c7',
    relic: 'Azure Vein Shard', blessing: '+20% Permanent Gem Drops',
    collectibles: ['🔷 Starlight Prism', '🗝️ Ironclad Cipher', '🌊 Abyssal Pearl'],
    victoryLine: 'My visions showed a tall, dark, mustachioed hero breaking the Iron Sanctum\'s curse—seeing you up close is even better~',
    heroReply: 'Flattery aside, Roxanne, the veins down here are humming with ancient magic.',
    closingLine: 'With my Azure Vein Shard, every rock you shatter will overflow with gems. Come visit me in the Codex anytime! 💎'
  },
  {
    mineIdx: 3, name: 'Jade, Verdant Keeper', img: 'assets/jade.jpg', color: '#059669',
    relic: 'Emerald Trade Shard', blessing: '+18% Permanent Gem Sell Gold',
    collectibles: ['🌿 Petrified Blossom', '💍 Jadeite Ring', '🐉 Carved Wyrm Idol'],
    victoryLine: 'You freed the Emerald Cavern without breaking a sweat! A man with that kind of stamina deserves a royal reward~',
    heroReply: 'Every shard brings Sakura Isle closer to its golden age.',
    closingLine: 'Carry my Emerald Trade Shard—merchants across the archipelago will pay top gold for your haul! 💚'
  },
  {
    mineIdx: 4, name: 'Amber, Crimson Blade', img: 'assets/amber.jpg', color: '#dc2626',
    relic: 'Ruby Fury Shard', blessing: '+25% Permanent Combat DPS',
    collectibles: ['🗡️ Crimson Hilt', '🔥 Phoenix Feather', '👑 Ruby Medallion'],
    victoryLine: 'Hah! Now THAT was a fight! You\'ve got fire in your eyes and steel in those arms, miner—care for a rematch later? 😉',
    heroReply: 'Only if we\'re sparring on the surface, Amber. The Ruby Sanctum is clear!',
    closingLine: 'Take my Ruby Fury Shard—monsters and bosses below won\'t stand a chance against your strike! 💥'
  },
  {
    mineIdx: 5, name: 'Crystal, Frost Sovereign', img: 'assets/crystal.jpg', color: '#00e5ff',
    relic: 'Glacier Diamond Shard', blessing: '+5% Rare 💎 Diamond Drop',
    collectibles: ['❄️ Eternal Snowflake', '💎 Faceted Tear', '🔮 Frost Mirror'],
    victoryLine: 'You melted right through the Diamond Sanctum\'s frozen seal... I haven\'t felt this warm in a thousand years~',
    heroReply: 'Wait till you see the colony we\'re building up on the island.',
    closingLine: 'Keep my Glacier Diamond Shard close—rare Diamonds will answer your call in every Motherlode! ❄️'
  },
  {
    mineIdx: 6, name: 'Vixen, Emerald Alchemist', img: 'assets/vixen.jpg', color: '#65a30d',
    relic: 'Vitality Core Shard', blessing: '+75 Max HP & +3 HP/s Regen',
    collectibles: ['🧪 Radiant Vial', '🦎 Glowing Amber Lizard', '⚛️ Isotope Relic'],
    victoryLine: 'Ooh, you survived the Uranium Vault AND tamed its Core Boss? My heart is racing—let me patch you up, handsome~',
    heroReply: 'Your alchemy is wild, Vixen—these caverns are glowing bright green!',
    closingLine: 'My Vitality Core Shard will keep your health surging even in the deadliest depths. 💚'
  },
  {
    mineIdx: 7, name: 'Sasha, Silver High-Roller', img: 'assets/sasha.jpg', color: '#6366f1',
    relic: 'Fortune Silver Shard', blessing: '+22% Casino Luck & Payouts',
    collectibles: ['🎲 Platinum Die', '🃏 Gilded Ace', '🥂 Velvet Token'],
    victoryLine: 'All-in against the Titanium Boss and you walked away with the pot! You\'re my kind of high-roller, darling~ 🎰',
    heroReply: 'Luck helps, Sasha, but a heavy pickaxe settles the odds.',
    closingLine: 'Take my Fortune Silver Shard to the Vegas Casino—watch those reels light up in your favor! ✨'
  },
  {
    mineIdx: 8, name: 'Gigi, Golden Sovereign', img: 'assets/gigi.jpg', color: '#eab308',
    relic: 'Bullion Crown Shard', blessing: '+25% Colony Gold/min',
    collectibles: ['🏆 Royal Chalice', '⚖️ Merchant Scales', '🌟 Sunburst Brooch'],
    victoryLine: 'Darling, you are positively dazzling! Clearing the Platinum Sanctum proves you\'re worthy of an empire~',
    heroReply: 'Our colony on Sakura Isle is already booming—this shard will take it to the next level.',
    closingLine: 'With my Bullion Crown Shard, your island treasury will overflow day and night! 🌟'
  },
  {
    mineIdx: 9, name: 'Lola, Amethyst Shadow', img: 'assets/lola.jpg', color: '#9333ea',
    relic: 'Skeleton Vault Shard', blessing: '+1 Free Mine Key Every Floor',
    collectibles: ['🗝️ Obsidian Masterkey', '🔮 Void Geode', '🌙 Crescent Amulet'],
    victoryLine: 'Quiet, fearless, and irresistible in the dark... you unlocked the Obsidian Sanctum straight into my heart~ 😉',
    heroReply: 'Locked vaults won\'t slow us down now, Lola.',
    closingLine: 'My Skeleton Vault Shard gives you an extra Mine Key on every single floor you enter! 🗝️'
  },
  {
    mineIdx: 10, name: 'Misty, Mythril Sentinel', img: 'assets/misty.jpg', color: '#0d9488',
    relic: 'Aegis Mythril Shard', blessing: '-18% Monster & Boss Damage',
    collectibles: ['🛡️ Mythril Crest', '💧 Pure Dewdrop', '🐚 Singing Shell'],
    victoryLine: 'You stood your ground against the Mythril Titan! Few heroes have your grit—or your charm~',
    heroReply: 'Only two Sanctums left before the Star-Crown is whole again.',
    closingLine: 'Wear my Aegis Mythril Shard—it\'ll shield you from the heaviest blows in the Quantum Core! 🛡️'
  },
  {
    mineIdx: 11, name: 'Nova, Starlight Weaver', img: 'assets/nova.jpg', color: '#db2777',
    relic: 'Quantum Beacon Shard', blessing: '+2.5 Light & Free Ore/Relic Sonar',
    collectibles: ['🌌 Nebula Fragment', '📡 Chrono Compass', '🌠 Comet Shard'],
    victoryLine: 'Cosmic energy is crackling between us, hero! You tore open the Quantum Core like it was nothing~ ✨',
    heroReply: 'One final Sanctum remains—the Astral Sanctum!',
    closingLine: 'My Quantum Beacon Shard illuminates the darkest tunnels and activates permanent Ore & Relic Sonar! 🌌'
  },
  {
    mineIdx: 12, name: 'Elena, Astral Empress', img: 'assets/elena.jpg', color: '#ec4899',
    relic: 'Heart of the Star-Crown', blessing: '+25% ALL Stats Permanently!',
    collectibles: ['👑 Crown Diadem', '🌟 Eternal Star-Core', '📜 Astral Codex'],
    victoryLine: 'You conquered all thirteen Sanctums and purified the Heart of the Star-Crown! Come closer, Sovereign of the Deep~ 💖',
    heroReply: 'Together with every Guardian, the Star-Crown is finally reforged!',
    closingLine: 'Sakura Isle and Celestial Isle shine brighter than ever—all 13 Guardians stand beside you, Legend! 👑✨'
  }
];

const ARIA_LINES = [
  'Welcome back to the Crystal Guild Hall, handsome~ 💖 Ready to dive deeper and reclaim another Star-Crown Shard?',
  'Watch for amber light pillars in every mine—each mine hides 1 Shovel Piece! Collect all 13 to craft the Master Shovel and dig up Treasure Maps! ⛏️🗺️',
  'Max out every building on Sakura Isle to unlock the lavish Sovereign Isle (with a Gold → 💎 Diamond Exchange!), or max the Spaceport to launch into Outer Space! 🚀',
  'Every Mine Boss you clear purifies its Crystal Guardian and permanently stacks her Star-Crown Shard onto your crown—check the new 👑 Crown tab! ✨',
  'Don\'t forget to spend your haul on Sakura Isle or try your luck at the 6 HD Vegas Slots—especially once Sasha\'s Fortune Shard is yours! 🎰',
  'Twelve Guardians... thirteen Sanctums... and one unstoppable mustachioed hero holding it all together. I knew I picked the right champion~ 🌸'
];

function ensureStoryCss() {
  if (document.getElementById('story-anime-css')) return;
  const st = document.createElement('style');
  st.id = 'story-anime-css';
  st.textContent = `
    @keyframes animeBreathe {
      0%, 100% { transform: scale(1.03) translateY(0px); }
      50% { transform: scale(1.065) translateY(-4px); }
    }
    .anime-stage-img {
      width: 100%; height: 100%; object-fit: cover; object-position: center 14%;
      display: block; animation: animeBreathe 5.2s ease-in-out infinite;
      filter: contrast(1.05) saturate(1.12);
    }
  `;
  document.head.appendChild(st);
}

let activeStages = [];
export function disposeStoryStages() {
  activeStages.forEach((s) => s.dispose());
  activeStages = [];
}

function mountPortraitStage(container, imgUrl, accent = '#ff4da6', heightPx = 300) {
  ensureStoryCss();
  const wrap = document.createElement('div');
  wrap.style.cssText = `position:relative;width:100%;height:${heightPx}px;border-radius:16px;overflow:hidden;border:2px solid ${accent};background:radial-gradient(circle at 50% 25%, #3b0764, #090d16);box-shadow:0 12px 32px rgba(0,0,0,0.85), 0 0 22px ${accent}55;`;

  const imgEl = document.createElement('img');
  imgEl.className = 'anime-stage-img';
  imgEl.src = imgUrl;

  const vignette = document.createElement('div');
  vignette.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;background:linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0) 60%, rgba(9,13,22,0.75) 100%);';

  const fxCanvas = document.createElement('canvas');
  fxCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;';

  wrap.append(imgEl, vignette, fxCanvas);
  container.appendChild(wrap);

  let curAccent = accent;
  const fctx = fxCanvas.getContext('2d');
  const sparks = Array.from({ length: 24 }, () => ({
    x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3.0,
    vy: 0.0012 + Math.random() * 0.0022, vx: (Math.random() - 0.5) * 0.001, ph: Math.random() * 6
  }));

  let raf = null, disposed = false;
  const animate = (now) => {
    if (disposed) return;
    raf = requestAnimationFrame(animate);
    const t = now * 0.001;
    const w = wrap.clientWidth || 320, h = wrap.clientHeight || heightPx;
    if (fxCanvas.width !== w || fxCanvas.height !== h) { fxCanvas.width = w; fxCanvas.height = h; }
    fctx.clearRect(0, 0, w, h);
    sparks.forEach((s) => {
      s.y -= s.vy; s.x += s.vx + Math.sin(t * 1.5 + s.ph) * 0.0006;
      if (s.y < -0.05) { s.y = 1.05; s.x = Math.random(); }
      fctx.save();
      fctx.globalAlpha = 0.45 + Math.sin(t * 4 + s.ph) * 0.35;
      fctx.fillStyle = curAccent; fctx.shadowColor = curAccent; fctx.shadowBlur = 10;
      fctx.beginPath(); fctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); fctx.fill();
      fctx.restore();
    });
  };
  raf = requestAnimationFrame(animate);

  const handle = {
    setVisual(newImg, newAccent) {
      curAccent = newAccent || '#ff4da6';
      wrap.style.borderColor = curAccent;
      wrap.style.boxShadow = `0 12px 32px rgba(0,0,0,0.85), 0 0 22px ${curAccent}55`;
      imgEl.src = newImg;
    },
    dispose() { disposed = true; if (raf) cancelAnimationFrame(raf); }
  };
  activeStages.push(handle);
  return handle;
}

export function openCutsceneOverlay(steps, onClose = null) {
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:120;background:rgba(7,5,18,0.93);backdrop-filter:blur(8px);display:flex;flex-direction:column;justify-content:center;gap:10px;padding:14px;';
  let idx = 0;

  const stageSlot = document.createElement('div');
  const box = document.createElement('div');
  box.style.cssText = 'background:linear-gradient(180deg,#1e1b4b,#0f172a);border:2px solid #f472b6;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 12px 32px rgba(0,0,0,0.85);';
  ov.append(stageSlot, box);
  document.body.appendChild(ov);

  const stage = mountPortraitStage(stageSlot, steps[0].img, steps[0].color, 320);

  const renderStep = () => {
    const s = steps[idx];
    stage.setVisual(s.img, s.color);
    box.style.borderColor = s.color || '#f472b6';
    box.innerHTML = `
      <div style="font-size:15px;font-weight:900;color:${s.color || '#fde047'};">${s.speaker}</div>
      <div style="font-size:13.5px;color:#f8fafc;line-height:1.5;">${s.text}</div>
    `;
    const btn = document.createElement('button');
    btn.className = 'act-btn';
    btn.style.cssText = 'width:100%;padding:12px;font-size:13px;background:linear-gradient(180deg,#f472b6,#db2777);color:#fff;';
    btn.textContent = idx < steps.length - 1 ? 'Next ▶' : (s.btnLabel || 'Claim Reward ✨');
    btn.addEventListener('click', () => {
      sfx.coin();
      if (idx < steps.length - 1) { idx++; renderStep(); }
      else { stage.dispose(); ov.remove(); if (onClose) onClose(); }
    });
    box.appendChild(btn);
  };
  renderStep();
}

export function playGuardianCutscene(mineIdx, rewardInfo = null, onDone = null) {
  const g = GUARDIANS[mineIdx];
  if (!g) { if (onDone) onDone(); return; }
  const rewTxt = rewardInfo ? ` [MINE-CLEAR REWARD: +${rewardInfo.bonusGold.toLocaleString()}g · +${rewardInfo.diaBonus}💎 · Permanent Blessing: ${g.blessing}!]` : ` [Permanent Blessing: ${g.blessing}]`;
  const steps = [
    { speaker: `${g.name} · Sanctum Purified!`, color: g.color, img: g.img, text: g.victoryLine },
    { speaker: 'You · Master Prospector', color: '#38bdf8', img: 'assets/hero.jpg', text: g.heroReply },
    { speaker: `${g.name} · ${g.relic}`, color: '#fde047', img: g.img, text: g.closingLine + rewTxt, btnLabel: mineIdx === 12 ? 'Reforge the Star-Crown! 👑' : 'Claim Shard & Blessing ✨' }
  ];
  if (mineIdx === 12) {
    steps.push({
      speaker: 'Guild Master Aria · Star-Crown Reforged!', color: '#ff4da6', img: 'assets/aria.jpg',
      text: 'All 13 Crystal Sanctums are purified! The Star-Crown blazes above Sakura Isle once more—and every Guardian celebrates their unstoppable hero! 👑💖',
      btnLabel: 'Celebrate Victory! 🎉'
    });
  }
  openCutsceneOverlay(steps, onDone);
}

export function openGuildHallCutscene(onGoCodex) {
  const purified = (state.purifiedGuardians || []).length;
  const relics = totalCollectiblesFound();
  let lineIdx = Math.floor(Math.random() * ARIA_LINES.length);

  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:120;background:radial-gradient(circle at 50% 20%,rgba(190,24,93,0.92),rgba(12,8,28,0.97));backdrop-filter:blur(8px);display:flex;flex-direction:column;justify-content:center;gap:10px;padding:14px;';

  const stageSlot = document.createElement('div');
  const card = document.createElement('div');
  card.style.cssText = 'background:linear-gradient(180deg,#2e1065,#0f172a);border:2px solid #ff4da6;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 16px 40px rgba(0,0,0,0.85);';
  ov.append(stageSlot, card);
  document.body.appendChild(ov);

  const stage = mountPortraitStage(stageSlot, 'assets/aria.jpg', '#ff4da6', 320);

  const renderInner = () => {
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:15px;font-weight:900;color:#fde047;">👑 Guild Master Aria · Crystal Hall</span>
        <span style="font-size:11px;font-weight:800;color:#38bdf8;">${purified}/13 Shards · ${relics}/39 Relics</span>
      </div>
      <div style="font-size:13.5px;color:#f8fafc;line-height:1.48;">"${ARIA_LINES[lineIdx % ARIA_LINES.length]}"</div>
    `;

    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;';
    const talkBtn = document.createElement('button'); talkBtn.className = 'act-btn';
    talkBtn.style.cssText = 'flex:1;padding:11px;background:linear-gradient(180deg,#f472b6,#db2777);color:#fff;';
    talkBtn.textContent = '💬 Chat with Aria';
    talkBtn.addEventListener('click', () => { sfx.coin(); lineIdx++; renderInner(); });

    const codexBtn = document.createElement('button'); codexBtn.className = 'act-btn';
    codexBtn.style.cssText = 'flex:1;padding:11px;background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;';
    codexBtn.textContent = '📖 Open Codex';
    codexBtn.addEventListener('click', () => { stage.dispose(); ov.remove(); if (onGoCodex) onGoCodex(); });

    const closeBtn = document.createElement('button'); closeBtn.className = 'act-btn';
    closeBtn.style.cssText = 'width:100%;padding:9px;background:#1e293b;color:#cbd5e1;border:1px solid #334155;';
    closeBtn.textContent = 'Leave Guild Hall';
    closeBtn.addEventListener('click', () => { stage.dispose(); ov.remove(); });

    row.append(talkBtn, codexBtn);
    card.append(row, closeBtn);
  };
  renderInner();
}

// --- NEW DEDICATED 👑 CROWN TAB: Visual Star-Crown Shards + 13-Piece Shovel + Rare Treasure Maps! ---
export function renderCrownTab(container, onHudUpdate, onGoMineFloor) {
  disposeStoryStages();
  container.innerHTML = '';
  const purified = state.purifiedGuardians || [];

  // 1. Visual Star-Crown Canvas with 13 Glowing Shard Sockets
  const crownBox = document.createElement('div');
  crownBox.style.cssText = 'background:radial-gradient(circle at 50% 25%,#3b0764,#090d1a);border:2px solid #fde047;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:0 10px 28px rgba(0,0,0,0.7);';
  crownBox.innerHTML = `
    <div style="font-size:16px;font-weight:900;color:#fde047;">👑 THE SHATTERED STAR-CROWN (${purified.length}/13 SHARDS)</div>
    <div style="font-size:11px;color:#cbd5e1;text-align:center;">Each purified Mine Boss restores a Crown Shard and permanently stacks its power!</div>
  `;
  const cvs = document.createElement('canvas');
  cvs.width = 560; cvs.height = 240;
  cvs.style.cssText = 'width:100%;max-width:420px;height:auto;display:block;';
  crownBox.appendChild(cvs);
  container.appendChild(crownBox);

  const ctx = cvs.getContext('2d');
  // Draw golden Star-Crown silhouette + 13 shard gem sockets
  ctx.clearRect(0, 0, 560, 240);
  const grad = ctx.createLinearGradient(0, 40, 0, 210);
  grad.addColorStop(0, '#fef08a'); grad.addColorStop(0.5, '#f59e0b'); grad.addColorStop(1, '#92400e');
  ctx.fillStyle = grad; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(75, 195);
  ctx.lineTo(55, 85); ctx.lineTo(135, 130); ctx.lineTo(175, 55); ctx.lineTo(235, 118);
  ctx.lineTo(280, 32); // Center Astral peak
  ctx.lineTo(325, 118); ctx.lineTo(385, 55); ctx.lineTo(425, 130); ctx.lineTo(505, 85);
  ctx.lineTo(485, 195); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Crown base band
  ctx.fillStyle = '#78350f'; ctx.fillRect(75, 178, 410, 24);
  ctx.strokeStyle = '#fde047'; ctx.strokeRect(75, 178, 410, 24);

  // 13 Shard socket positions around the crown peaks & band
  const sockets = [
    [95, 189], [148, 189], [202, 189], [254, 189], [306, 189], [358, 189], [412, 189], [465, 189],
    [72, 102], [175, 76], [385, 76], [488, 102], [280, 62]
  ];
  GUARDIANS.forEach((g, i) => {
    const [sx, sy] = sockets[i], got = purified.includes(i), r = i === 12 ? 18 : 12;
    ctx.save();
    if (got) { ctx.shadowColor = g.color; ctx.shadowBlur = 18; ctx.fillStyle = g.color; }
    else { ctx.fillStyle = '#1e293b'; }
    ctx.beginPath();
    ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.85, sy); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.85, sy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = got ? '#ffffff' : '#475569'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  });

  // 2. Collected vs Missing Crown Shards List
  const shardGrid = document.createElement('div');
  shardGrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;';
  GUARDIANS.forEach((g, i) => {
    const got = purified.includes(i);
    const chip = document.createElement('div');
    chip.style.cssText = `background:${got ? 'linear-gradient(135deg,#1e1b4b,#131b2e)' : '#0f172a'};border:1.5px solid ${got ? g.color : '#24324d'};border-radius:10px;padding:7px 8px;`;
    chip.innerHTML = `
      <div style="font-size:11px;font-weight:900;color:${got ? g.color : '#64748b'};">${got ? '✨' : '🔒'} #${i + 1} ${g.relic}</div>
      <div style="font-size:10px;color:${got ? '#00ff9d' : '#475569'};margin-top:2px;">${got ? g.blessing : `Defeat ${MINES[i].name} Boss`}</div>
    `;
    shardGrid.appendChild(chip);
  });
  container.appendChild(shardGrid);

  // 3. Master Treasure Shovel (13 Pieces — 1 in each mine!)
  const shvPieces = state.shovelPieces || [];
  const shvCard = document.createElement('div');
  shvCard.style.cssText = 'background:linear-gradient(135deg,#291d0e,#131b2e);border:2px solid #f59e0b;border-radius:14px;padding:11px 12px;display:flex;flex-direction:column;gap:8px;margin-top:4px;';
  const pieceBadges = MINES.map((m, i) => {
    const got = hasShovelPiece(i);
    return `<span style="padding:2px 6px;border-radius:6px;font-size:10px;font-weight:800;background:${got ? '#f59e0b' : '#1e293b'};color:${got ? '#1c1003' : '#64748b'};">${got ? '⛏️' : '·'} M${i + 1}</span>`;
  }).join(' ');
  shvCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:14px;font-weight:900;color:#fde047;">⛏️ Master Treasure Shovel</span>
      <span style="font-size:11px;font-weight:900;color:${state.shovelCrafted ? '#00ff9d' : '#f59e0b'};">${state.shovelCrafted ? 'CRAFTED ✓' : `${shvPieces.length}/13 Pieces`}</span>
    </div>
    <div class="sub">Find 1 golden Shovel Piece (amber light beam) in each of the 13 mines, then forge the Shovel to dig up Treasure Map ❌ spots!</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;">${pieceBadges}</div>
  `;
  if (canCraftShovel()) {
    const craftBtn = document.createElement('button');
    craftBtn.className = 'act-btn';
    craftBtn.style.cssText = 'width:100%;padding:11px;font-size:13px;background:linear-gradient(180deg,#00ff9d,#10b981);color:#03150e;';
    craftBtn.textContent = '🔨 CRAFT MASTER TREASURE SHOVEL!';
    craftBtn.addEventListener('click', () => { if (craftShovel()) { sfx.jackpot(); onHudUpdate(); renderCrownTab(container, onHudUpdate, onGoMineFloor); } });
    shvCard.appendChild(craftBtn);
  }
  container.appendChild(shvCard);

  // 4. Rare Treasure Maps (Show Mine, Floor & X marks the spot!)
  const maps = state.treasureMaps || [];
  const mapHead = document.createElement('div');
  mapHead.style.cssText = 'font-size:12px;font-weight:900;color:#ff2e63;text-transform:uppercase;margin-top:6px;';
  mapHead.textContent = `🗺️ Rare Treasure Maps (${maps.length} Active) — Dig ❌ for Generous 💎 Diamond Mines!`;
  container.appendChild(mapHead);

  if (!maps.length) {
    const empty = document.createElement('div');
    empty.className = 'card';
    empty.innerHTML = '<div><strong>No Treasure Maps Yet</strong><div class="sub">Keep mining ore veins & Motherlodes! Rare Treasure Maps drop randomly and lead to secret generous 💎 Diamond Vaults.</div></div>';
    container.appendChild(empty);
  } else {
    maps.forEach((mp) => {
      const mCard = document.createElement('div');
      mCard.style.cssText = 'background:linear-gradient(135deg,#3b2313,#1a132b);border:2px solid #f59e0b;border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center;';
      // Mini-map canvas showing the red X
      const mc = document.createElement('canvas'); mc.width = 76; mc.height = 76;
      mc.style.cssText = 'width:68px;height:68px;border-radius:8px;border:2px solid #fde047;background:#d6b98c;flex-shrink:0;';
      const mctx = mc.getContext('2d');
      mctx.strokeStyle = 'rgba(120,53,15,0.28)'; mctx.lineWidth = 1;
      for (let g = 12; g < 76; g += 12) { mctx.beginPath(); mctx.moveTo(g, 0); mctx.lineTo(g, 76); mctx.stroke(); mctx.beginPath(); mctx.moveTo(0, g); mctx.lineTo(76, g); mctx.stroke(); }
      const px = (mp.x / 20) * 60 + 8, py = (mp.y / 20) * 60 + 8;
      mctx.strokeStyle = '#dc2626'; mctx.lineWidth = 4; mctx.lineCap = 'round';
      mctx.beginPath(); mctx.moveTo(px - 7, py - 7); mctx.lineTo(px + 7, py + 7); mctx.moveTo(px + 7, py - 7); mctx.lineTo(px - 7, py + 7); mctx.stroke();

      const info = document.createElement('div');
      info.style.cssText = 'flex:1;min-width:0;';
      info.innerHTML = `
        <div style="font-size:13px;font-weight:900;color:#fde047;">🗺️ ${MINES[mp.mineIdx]?.name || 'Mine'} · Floor ${mp.floor}</div>
        <div class="sub" style="color:#ff85a2;">❌ Dig Spot: Tile (${mp.x}, ${mp.y})</div>
        <div class="sub" style="color:${state.shovelCrafted ? '#00ff9d' : '#f59e0b'};">${state.shovelCrafted ? '⛏️ Shovel Ready — Go dig the red ❌!' : `🔒 Need Master Shovel (${shvPieces.length}/13 pieces)`}</div>
      `;
      const goBtn = document.createElement('button');
      goBtn.className = 'act-btn';
      goBtn.style.cssText = 'padding:8px 10px;font-size:11px;background:linear-gradient(180deg,#ff2e63,#be123c);color:#fff;flex-shrink:0;';
      goBtn.textContent = 'Go Mine';
      goBtn.addEventListener('click', () => { sfx.coin(); if (onGoMineFloor) onGoMineFloor(mp.mineIdx, mp.floor); });
      mCard.append(mc, info, goBtn);
      container.appendChild(mCard);
    });
  }
}

export function renderCodexTab(container) {
  disposeStoryStages();
  container.innerHTML = '';
  const purified = state.purifiedGuardians || [];
  const relicsFound = totalCollectiblesFound();

  const topWrap = document.createElement('div');
  topWrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
  const stageSlot = document.createElement('div');
  topWrap.appendChild(stageSlot);
  const infoBar = document.createElement('div');
  infoBar.style.cssText = 'background:linear-gradient(135deg,#2e1065,#131b2e);border:1px solid #f472b6;border-radius:12px;padding:10px 12px;';
  infoBar.innerHTML = `
    <div style="font-size:15px;font-weight:900;color:#fde047;">📖 Star-Crown Codex & Collectibles</div>
    <div class="sub" style="color:#00ff9d;">👑 Guardians Purified: <strong>${purified.length}/13</strong> (All Guardian Blessings stack permanently!)</div>
    <div class="sub" style="color:#38bdf8;">🏺 Mine Collectibles Found: <strong>${relicsFound}/39</strong> (Find all 3 in a mine for +Gold, +8💎 & +15% Mine Yield!)</div>
  `;
  topWrap.appendChild(infoBar);
  container.appendChild(topWrap);
  mountPortraitStage(stageSlot, 'assets/aria.jpg', '#ff4da6', 210);

  GUARDIANS.forEach((g, idx) => {
    const cleared = purified.includes(idx);
    const found = getMineCollectibles(idx);
    const setDone = found.length >= 3;

    const card = document.createElement('div');
    card.style.cssText = `background:${cleared ? 'linear-gradient(135deg,#1e1b4b,#131b2e)' : '#111827'};border:2px solid ${setDone ? '#fde047' : cleared ? g.color : '#24324d'};border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center;`;

    const thumb = document.createElement('img');
    thumb.src = g.img;
    thumb.style.cssText = `width:64px;height:86px;border-radius:10px;object-fit:cover;object-position:center 15%;flex-shrink:0;border:2px solid ${cleared ? g.color : '#334155'};filter:${cleared ? 'none' : 'grayscale(1) brightness(0.35)'};`;

    const body = document.createElement('div');
    body.style.cssText = 'flex:1;min-width:0;';
    const colHtml = g.collectibles.map((cname, ci) => {
      const got = found.includes(ci);
      return `<div style="font-size:10.5px;color:${got ? '#fde047' : '#64748b'};">${got ? '✅' : '⬜'} ${got ? cname : 'Hidden Relic (Explore Mine)'}</div>`;
    }).join('');

    body.innerHTML = `
      <div style="font-size:13px;font-weight:900;color:${cleared ? g.color : '#94a3b8'};">#${idx + 1} ${MINES[idx].name} · ${cleared ? g.name : 'Sealed Sanctum'}</div>
      <div style="font-size:11px;color:${cleared ? '#00ff9d' : '#64748b'};margin-top:2px;">${cleared ? `✨ Active: ${g.blessing}` : `🔒 Defeat Mine Boss → ${g.blessing}`}</div>
      <div style="margin-top:4px;display:flex;flex-direction:column;gap:1px;">${colHtml}</div>
    `;

    card.append(thumb, body);
    if (cleared) {
      const btn = document.createElement('button');
      btn.className = 'act-btn';
      btn.style.cssText = 'padding:8px 10px;font-size:12px;background:#38bdf8;color:#031520;flex-shrink:0;';
      btn.textContent = '🎬';
      btn.addEventListener('click', () => playGuardianCutscene(idx));
      card.appendChild(btn);
    }
    container.appendChild(card);
  });
}
