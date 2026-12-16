// Twinlight Atelier — game logic.
// Two code-painted twins, a handful of quiet lies between them. Click either
// picture to mark a change; find them all before the timer fades.

import { LEVELS, W, H } from './scenes.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  sound: true,
  completed: new Set(),
  crosshair: { panel: 1, x: W / 2, y: H / 2, visible: false },
};

let timerId = null;
let audioCtx = null;

/* ---------------- sound (synthesised, no files) ---------------- */
function tone(freq, dur = 0.14, type = 'sine', gain = 0.16, when = 0) {
  if (!state.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  found(streak) { tone(660 + streak * 60, 0.16, 'sine', 0.18); tone(990 + streak * 60, 0.2, 'sine', 0.14, 0.07); },
  miss() { tone(170, 0.2, 'triangle', 0.16); tone(128, 0.24, 'triangle', 0.12, 0.05); },
  hint() { tone(1180, 0.12, 'sine', 0.1); tone(1560, 0.16, 'sine', 0.09, 0.09); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'sine', 0.16, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, i * 0.16)); },
  click() { tone(880, 0.06, 'sine', 0.07); },
};

/* ---------------- rendering ---------------- */
const level = () => LEVELS[state.levelIndex];

function paintPanels() {
  const lv = level();
  const left = $('canvas-left').getContext('2d');
  const right = $('canvas-right').getContext('2d');
  left.clearRect(0, 0, W, H); right.clearRect(0, 0, W, H);
  lv.paint(left, new Set());
  lv.paint(right, new Set(lv.diffs.map((d) => d.id)));
}

function markerEl(diff, panelEl) {
  const rect = panelEl.getBoundingClientRect();
  const scale = rect.width / W;
  const el = document.createElement('div');
  el.className = 'marker';
  el.style.left = `${(diff.x / W) * 100}%`;
  el.style.top = `${(diff.y / H) * 100}%`;
  const size = Math.max(34, diff.r * 1.55 * scale);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  return el;
}

function renderMarkers() {
  for (const side of ['left', 'right']) {
    const box = $(`markers-${side}`);
    const panel = $(`panel-${side}`);
    box.innerHTML = '';
    for (const diff of level().diffs) {
      if (state.found.has(diff.id)) box.appendChild(markerEl(diff, panel));
    }
  }
}

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function renderHud() {
  const total = level().diffs.length;
  const remaining = total - state.found.size;
  $('remaining').textContent = remaining;
  $('remaining-of').textContent = `/ ${total}`;
  $('timer').textContent = fmtTime(state.timeLeft);
  $('timer').classList.toggle('low', state.playing && state.timeLeft <= 20);
  $('score').textContent = state.score;
  $('streak').textContent = `×${state.streak}`;
  $('hints-left').textContent = state.hints;
  $('hint-btn').disabled = !state.playing || state.paused || state.hints <= 0 || remaining === 0;
  $('progress-fill').style.width = `${(state.found.size / total) * 100}%`;
  $('level-sub').textContent = `${level().name} — ${level().sub}`;
  const dots = $('dots');
  dots.innerHTML = '';
  level().diffs.forEach((d) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (state.found.has(d.id) ? ' found' : '');
    dots.appendChild(dot);
  });
  document.querySelectorAll('.level-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === state.levelIndex);
    btn.querySelector('.done').textContent = state.completed.has(LEVELS[i].id) ? '★' : '';
  });
}

let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  $('status').textContent = msg;
}

/* ---------------- overlay ---------------- */
function showOverlay({ kicker, title, body, stars = null, actions }) {
  $('overlay-kicker').textContent = kicker;
  $('overlay-title').textContent = title;
  $('overlay-body').innerHTML = body;
  $('overlay-stars').innerHTML = stars === null ? '' :
    '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  const box = $('overlay-actions');
  box.innerHTML = '';
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = a.label;
    if (a.primary) btn.className = 'primary';
    btn.addEventListener('click', () => { sfx.click(); a.onClick(); });
    box.appendChild(btn);
  }
  $('overlay').hidden = false;
}
function hideOverlay() { $('overlay').hidden = true; }

/* ---------------- game flow ---------------- */
function startLevel(index, { announce = true } = {}) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hints = 3;
  state.timeLeft = level().time;
  state.playing = true;
  state.paused = false;
  $('pause-btn').textContent = 'Pause';
  $('found-list').textContent = '';
  paintPanels();
  renderMarkers();
  renderHud();
  hideOverlay();
  clearInterval(timerId);
  timerId = setInterval(tick, 250);
  if (announce) toast(`${level().name}: find ${level().diffs.length} differences`);
}

function tick() {
  if (!state.playing || state.paused) return;
  state.timeLeft -= 0.25;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    renderHud();
    endLevel(false);
    return;
  }
  renderHud();
}

function starsFor() {
  if (state.mistakes === 0 && state.hints === 3) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}

function endLevel(won) {
  state.playing = false;
  clearInterval(timerId);
  const lv = level();
  const remaining = lv.diffs.filter((d) => !state.found.has(d.id));
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 5;
    state.score += bonus;
    state.completed.add(lv.id);
    sfx.win();
    renderHud();
    const isLast = state.levelIndex === LEVELS.length - 1;
    showOverlay({
      kicker: lv.name,
      title: 'Every lie, found.',
      body: `You spotted all ${lv.diffs.length} differences with ${fmtTime(state.timeLeft)} to spare ` +
        `(+${bonus} time bonus). Score <b>${state.score}</b> · best streak ×${state.bestStreak} · ` +
        `${state.mistakes} miss${state.mistakes === 1 ? '' : 'es'}.`,
      stars: starsFor(),
      actions: [
        ...(isLast ? [] : [{ label: `Next: ${LEVELS[state.levelIndex + 1].name} →`, primary: true, onClick: () => startLevel(state.levelIndex + 1) }]),
        { label: 'Play again', primary: isLast, onClick: () => startLevel(state.levelIndex) },
        ...(isLast ? [{ label: 'Back to Bakery Lane', onClick: () => startLevel(0) }] : []),
      ],
    });
  } else {
    sfx.lose();
    // Reveal what was missed so the player learns the scene.
    for (const d of remaining) state.found.add(d.id);
    renderMarkers(); renderHud();
    showOverlay({
      kicker: lv.name,
      title: 'The light faded…',
      body: `${remaining.length} difference${remaining.length === 1 ? '' : 's'} stayed hidden — ` +
        `now ringed for you: ${remaining.map((d) => d.label.toLowerCase()).join('; ')}.`,
      actions: [
        { label: 'Try again', primary: true, onClick: () => startLevel(state.levelIndex) },
        { label: 'Another scene', onClick: () => startLevel((state.levelIndex + 1) % LEVELS.length) },
      ],
    });
  }
}

function sparks(panelEl, x, y) {
  const colours = ['#7be495', '#ffd166', '#ef6f9c', '#8fd8cf'];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.style.left = `${(x / W) * 100}%`;
    s.style.top = `${(y / H) * 100}%`;
    s.style.background = colours[i % colours.length];
    const a = (i / 14) * Math.PI * 2;
    const dist = 42 + (i % 4) * 16;
    s.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * dist - 18}px`);
    panelEl.querySelector('.markers').appendChild(s);
    setTimeout(() => s.remove(), 800);
  }
}

function guess(panelEl, x, y) {
  if (!state.playing || state.paused) return;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 34));
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    sfx.found(state.streak);
    renderMarkers(); renderHud();
    sparks(panelEl, hit.x, hit.y);
    const left = level().diffs.length - state.found.size;
    toast(left === 0 ? `${hit.label} — that's all of them!` : `${hit.label} (+${gained}) · ${left} to go`);
    $('found-list').textContent = `Found: ${level().diffs.filter((d) => state.found.has(d.id)).map((d) => d.label).join(' · ')}`;
    if (left === 0) setTimeout(() => endLevel(true), 650);
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 30);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    sfx.miss();
    panelEl.classList.remove('shake');
    void panelEl.offsetWidth;
    panelEl.classList.add('shake');
    const mark = document.createElement('span');
    mark.className = 'miss-mark';
    mark.textContent = '✕';
    mark.style.left = `${(x / W) * 100}%`;
    mark.style.top = `${(y / H) * 100}%`;
    panelEl.querySelector('.markers').appendChild(mark);
    setTimeout(() => mark.remove(), 820);
    toast('Nothing changed there — −5s');
    renderHud();
    if (state.timeLeft <= 0) endLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const remaining = level().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  sfx.hint();
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  for (const side of ['left', 'right']) {
    const ring = document.createElement('div');
    ring.className = 'hint-ring';
    ring.style.left = `${(target.x / W) * 100}%`;
    ring.style.top = `${(target.y / H) * 100}%`;
    const size = Math.max(56, target.r * 2.1);
    ring.style.width = `${size}px`; ring.style.height = `${size}px`;
    $(`markers-${side}`).appendChild(ring);
    setTimeout(() => ring.remove(), 2900);
  }
  toast('Look inside the golden rings…');
  renderHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $('pause-btn').textContent = state.paused ? 'Resume' : 'Pause';
  if (state.paused) {
    showOverlay({
      kicker: level().name,
      title: 'Paused',
      body: 'The twins wait. No peeking at the other picture — well, maybe a little.',
      actions: [{ label: 'Resume', primary: true, onClick: togglePause }],
    });
  } else hideOverlay();
}

/* ---------------- input ---------------- */
function panelPoint(panelEl, clientX, clientY) {
  const rect = panelEl.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}
for (const side of ['left', 'right']) {
  const panel = $(`panel-${side}`);
  panel.addEventListener('pointerdown', (e) => {
    const p = panelPoint(panel, e.clientX, e.clientY);
    guess(panel, p.x, p.y);
  });
}

function moveCrosshair() {
  const ch = state.crosshair;
  const panel = $(ch.panel === 0 ? 'panel-left' : 'panel-right');
  const stage = $('stage').getBoundingClientRect();
  const rect = panel.getBoundingClientRect();
  const el = $('crosshair');
  el.hidden = !ch.visible;
  el.style.left = `${rect.left - stage.left + (ch.x / W) * rect.width}px`;
  el.style.top = `${rect.top - stage.top + (ch.y / H) * rect.height}px`;
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (key === 'r') { startLevel(state.levelIndex); return; }
  if (key === 'm') { toggleSound(); return; }
  if (['1', '2', '3'].includes(key)) { startLevel(Number(key) - 1); return; }
  const ch = state.crosshair;
  const step = e.shiftKey ? 42 : 16;
  let used = true;
  if (e.key === 'ArrowLeft') ch.x -= step;
  else if (e.key === 'ArrowRight') ch.x += step;
  else if (e.key === 'ArrowUp') ch.y -= step;
  else if (e.key === 'ArrowDown') ch.y += step;
  else if (e.key === 'Tab') ch.panel = 1 - ch.panel;
  else if (e.key === 'Enter' || e.key === ' ') {
    if (ch.visible) guess($(ch.panel === 0 ? 'panel-left' : 'panel-right'), ch.x, ch.y);
  } else used = false;
  if (used) {
    e.preventDefault();
    ch.visible = true;
    ch.x = Math.min(W - 8, Math.max(8, ch.x));
    ch.y = Math.min(H - 8, Math.max(8, ch.y));
    moveCrosshair();
  }
});
window.addEventListener('resize', () => { renderMarkers(); moveCrosshair(); });

function toggleSound() {
  state.sound = !state.sound;
  $('sound-btn').textContent = state.sound ? 'Sound on' : 'Sound off';
  $('sound-btn').setAttribute('aria-pressed', String(state.sound));
  if (state.sound) sfx.click();
}
$('hint-btn').addEventListener('click', useHint);
$('pause-btn').addEventListener('click', togglePause);
$('restart-btn').addEventListener('click', () => startLevel(state.levelIndex));
$('sound-btn').addEventListener('click', toggleSound);

/* ---------------- level buttons ---------------- */
LEVELS.forEach((lv, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'level-btn';
  btn.innerHTML = `${i + 1}. ${lv.name}<span class="done"></span>`;
  btn.addEventListener('click', () => startLevel(i));
  $('levels').appendChild(btn);
});

/* ---------------- boot + screenshot staging ----------------
   ?shot=play&level=1&found=3 stages a real mid-game moment (markers on,
   several differences still hiding, counter showing) so screenshots are
   honest renders of play, never mock-ups. */
function boot() {
  const shot = params.get('shot');
  const startAt = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 1) - 1));
  startLevel(startAt, { announce: false });
  if (shot) {
    state.sound = false;
    const foundCount = Math.min(level().diffs.length, Math.max(0, Number(params.get('found') || 0)));
    for (let i = 0; i < foundCount; i++) state.found.add(level().diffs[i].id);
    state.score = foundCount * 125;
    state.streak = Math.min(foundCount, 4);
    state.bestStreak = state.streak;
    state.timeLeft = level().time - 47;
    if (shot === 'win') {
      state.found = new Set(level().diffs.map((d) => d.id));
      state.score = 1150;
      renderMarkers(); renderHud();
      endLevel(true);
      return;
    }
    if (shot === 'title') {
      state.playing = false;
      clearInterval(timerId);
      renderMarkers(); renderHud();
      showTitle();
      return;
    }
    renderMarkers(); renderHud();
    const left = level().diffs.length - state.found.size;
    toast(`${left} differences still hiding…`);
    return;
  }
  state.playing = false;
  clearInterval(timerId);
  renderHud();
  showTitle();
}

function showTitle() {
  showOverlay({
    kicker: 'Twinlight Atelier',
    title: 'Two pictures. One is lying.',
    body: 'Each scene was painted twice — but the twin quietly changed a few things. ' +
      'Click either picture to ring a change. Find them all before the timer fades; ' +
      'wrong guesses cost 5 seconds, hints cost 50 points.',
    actions: LEVELS.map((lv, i) => ({
      label: `${i + 1}. ${lv.name}`,
      primary: i === 0,
      onClick: () => startLevel(i),
    })),
  });
}

boot();
