import { sfx } from './sfx.js?v=1';

export const UPKEEP_TITLES = [
  'Reinforce Timber Beams', 'Vent Toxic Cavern Gas', 'Repair Ore Elevator',
  'Calibrate Crystal Drills', 'Seal Magma Fissures', 'Charge Lumina Generators'
];

export function openUpkeepActivity(mineIdx, container, onComplete, onCancel) {
  container.innerHTML = '';
  const titleTxt = UPKEEP_TITLES[mineIdx % UPKEEP_TITLES.length];
  let progress = 0;

  const card = document.createElement('div');
  card.style.cssText = 'background:linear-gradient(180deg,#1e293b,#0f172a);border:2px solid #38bdf8;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;margin:auto 0;';
  card.innerHTML = `
    <div style="text-align:center;font-size:16px;font-weight:900;color:#38bdf8;">🛠️ Mine Preparation: ${titleTxt}</div>
    <div style="text-align:center;font-size:12px;color:#cbd5e1;">Tap the glowing repair nodes 5 times to stabilize the shaft and earn +Gold & +2💎!</div>
    <div style="width:100%;height:14px;background:#090d1a;border-radius:999px;overflow:hidden;border:1px solid #334155;">
      <div id="upkeep-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#38bdf8,#00ff9d);transition:width 0.15s;"></div>
    </div>
  `;

  const tapBtn = document.createElement('button');
  tapBtn.className = 'act-btn';
  tapBtn.style.cssText = 'width:100%;padding:16px;font-size:15px;background:linear-gradient(180deg,#00ff9d,#10b981);color:#03150e;';
  tapBtn.textContent = '🔧 STABILIZE SHAFT (0/5)';
  tapBtn.addEventListener('click', () => {
    progress++;
    sfx.coin();
    const bar = card.querySelector('#upkeep-bar');
    if (bar) bar.style.width = `${(progress / 5) * 100}%`;
    tapBtn.textContent = `🔧 STABILIZE SHAFT (${progress}/5)`;
    if (progress >= 5) {
      sfx.jackpot();
      tapBtn.disabled = true;
      setTimeout(onComplete, 250);
    }
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'act-btn';
  cancelBtn.style.cssText = 'width:100%;background:#1e293b;color:#cbd5e1;';
  cancelBtn.textContent = 'Back to Mines';
  cancelBtn.addEventListener('click', onCancel);

  card.append(tapBtn, cancelBtn);
  container.appendChild(card);
}
