// Snow Court game loop: two painted courtyards, one list of quiet
// disagreements. Click a difference on either panel and a gold ring marks
// it on both; the big counter of differences remaining falls, a wind
// chime rings one note higher, and the snow keeps falling.

import { LEVELS, DIFFERENCES } from './levels.js';
import { drawCourt } from './scene.js';
import { ChimeBox } from './audio.js';

const PANEL = 580;
const LEFT_X = 16;
const RIGHT_X = 644;
const PANEL_Y = 20;

const canvas = document.getElementById('court');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const chimes = new ChimeBox();

const game = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  hintsLeft: 3,
  timeLeft: 180,
  mode: 'playing', // playing | won | lost | showcase
  hintId: null,
  hintUntil: 0,
  wrong: [],       // {x, y, panel, until}
  sparks: [],      // {x, y, vx, vy, born}
  message: '',
  shakeUntil: 0,
};

function level() {
  return LEVELS[game.levelIndex];
}

function remaining() {
  return level().differences.length - game.found.size;
}

function startLevel(index) {
  game.levelIndex = index;
  game.found = new Set();
  game.combo = 0;
  game.hintsLeft = level().hints;
  game.timeLeft = level().seconds;
  game.mode = 'playing';
  game.hintId = null;
  game.wrong = [];
  game.sparks = [];
  game.message = `${level().hanzi} — ${level().differences.length} differences hide in the snow. Click either court.`;
  syncHud();
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  el('level-name').textContent = `${level().hanzi} · ${level().name}`;
  el('remaining').textContent = remaining();
  el('found-count').textContent = `${game.found.size} / ${level().differences.length} found`;
  el('timer').textContent = formatTime(game.timeLeft);
  el('timer').classList.toggle('urgent', game.timeLeft <= 30 && game.mode === 'playing');
  el('score').textContent = game.score;
  el('combo').textContent = game.combo > 1 ? `combo ×${game.combo}` : '';
  el('hint-btn').textContent = `🔔 Hint (${game.hintsLeft})`;
  el('hint-btn').disabled = game.hintsLeft <= 0 || game.mode !== 'playing';
  el('message').textContent = game.message;
  el('timebar-fill').style.width = `${(game.timeLeft / level().seconds) * 100}%`;
  document.querySelectorAll('.level-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === game.levelIndex);
  });
}

function burst(panelX, x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const speed = 0.04 + Math.random() * 0.11;
    game.sparks.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.03,
      born: performance.now(),
    });
  }
}

function markFound(id) {
  game.found.add(id);
  game.combo += 1;
  const gained = 100 + (game.combo - 1) * 25;
  game.score += gained;
  const d = DIFFERENCES[id];
  burst(LEFT_X, d.x, d.y);
  burst(RIGHT_X, d.x, d.y);
  chimes.found(game.found.size - 1);
  game.message = `Found: ${d.label}. +${gained}`;
  if (game.hintId === id) game.hintId = null;
  if (remaining() === 0) {
    game.mode = 'won';
    const bonus = Math.ceil(game.timeLeft) * 2;
    game.score += bonus;
    game.message = `Court cleared — every difference found. Time bonus +${bonus}.`;
    chimes.cleared();
  }
  syncHud();
}

function useHint() {
  if (game.mode !== 'playing' || game.hintsLeft <= 0) return;
  const unfound = level().differences.filter((id) => !game.found.has(id));
  if (!unfound.length) return;
  game.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = performance.now() + 2800;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.message = 'A chime rings somewhere in the court… (−50)';
  chimes.wake();
  chimes.hint();
  syncHud();
}

canvas.addEventListener('pointerdown', (event) => {
  chimes.wake();
  if (game.mode !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const cx = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const panelX = cx >= RIGHT_X ? RIGHT_X : LEFT_X;
  const x = cx - panelX;
  const y = cy - PANEL_Y;
  if (x < 0 || x > PANEL || y < 0 || y > PANEL) return;

  let best = null;
  let bestDist = Infinity;
  for (const id of level().differences) {
    if (game.found.has(id)) continue;
    const d = DIFFERENCES[id];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) {
      best = id;
      bestDist = dist;
    }
  }
  if (best) {
    markFound(best);
  } else {
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrong.push({ x, y, panelX, until: performance.now() + 700 });
    game.shakeUntil = performance.now() + 260;
    game.message = 'Only snow there. −5 seconds.';
    chimes.wrong();
    syncHud();
  }
});

function drawRing(panelX, d, time, style) {
  const x = panelX + d.x;
  const y = PANEL_Y + d.y;
  ctx.save();
  if (style === 'found') {
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 4.5;
    ctx.shadowColor = 'rgba(242,193,78,0.85)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,244,214,0.95)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, d.r - 5, 0, Math.PI * 2);
    ctx.stroke();
    // A tiny plum blossom pinned to the top of the ring.
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 6, y - d.r + Math.sin(a) * 6, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#e07a9a';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y - d.r, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.fill();
  } else if (style === 'hint') {
    const pulse = d.r + 8 + Math.sin(time / 180) * 7;
    ctx.strokeStyle = 'rgba(126,231,216,0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -time / 40;
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 'revealed') {
    ctx.strokeStyle = 'rgba(126,231,216,0.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrame(panelX, label) {
  ctx.save();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.strokeRect(panelX - 2, PANEL_Y - 2, PANEL + 4, PANEL + 4);
  ctx.strokeStyle = 'rgba(20,32,44,0.65)';
  ctx.lineWidth = 1;
  ctx.strokeRect(panelX + 3, PANEL_Y + 3, PANEL - 6, PANEL - 6);
  ctx.fillStyle = 'rgba(16,28,40,0.72)';
  const w = ctx.measureText(label).width + 64;
  ctx.beginPath();
  ctx.roundRect(panelX + PANEL / 2 - w / 2, PANEL_Y + PANEL - 34, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, panelX + PANEL / 2, PANEL_Y + PANEL - 18);
  ctx.restore();
}

function drawDivider(time) {
  const cx = (LEFT_X + PANEL + RIGHT_X) / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, PANEL_Y + 8);
  ctx.lineTo(cx, PANEL_Y + PANEL - 8);
  ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '20px serif';
  ctx.textAlign = 'center';
  '雪庭寻异'.split('').forEach((ch, i) => ctx.fillText(ch, cx, PANEL_Y + 66 + i * 30));
  // The remaining counter, big enough to read across the room.
  const cy = PANEL_Y + PANEL / 2;
  const pulse = 1 + Math.sin(time / 700) * 0.03;
  ctx.beginPath();
  ctx.arc(cx, cy, 27 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = '#16262e';
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(remaining()), cx, cy + 3);
  ctx.font = '9px Georgia, serif';
  ctx.fillStyle = '#f3e6c8';
  ctx.fillText('LEFT', cx, cy + 17);
  '梅'.split('').forEach((ch) => ctx.fillText(ch, cx, PANEL_Y + PANEL - 52));
  ctx.restore();
}

function drawOverlay() {
  if (game.mode !== 'won' && game.mode !== 'lost') return;
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,32,0.55)';
  ctx.fillRect(LEFT_X, PANEL_Y, RIGHT_X + PANEL - LEFT_X, PANEL);
  const cx = canvas.width / 2;
  const cy = PANEL_Y + PANEL / 2;
  ctx.beginPath();
  ctx.roundRect(cx - 270, cy - 118, 540, 236, 20);
  ctx.fillStyle = 'rgba(18,34,48,0.94)';
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(game.mode === 'won' ? '✿ Court Cleared ✿' : 'The Snow Settles…', cx, cy - 48);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '20px Georgia, serif';
  const line = game.mode === 'won'
    ? `${level().hanzi} · all ${level().differences.length} differences found · ${formatTime(game.timeLeft)} to spare`
    : `${remaining()} differences stayed hidden — ringed in teal.`;
  ctx.fillText(line, cx, cy - 4);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#f2c14e';
  ctx.fillText(`Score ${game.score}`, cx, cy + 42);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#bcd4de';
  const next = game.levelIndex < LEVELS.length - 1 ? 'Press N for the next court · R to replay' : 'Press R to play this court again · 1–3 for another';
  ctx.fillText(next, cx, cy + 80);
  ctx.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  if (game.mode === 'playing') {
    game.timeLeft -= dt / 1000;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.mode = 'lost';
      game.message = 'Time — the unfound differences are ringed in teal.';
      chimes.wrong();
    }
    syncHud();
  }
  if (game.hintId && now > game.hintUntil) game.hintId = null;
  game.wrong = game.wrong.filter((w) => now < w.until);
  game.sparks = game.sparks.filter((s) => now - s.born < 750);

  ctx.save();
  if (now < game.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
  }
  ctx.clearRect(-8, -8, canvas.width + 16, canvas.height + 16);
  drawCourt(ctx, LEFT_X, PANEL_Y, level(), 'left', now);
  drawCourt(ctx, RIGHT_X, PANEL_Y, level(), 'right', now);

  for (const id of level().differences) {
    const d = DIFFERENCES[id];
    if (game.found.has(id)) {
      drawRing(LEFT_X, d, now, 'found');
      drawRing(RIGHT_X, d, now, 'found');
    } else if (game.mode === 'lost') {
      drawRing(LEFT_X, d, now, 'revealed');
      drawRing(RIGHT_X, d, now, 'revealed');
    }
  }
  if (game.hintId) {
    drawRing(LEFT_X, DIFFERENCES[game.hintId], now, 'hint');
    drawRing(RIGHT_X, DIFFERENCES[game.hintId], now, 'hint');
  }
  for (const w of game.wrong) {
    ctx.strokeStyle = 'rgba(232,90,70,0.95)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    const x = w.panelX + w.x;
    const y = PANEL_Y + w.y;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13);
    ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13);
    ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }
  for (const s of game.sparks) {
    const age = now - s.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 750);
    ctx.beginPath();
    ctx.arc(s.x + s.vx * age, s.y + s.vy * age + age * age * 0.00012, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFrame(LEFT_X, 'LEFT COURT 左庭');
  drawFrame(RIGHT_X, 'RIGHT COURT 右庭');
  drawDivider(now);
  drawOverlay();
  ctx.restore();
  requestAnimationFrame(frame);
}

el('hint-btn').addEventListener('click', useHint);
el('restart-btn').addEventListener('click', () => { chimes.wake(); startLevel(game.levelIndex); });
document.querySelectorAll('.level-btn').forEach((btn, i) => {
  btn.addEventListener('click', () => { chimes.wake(); game.score = 0; startLevel(i); });
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  chimes.wake();
  if (key === 'h') useHint();
  else if (key === 'r') startLevel(game.levelIndex);
  else if (key === 'n' && game.mode === 'won' && game.levelIndex < LEVELS.length - 1) {
    startLevel(game.levelIndex + 1);
  } else if (key >= '1' && key <= '3') {
    game.score = 0;
    startLevel(Number(key) - 1);
  } else if (key === 'm') {
    game.message = chimes.toggleMute() ? 'Chimes muted.' : 'Chimes ringing.';
    syncHud();
  }
});

// Showcase states (#cover, #play, #hint, #win) freeze a real game mid-hunt
// so screenshots show markers, unfound differences and the counter at once.
function showcase(name) {
  const setups = {
    cover: { level: 0, found: 3, score: 375, time: 167, hints: 3 },
    play: { level: 1, found: 4, score: 550, time: 158, hints: 2 },
    hint: { level: 2, found: 5, score: 675, time: 141, hints: 1, hint: true },
    win: { level: 0, found: 7, score: 1425, time: 96, hints: 2, won: true },
  };
  const setup = setups[name];
  if (!setup) return false;
  startLevel(setup.level);
  game.found = new Set(level().differences.slice(0, setup.found));
  game.score = setup.score;
  game.combo = setup.found;
  game.timeLeft = setup.time;
  game.hintsLeft = setup.hints;
  game.mode = setup.won ? 'won' : 'showcase';
  if (setup.hint) {
    game.hintId = level().differences[setup.found];
    game.hintUntil = performance.now() + 60 * 60 * 1000;
    game.message = 'A chime rings somewhere in the court…';
  } else if (setup.won) {
    game.message = 'Court cleared — every difference found.';
  } else {
    const last = DIFFERENCES[level().differences[setup.found - 1]];
    game.message = `Found: ${last.label}. ${remaining()} still hide in the snow.`;
  }
  syncHud();
  return true;
}

if (!showcase(location.hash.replace('#', ''))) startLevel(0);
requestAnimationFrame(frame);
