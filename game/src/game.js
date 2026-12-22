// The Last Reel — one projection room, drawn as SVG, played with mouse and keys.
import {
  ITEMS, act, actInventory, askHint, backspace, closeModal, createState,
  enterDialDigit, enterKeypadDigit, escapeGrade, formatTime, has, objective, tick,
} from './logic.js';

const state = createState();
const $ = (id) => document.getElementById(id);
const roomEl = $('room');
const modalEl = $('modal');
const flashEl = $('flash');

let soundOn = true;
let audio = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.05, when = 0) {
  if (!soundOn) return;
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  const t = audio.currentTime + when;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
function play(events) {
  for (const e of events || []) {
    if (e === 'click') tone(660, 0.07, 'triangle', 0.035);
    if (e === 'beep') tone(880, 0.08, 'square', 0.025);
    if (e === 'ratchet') tone(220, 0.05, 'square', 0.04);
    if (e === 'deny') { tone(160, 0.22, 'sawtooth', 0.045); tone(120, 0.26, 'sawtooth', 0.04, 0.09); }
    if (e === 'pickup') { tone(740, 0.1, 'triangle', 0.05); tone(1108, 0.14, 'triangle', 0.05, 0.09); }
    if (e === 'unlock') [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.055, i * 0.1));
    if (e === 'hint') tone(990, 0.12, 'sine', 0.04);
    if (e === 'escape') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, i * 0.14));
  }
}

const ICONS = { brassKey: '🗝️', screwdriver: '🪛', fuse: '🔌' };

function lockPills() {
  const f = state.flags;
  const rows = [
    [1, f.drawerOpen, 'Drawer dial'],
    [2, f.ventOpen, 'Vent'],
    [3, f.escaped, 'Door'],
  ];
  return rows.map(([n, open, name]) =>
    `<div class="lock-pill${open ? ' open' : ''}">${open ? '🔓' : '🔒'} LOCK ${['I', 'II', 'III'][n - 1]}<span>${name}</span></div>`).join('');
}

function hotspot(id, label, x, y, w, h, inner, pulse) {
  return `<g class="hotspot${pulse ? ' pulse' : ''}" data-act="${id}" tabindex="0" role="button" aria-label="${label}">
    <rect class="halo" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="14" fill="none" stroke="#f4e7c8" stroke-width="2.4" stroke-dasharray="8 6" opacity="0"/>
    ${inner}</g>`;
}

function rainLines() {
  let out = '';
  for (let i = 0; i < 26; i += 1) {
    const x = 70 + ((i * 37) % 210);
    const y = 84 + ((i * 53) % 250);
    out += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 26}" stroke="#9fc4e8" stroke-width="2.4" opacity="0.55"/>`;
  }
  return out;
}

function fernLeaves(cx, cy) {
  let out = '';
  for (let i = 0; i < 9; i += 1) {
    const a = (-150 + i * 19) * Math.PI / 180;
    const x2 = cx + Math.cos(a) * 74;
    const y2 = cy + Math.sin(a) * 74 - 14;
    out += `<path d="M ${cx} ${cy} Q ${cx + Math.cos(a) * 42} ${cy + Math.sin(a) * 58 - 26} ${x2} ${y2}" fill="none" stroke="#3f9e63" stroke-width="5" stroke-linecap="round"/>`;
  }
  return out;
}

function scene() {
  const f = state.flags;
  const idle = state.idle > 16 && !f.escaped && !state.modal;
  const beam = f.projectorOn
    ? `<polygon points="858,318 1128,150 1128,470 858,352" fill="#ffe9a8" opacity="0.28"/>
       <circle cx="856" cy="335" r="17" fill="#fff3c4"/>`
    : '';
  const screen = f.projectorOn
    ? `<rect x="1136" y="128" width="118" height="364" rx="8" fill="#fdf6d8"/>
       <text x="1195" y="286" text-anchor="middle" font-family="Verdana" font-size="52" font-weight="800" fill="#402a12">8 1</text>
       <text x="1195" y="356" text-anchor="middle" font-family="Verdana" font-size="52" font-weight="800" fill="#402a12">4 6</text>
       <text x="1195" y="424" text-anchor="middle" font-size="17" fill="#7a5a28">the last reel</text>`
    : `<rect x="1136" y="128" width="118" height="364" rx="8" fill="#cfc8b4"/>
       <text x="1195" y="318" text-anchor="middle" font-size="18" fill="#6d6350">blank</text>`;

  return `<svg viewBox="0 0 1280 648" role="img" aria-label="A cinema projection room at night">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3049"/><stop offset="1" stop-color="#2b1d33"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3d28"/><stop offset="1" stop-color="#38241a"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="648" fill="url(#wall)"/>
  <rect y="520" width="1280" height="128" fill="url(#floor)"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 256}" y1="520" x2="${i * 256 - 90}" y2="648" stroke="#2c1b12" stroke-width="4"/>`).join('')}

  ${hotspot('window', 'Rainy window', 56, 66, 244, 300, `
    <rect x="56" y="66" width="244" height="300" rx="10" fill="#16263f"/>
    ${rainLines()}
    <rect x="56" y="66" width="244" height="300" rx="10" fill="none" stroke="#8a6a3c" stroke-width="9"/>
    <line x1="178" y1="66" x2="178" y2="366" stroke="#8a6a3c" stroke-width="7"/>
    <circle cx="112" cy="322" r="15" fill="#ffca7a"/><circle cx="160" cy="338" r="12" fill="#ff9d7a"/>
    <circle cx="232" cy="326" r="14" fill="#ffca7a"/>
    <text x="178" y="398" text-anchor="middle" font-size="19" fill="#e8d5a8">rain on the marquee</text>`, false)}

  ${hotspot('poster', 'Film poster', 336, 76, 168, 252, `
    <rect x="336" y="76" width="168" height="252" rx="8" fill="#f0dfb2" stroke="#9a742f" stroke-width="5"/>
    <circle cx="420" cy="146" r="38" fill="#31456e"/>
    <circle cx="420" cy="146" r="15" fill="#f0dfb2"/>
    <text x="420" y="222" text-anchor="middle" font-size="23" font-weight="800" fill="#402a12">THE LAST</text>
    <text x="420" y="250" text-anchor="middle" font-size="23" font-weight="800" fill="#402a12">REEL</text>
    <text x="420" y="290" text-anchor="middle" font-size="16.5" font-style="italic" fill="#6d4a1e">when time stopped,</text>
    <text x="420" y="312" text-anchor="middle" font-size="16.5" font-style="italic" fill="#6d4a1e">the reel kept turning</text>`, idle && !f.drawerOpen)}

  ${hotspot('clock', 'Stopped wall clock', 540, 86, 128, 128, `
    <circle cx="604" cy="150" r="62" fill="#f6ecd2" stroke="#8a6a3c" stroke-width="8"/>
    <circle cx="604" cy="150" r="70" fill="none" stroke="#e2574c" stroke-width="3.4" stroke-dasharray="7 6"/>
    <line x1="604" y1="150" x2="576" y2="118" stroke="#2b1d33" stroke-width="7" stroke-linecap="round"/>
    <line x1="604" y1="150" x2="634" y2="168" stroke="#2b1d33" stroke-width="5" stroke-linecap="round"/>
    <circle cx="604" cy="150" r="7" fill="#2b1d33"/>
    <text x="604" y="246" text-anchor="middle" font-size="19" fill="#e8d5a8">stopped at 7:25</text>`, idle && !f.drawerOpen)}

  ${hotspot('vent', 'Screwed vent', 706, 92, 150, 108, `
    <rect x="706" y="92" width="150" height="108" rx="10" fill="${f.ventOpen ? '#191021' : '#6d7280'}" stroke="#3c4048" stroke-width="5"/>
    ${f.ventOpen
      ? '<text x="781" y="154" text-anchor="middle" font-size="20" fill="#a9e8c2">open</text>'
      : [0, 1, 2, 3].map((i) => `<line x1="722" y1="${116 + i * 22}" x2="840" y2="${116 + i * 22}" stroke="#3c4048" stroke-width="7"/>`).join('')
        + [[720, 106], [842, 106], [720, 186], [842, 186]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#c8ccd4"/><line x1="${x - 5}" y1="${y}" x2="${x + 5}" y2="${y}" stroke="#3c4048" stroke-width="3"/>`).join('')}
    <text x="781" y="232" text-anchor="middle" font-size="19" fill="#e8d5a8">LOCK II · vent</text>`, idle && f.drawerOpen && !f.ventOpen)}

  ${hotspot('reels', 'Film cans', 330, 400, 210, 120, `
    ${[0, 1, 2].map((i) => `<circle cx="${372 + i * 62}" cy="452" r="40" fill="#565d6b" stroke="#2e333d" stroke-width="5"/><circle cx="${372 + i * 62}" cy="452" r="12" fill="#2e333d"/>`).join('')}
    <text x="434" y="396" text-anchor="middle" font-size="18" fill="#e8d5a8">film cans</text>`, false)}

  ${hotspot('drawer', 'Projectionist drawer with dial', 566, 372, 196, 148, `
    <rect x="566" y="372" width="196" height="148" rx="12" fill="#6d4525" stroke="#402a12" stroke-width="6"/>
    <rect x="586" y="392" width="156" height="70" rx="9" fill="${f.drawerOpen ? '#2b1a0e' : '#7d5430'}" stroke="#402a12" stroke-width="4"/>
    ${f.drawerOpen
      ? '<text x="664" y="436" text-anchor="middle" font-size="20" fill="#a9e8c2">open</text>'
      : `<circle cx="664" cy="427" r="26" fill="#c8a24e" stroke="#402a12" stroke-width="4"/>
         <circle cx="664" cy="427" r="7" fill="#402a12"/>
         ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
           const a = n * Math.PI / 5 - Math.PI / 2;
           return `<text x="${664 + Math.cos(a) * 18}" y="${431 + Math.sin(a) * 18}" text-anchor="middle" font-size="12" font-weight="800" fill="#402a12">${n}</text>`;
         }).join('')}`}
    <text x="664" y="496" text-anchor="middle" font-size="19" fill="#f4e7c8">LOCK I · drawer dial</text>`, idle && !f.drawerOpen)}

  ${beam}
  ${hotspot('projector', 'Film projector', 792, 262, 220, 258, `
    <circle cx="850" cy="306" r="46" fill="#3c4048" stroke="#191d24" stroke-width="6"/>
    <circle cx="850" cy="306" r="13" fill="#191d24"/>
    <circle cx="962" cy="306" r="46" fill="#3c4048" stroke="#191d24" stroke-width="6"/>
    <circle cx="962" cy="306" r="13" fill="#191d24"/>
    <rect x="806" y="356" width="200" height="104" rx="14" fill="#565d6b" stroke="#2e333d" stroke-width="6"/>
    <circle cx="1006" cy="408" r="17" fill="${f.projectorOn ? '#fff3c4' : '#22262e'}" stroke="#2e333d" stroke-width="4"/>
    <rect x="832" y="460" width="16" height="60" fill="#2e333d"/><rect x="964" y="460" width="16" height="60" fill="#2e333d"/>
    <text x="906" y="248" text-anchor="middle" font-size="19" fill="#e8d5a8">${f.projectorOn ? 'projector · running' : 'projector · dead'}</text>`, idle && f.ventOpen && !f.projectorOn)}

  ${hotspot('screen', 'Projection screen', 1136, 128, 118, 364, screen, idle && f.projectorOn && !f.codeSeen)}

  ${hotspot('fern', 'Fern in a pot', 96, 430, 150, 130, `
    ${fernLeaves(171, 478)}
    <path d="M 122 478 L 220 478 L 206 556 L 136 556 Z" fill="#a0522d" stroke="#6d3319" stroke-width="5"/>
    <rect x="114" y="462" width="114" height="22" rx="7" fill="#b85c33" stroke="#6d3319" stroke-width="4"/>
    <text x="171" y="592" text-anchor="middle" font-size="19" fill="#e8d5a8">fern</text>`, idle && !has(state, 'brassKey'))}

  <g class="hotspot${idle && f.codeSeen ? ' pulse' : ''}" data-act="door" tabindex="0" role="button" aria-label="Locked door with keypad">
    <rect class="halo" x="1012" y="350" width="112" height="214" rx="14" fill="none" stroke="#f4e7c8" stroke-width="2.4" stroke-dasharray="8 6" opacity="0"/>
    <rect x="1018" y="356" width="100" height="202" rx="10" fill="${f.escaped ? '#ffe9a8' : '#4a3049'}" stroke="#9a742f" stroke-width="6"/>
    <rect x="1034" y="376" width="68" height="92" rx="8" fill="#191021"/>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
      `<rect x="${1042 + c * 20}" y="${384 + r * 26}" width="14" height="18" rx="3" fill="${f.escaped ? '#57c98b' : '#c8a24e'}"/>`).join('')).join('')}
    <circle cx="1096" cy="492" r="10" fill="#c8a24e"/>
    <text x="1068" y="592" text-anchor="middle" font-size="19" fill="#e8d5a8">LOCK III · door</text>
  </g>
  </svg>`;
}

function inventory() {
  const slots = ['brassKey', 'screwdriver', 'fuse'].map((item) => {
    const held = has(state, item);
    const fresh = held && state.lastPickup === item && state.elapsed - state.pickupAt < 2.4;
    return `<div class="slot${held ? ' filled' : ''}${fresh ? ' fresh' : ''}" ${held ? `data-item="${item}" role="button" tabindex="0"` : ''}>
      <span class="icon">${held ? ICONS[item] : '·'}</span><span>${held ? ITEMS[item].name : 'empty'}</span></div>`;
  });
  return slots.join('');
}

function entryCells(entry, length) {
  return `<div class="entry-row${state.shake > 0.35 ? ' shaking' : ''}">${
    Array.from({ length }, (_, i) =>
      `<div class="entry-cell${entry[i] ? ' filled' : ''}">${entry[i] || '·'}</div>`).join('')}</div>`;
}

function pad(kind) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✕'];
  return `<div class="pad">${keys.map((k) =>
    `<button type="button" data-pad="${kind}" data-key="${k}">${k}</button>`).join('')}</div>`;
}

function modalHtml() {
  if (state.flags.escaped) {
    return `<div class="panel"><h2>🎞 Out into the rain</h2>
      <p class="sub">The marquee is still lit. Nobody will believe the film you just escaped.</p>
      <div class="stats">
        <div><span>Time</span><b>${formatTime(state.escapedAt ?? state.elapsed)}</b></div>
        <div><span>Hints used</span><b>${state.hintsUsed}</b></div>
        <div><span>Clicks</span><b>${state.clicks}</b></div>
      </div>
      <div class="grade">${escapeGrade(state)}</div>
      <button type="button" id="again-btn">Play again</button></div>`;
  }
  if (state.modal === 'dial') {
    return `<div class="panel"><button class="close" type="button" data-close aria-label="Close">✕</button>
      <h2>🔐 LOCK I — drawer dial</h2>
      <p class="sub">Three digits. The room stopped at exactly the right time, in plain sight.</p>
      ${entryCells(state.dialEntry, 3)}${pad('dial')}
      <p class="sub">Type 0–9, or click the dial. Backspace corrects, Esc closes.</p></div>`;
  }
  if (state.modal === 'keypad') {
    return `<div class="panel"><button class="close" type="button" data-close aria-label="Close">✕</button>
      <h2>🚪 LOCK III — door keypad</h2>
      <p class="sub">Four digits, thrown huge on a screen — then the brass key turns.</p>
      ${entryCells(state.keypadEntry, 4)}${pad('keypad')}
      <p class="sub">Type 0–9, or click the keys. Backspace corrects, Esc closes.</p></div>`;
  }
  if (state.modal === 'poster') {
    return `<div class="panel"><button class="close" type="button" data-close aria-label="Close">✕</button>
      <div class="poster-art"><div class="big">THE LAST REEL</div>
      <p>“When time stopped,<br>the reel kept turning.”</p>
      <p>One night only. No late admission.<br>Projectionist: mind the fern.</p></div></div>`;
  }
  if (state.modal === 'help') {
    return `<div class="panel"><button class="close" type="button" data-close aria-label="Close">✕</button>
      <h2>How to escape</h2><ul>
      <li>Click anything in the room to search it. Found items land in your inventory below.</li>
      <li>Three locks chain together: drawer dial, screwed vent, door keypad.</li>
      <li>The first clue hangs in plain sight. Read the poster, then look at the clock.</li>
      <li>Number keys type codes; Backspace corrects; Esc closes; H asks for a hint.</li>
      <li>Stuck for a while? The next thing to try starts to glow.</li></ul></div>`;
  }
  return '';
}

function render() {
  roomEl.innerHTML = scene();
  $('locks').innerHTML = lockPills();
  $('clock-readout').textContent = `⏱ ${formatTime(state.elapsed)}`;
  $('inventory').innerHTML = inventory();
  $('objective').textContent = objective(state);
  const msg = $('message');
  msg.textContent = state.message;
  msg.className = state.messageKind;
  const html = modalHtml();
  modalEl.hidden = !html;
  if (html) modalEl.innerHTML = html;
  const fresh = state.elapsed - state.unlockFlash.at < 1.8 && state.unlockFlash.lock > 0;
  flashEl.hidden = !fresh;
  if (fresh) flashEl.textContent = `🔓 LOCK ${['I', 'II', 'III'][state.unlockFlash.lock - 1]} OPEN`;
  $('sound-btn').textContent = soundOn ? 'Sound on' : 'Sound off';
}

function dispatch(events) {
  play(events);
  render();
}

document.addEventListener('click', (event) => {
  const padBtn = event.target.closest('[data-pad]');
  if (padBtn) {
    const key = padBtn.dataset.key;
    if (key === '✕') return dispatch(closeModal(state));
    if (key === '⌫') return dispatch(backspace(state));
    return dispatch(padBtn.dataset.pad === 'dial'
      ? enterDialDigit(state, key) : enterKeypadDigit(state, key));
  }
  if (event.target.closest('[data-close]')) return dispatch(closeModal(state));
  if (event.target.id === 'again-btn') { location.reload(); return undefined; }
  if (event.target.id === 'hint-btn') return dispatch(askHint(state));
  if (event.target.id === 'help-btn') { state.modal = 'help'; return dispatch(['click']); }
  if (event.target.id === 'sound-btn') { soundOn = !soundOn; return dispatch(['click']); }
  const slot = event.target.closest('[data-item]');
  if (slot) return dispatch(actInventory(state, slot.dataset.item));
  const spot = event.target.closest('[data-act]');
  if (spot && !state.modal && !state.flags.escaped) return dispatch(act(state, spot.dataset.act));
  return undefined;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modal) return dispatch(closeModal(state));
  if ((event.key === 'h' || event.key === 'H') && !state.modal) return dispatch(askHint(state));
  if (event.key === '?' && !state.modal) { state.modal = 'help'; return dispatch(['click']); }
  if (event.key === 'Backspace' && state.modal) { event.preventDefault(); return dispatch(backspace(state)); }
  if (/^[0-9]$/.test(event.key) && state.modal === 'dial') return dispatch(enterDialDigit(state, event.key));
  if (/^[0-9]$/.test(event.key) && state.modal === 'keypad') return dispatch(enterKeypadDigit(state, event.key));
  if (event.key === 'Enter') {
    const spot = document.activeElement?.closest?.('[data-act]');
    if (spot && !state.modal) return dispatch(act(state, spot.dataset.act));
  }
  return undefined;
});

// Screenshot staging: ?shot=room|dial|projector|end walks the real solution.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'dial' || shot === 'projector' || shot === 'end') {
  act(state, 'fern');
  act(state, 'poster');
  closeModal(state);
  act(state, 'drawer');
  if (shot === 'dial') {
    enterDialDigit(state, '7');
    enterDialDigit(state, '2');
  } else {
    for (const d of '725') enterDialDigit(state, d);
    act(state, 'vent');
    act(state, 'projector');
    if (shot === 'end') {
      act(state, 'door');
      for (const d of '8146') enterKeypadDigit(state, d);
    }
  }
  state.elapsed = 96;
  if (state.flags.escaped) state.escapedAt = 96;
  state.idle = 0;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(state, dt);
  render();
  requestAnimationFrame(frame);
}
render();
requestAnimationFrame(frame);
