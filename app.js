// ── Floating Particles ────────────────────────────────────────────
(function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['#c084fc', '#fbbf24', '#60a5fa', '#34d399', '#f472b6'];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 10 + 4;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${10 + Math.random() * 18}s;
      animation-delay:${Math.random() * 16}s;
    `;
    container.appendChild(p);
  }
})();

// ── State ─────────────────────────────────────────────────────────
let generateCount = 0;
const history = [];

// ── Helpers ───────────────────────────────────────────────────────
function getRange(n) {
  if (n <= 10) return 'range-1';
  if (n <= 20) return 'range-2';
  if (n <= 30) return 'range-3';
  if (n <= 40) return 'range-4';
  return 'range-5';
}

function pickNumbers() {
  const pool = Array.from({ length: 45 }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 6).sort((a, b) => a - b);
}

function formatTime(date) {
  return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ── Confetti ──────────────────────────────────────────────────────
function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  const colors = ['#c084fc', '#fbbf24', '#60a5fa', '#34d399', '#f87171', '#fb923c'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left:${Math.random() * 100}%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${1.2 + Math.random() * 1.5}s;
      animation-delay:${Math.random() * 0.5}s;
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    container.appendChild(piece);
    piece.addEventListener('animationend', () => piece.remove());
  }
}

// ── Main Generate ─────────────────────────────────────────────────
function generateLotto() {
  const btn = document.getElementById('generateBtn');
  const btnText = document.getElementById('btnText');

  btn.disabled = true;
  btnText.textContent = '🎲 생성 중...';

  setTimeout(() => {
    const combos = Array.from({ length: 5 }, () => pickNumbers());
    renderCombos(combos);
    updateStats(combos);
    addHistory(combos);
    launchConfetti();

    btn.disabled = false;
    btnText.textContent = '✨ 5개 조합 추천받기';
  }, 600);
}

// ── Render Combos ─────────────────────────────────────────────────
function renderCombos(combos) {
  const container = document.getElementById('ballsContainer');
  container.innerHTML = '';

  combos.forEach((numbers, rowIdx) => {
    const comboRow = document.createElement('div');
    comboRow.className = 'combo-row';

    const label = document.createElement('span');
    label.className = 'combo-label';
    label.textContent = `A${rowIdx + 1}`;
    comboRow.appendChild(label);

    const ballsRow = document.createElement('div');
    ballsRow.className = 'balls-row';

    numbers.forEach((num, i) => {
      const ball = document.createElement('div');
      ball.className = `ball ${getRange(num)}`;
      ball.textContent = num;
      ball.setAttribute('aria-label', `번호 ${num}`);
      ballsRow.appendChild(ball);
      setTimeout(() => ball.classList.add('show'), 80 * i + 60 + rowIdx * 100);
    });

    comboRow.appendChild(ballsRow);
    container.appendChild(comboRow);
  });
}

// ── Stats ─────────────────────────────────────────────────────────
function updateStats() {
  generateCount++;
  document.getElementById('statCount').textContent = generateCount;
}

// ── History ───────────────────────────────────────────────────────
function addHistory(combos) {
  history.unshift({ combos, time: new Date() });
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('historyList');
  if (history.length === 0) {
    list.innerHTML = '<p class="empty-history">아직 생성된 번호가 없습니다.</p>';
    return;
  }

  list.innerHTML = '';
  history.slice(0, 5).forEach((entry, idx) => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.style.flexDirection = 'column';
    item.style.alignItems = 'flex-start';
    item.style.gap = '8px';

    const headerRow = document.createElement('div');
    headerRow.style.cssText = 'display:flex; justify-content:space-between; width:100%; align-items:center;';
    headerRow.innerHTML = `
      <span class="history-index" style="font-size:0.8rem;">#${history.length - idx} 추첨</span>
      <span class="history-time">${formatTime(entry.time)}</span>
    `;
    item.appendChild(headerRow);

    entry.combos.forEach((numbers, ri) => {
      const comboLine = document.createElement('div');
      comboLine.style.cssText = 'display:flex; align-items:center; gap:6px;';

      const lbl = document.createElement('span');
      lbl.style.cssText = 'font-size:0.65rem; font-weight:700; color:var(--text-muted); min-width:22px; text-align:right;';
      lbl.textContent = `A${ri + 1}`;
      comboLine.appendChild(lbl);

      const miniBalls = numbers.map(n =>
        `<div class="mini-ball ${getRange(n)}">${n}</div>`
      ).join('');
      const ballsWrap = document.createElement('div');
      ballsWrap.className = 'mini-balls';
      ballsWrap.innerHTML = miniBalls;
      comboLine.appendChild(ballsWrap);
      item.appendChild(comboLine);
    });

    list.appendChild(item);
  });
}

function clearHistory() {
  history.length = 0;
  renderHistory();
}
