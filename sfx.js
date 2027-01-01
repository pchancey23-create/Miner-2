let ctx = null;
export let muted = localStorage.getItem('gem_miner_muted') === '1';
export let bgmMuted = localStorage.getItem('gem_miner_bgm_muted') === '1';

function ensureCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('gem_miner_muted', muted ? '1' : '0');
  return muted;
}

function tone(freq, dur = 0.08, type = 'sine', vol = 0.14, slide = 0) {
  if (muted) return;
  try {
    const c = ensureCtx();
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + dur);
  } catch {}
}

export const sfx = {
  rockBreak: () => tone(190, 0.08, 'triangle', 0.16, -90),
  veinBreak: () => { tone(520, 0.09, 'sine', 0.15, 220); setTimeout(() => tone(780, 0.1, 'sine', 0.14), 55); },
  coin:      () => { tone(880, 0.07, 'sine', 0.13); setTimeout(() => tone(1320, 0.11, 'sine', 0.12), 55); },
  jackpot:   () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.15, 'triangle', 0.15), i * 65)),
  shrine:    () => [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'sine', 0.13), i * 70)),
  hitEnemy:  () => tone(160, 0.06, 'sawtooth', 0.12, -50),
  hurt:      () => tone(140, 0.14, 'sawtooth', 0.18, -70),
  bossSlam:  () => tone(95, 0.25, 'sawtooth', 0.22, -45),
  dash:      () => tone(420, 0.11, 'sine', 0.14, 280),
  smash:     () => { tone(130, 0.22, 'sawtooth', 0.2, -70); setTimeout(() => tone(260, 0.16, 'triangle', 0.16, -120), 60); }
};

// === LIGHTWEIGHT PROCEDURAL SYNTH BGM ENGINE ===
const BGM_THEMES = {
  menu:     { tempo: 420, wave: 'sine',     vol: 0.032, notes: [261.6, 329.6, 392.0, 523.3, 392.0, 329.6, 293.7, 392.0] },
  island:   { tempo: 460, wave: 'sine',     vol: 0.030, notes: [293.7, 369.9, 440.0, 587.3, 440.0, 369.9, 329.6, 440.0] },
  mine:     { tempo: 320, wave: 'triangle', vol: 0.028, notes: [220.0, 261.6, 329.6, 293.7, 220.0, 196.0, 246.9, 293.7] },
  infinite: { tempo: 260, wave: 'triangle', vol: 0.030, notes: [196.0, 233.1, 293.7, 392.0, 349.2, 293.7, 233.1, 261.6] },
  empire:   { tempo: 240, wave: 'sawtooth', vol: 0.022, notes: [146.8, 174.6, 220.0, 293.7, 261.6, 220.0, 196.0, 174.6] },
  victory:  { tempo: 360, wave: 'triangle', vol: 0.035, notes: [392.0, 493.9, 587.3, 784.0, 659.3, 587.3, 493.9, 587.3] }
};

let bgmTimer = null, bgmTheme = 'menu', bgmStep = 0;

function bgmTick() {
  if (bgmMuted || !ctx || ctx.state !== 'running') return;
  const t = BGM_THEMES[bgmTheme] || BGM_THEMES.menu;
  const freq = t.notes[bgmStep % t.notes.length];
  bgmStep++;
  try {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = t.wave;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    const dur = Math.max(0.18, (t.tempo / 1000) * 0.85);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(t.vol, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch {}
}

function restartBgmLoop() {
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  if (bgmMuted) return;
  const t = BGM_THEMES[bgmTheme] || BGM_THEMES.menu;
  bgmTimer = setInterval(bgmTick, t.tempo);
}

export function setBgmTheme(theme) {
  if (bgmTheme === theme && bgmTimer) return;
  bgmTheme = BGM_THEMES[theme] ? theme : 'menu';
  bgmStep = 0;
  restartBgmLoop();
}

export function toggleBgm() {
  bgmMuted = !bgmMuted;
  localStorage.setItem('gem_miner_bgm_muted', bgmMuted ? '1' : '0');
  if (bgmMuted) {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  } else {
    try { ensureCtx(); } catch {}
    restartBgmLoop();
  }
  return bgmMuted;
}

// Unlock Web Audio cleanly on first tap/click so BGM starts automatically if enabled
if (typeof window !== 'undefined') {
  const unlock = () => {
    try { if (!bgmMuted) { ensureCtx(); if (!bgmTimer) restartBgmLoop(); } } catch {}
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
}
