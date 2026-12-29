let ctx = null;
export let muted = localStorage.getItem('gem_miner_muted') === '1';

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('gem_miner_muted', muted ? '1' : '0');
  return muted;
}

function tone(freq, dur = 0.08, type = 'sine', vol = 0.14, slide = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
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
  bossSlam:  () => tone(95, 0.25, 'sawtooth', 0.22, -45)
};
