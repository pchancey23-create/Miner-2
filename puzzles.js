import { sfx } from './sfx.js?v=1';

export const PUZZLE_NAMES = ['Crystal Sequence', 'Rune Pair Match', 'Starlight Lock'];

export function openPuzzle(typeIdx, container, onSolved, onCancel) {
  container.innerHTML = '';
  const card = document.createElement('div');
  card.style.cssText = 'background:linear-gradient(180deg,#1e1b4b,#0f172a);border:2px solid #c084fc;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;margin:auto 0;';
  const title = document.createElement('div');
  title.style.cssText = 'text-align:center;font-size:16px;font-weight:900;color:#e879f9;';
  title.textContent = `🔮 Ancient Shrine: ${PUZZLE_NAMES[typeIdx % PUZZLE_NAMES.length]}`;
  const sub = document.createElement('div');
  sub.style.cssText = 'text-align:center;font-size:12px;color:#cbd5e1;';
  const body = document.createElement('div');
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'act-btn';
  cancelBtn.style.cssText = 'width:100%;background:#1e293b;color:#cbd5e1;';
  cancelBtn.textContent = 'Leave Shrine';
  cancelBtn.addEventListener('click', onCancel);
  card.append(title, sub, body, cancelBtn);
  container.appendChild(card);

  const mode = typeIdx % 3;
  if (mode === 0) {
    // Crystal Sequence: tap numbers 1..6 in ascending order
    sub.textContent = 'Tap the glowing crystals in order from 1 to 6!';
    const nums = [1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    let need = 1;
    body.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';
    nums.forEach((n) => {
      const b = document.createElement('button'); b.className = 'act-btn';
      b.style.cssText = 'padding:18px;font-size:18px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;';
      b.textContent = `💎 ${n}`;
      b.addEventListener('click', () => {
        if (n === need) {
          sfx.coin(); b.disabled = true; b.style.background = '#00ff9d'; need++;
          if (need > 6) { sfx.jackpot(); onSolved(); }
        } else { sfx.hurt(); }
      });
      body.appendChild(b);
    });
  } else if (mode === 1) {
    // Rune Pair Match (3 pairs)
    sub.textContent = 'Match all 3 pairs of ancient crystal runes!';
    const icons = ['🔥','❄️','⚡','🔥','❄️','⚡'].sort(() => Math.random() - 0.5);
    let first = null, matched = 0;
    body.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';
    icons.forEach((ic) => {
      const b = document.createElement('button'); b.className = 'act-btn';
      b.style.cssText = 'padding:18px;font-size:20px;background:#1e293b;color:#fde047;border:1px solid #c084fc;';
      b.textContent = '?';
      b.addEventListener('click', () => {
        if (b.dataset.done || b === first) return;
        sfx.coin(); b.textContent = ic;
        if (!first) { first = b; }
        else {
          if (first.textContent === ic) {
            first.dataset.done = b.dataset.done = '1'; first.style.background = b.style.background = '#065f46';
            first = null; matched++;
            if (matched === 3) { sfx.jackpot(); setTimeout(onSolved, 250); }
          } else {
            const prev = first; first = null;
            setTimeout(() => { prev.textContent = '?'; b.textContent = '?'; }, 450);
          }
        }
      });
      body.appendChild(b);
    });
  } else {
    // Starlight Lock: toggle all 4 switches ON
    sub.textContent = 'Align all 4 Starlight Seals to GOLD to unlock the Shrine!';
    const states = [true, false, false, true];
    body.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;';
    const render = () => {
      body.innerHTML = '';
      states.forEach((on, i) => {
        const b = document.createElement('button'); b.className = 'act-btn';
        b.style.cssText = `padding:18px 4px;font-size:18px;background:${on ? '#fde047' : '#1e293b'};color:${on ? '#1c1003' : '#94a3b8'};`;
        b.textContent = on ? '✨' : '🌑';
        b.addEventListener('click', () => {
          sfx.coin(); states[i] = !states[i];
          if (i > 0) states[i - 1] = !states[i - 1];
          render();
          if (states.every(Boolean)) { sfx.jackpot(); setTimeout(onSolved, 250); }
        });
        body.appendChild(b);
      });
    };
    render();
  }
}
