import { createState, act, locksStatus } from './logic.js';

const $ = sel => document.querySelector(sel);
const state = createState();
let openPanel = null;              // 'dial' | 'keypad' | null
let dial = [0, 0, 0], dialSel = 0;
let keypad = '';

const ITEM_LABEL = { 'brass-key': '🗝️ Brass key', 'screwdriver': '🪛 Screwdriver', 'fuse': '🔌 Glass fuse' };

function render() {
  $('#message').textContent = state.message;
  $('#moves').textContent = `moves: ${state.moves}`;
  $('#locks').innerHTML = locksStatus(state)
    .map(l => `<span class="lock${l.open ? ' open' : ''}">${l.open ? '🔓' : '🔒'} ${l.label}</span>`).join('');
  $('#inv-items').innerHTML = state.inventory.length
    ? state.inventory.map(i => `<span class="inv-item">${ITEM_LABEL[i]}</span>`).join('')
    : '<em>nothing yet — click around the room</em>';

  // room state
  document.querySelectorAll('#drawer-dial .wheel').forEach((el, i) => el.textContent = dial[i]);
  $('#drawer-front').setAttribute('fill', state.drawerOpen ? '#8a6a48' : '#6b4e35');
  $('#vent-grille').setAttribute('opacity', state.ventOpen ? '0' : '1');
  $('#vent-screws').setAttribute('opacity', state.ventOpen ? '0' : '1');
  $('#vent-hole').setAttribute('opacity', state.ventOpen ? '1' : '0');
  $('#plant-key').setAttribute('opacity', state.inventory.includes('brass-key') ? '0' : '1');
  $('#beam-poly').setAttribute('opacity', state.projectorOn ? '1' : '0');
  $('#screen-code').setAttribute('opacity', state.projectorOn ? '1' : '0');
  $('#projector-lamp').setAttribute('fill', state.projectorOn ? '#ffe9b0' : '#5c6875');
  $('#fuse-slot').textContent = state.fuseInstalled ? 'FUSE ✓' : 'FUSE ?';
  $('#fuse-slot').setAttribute('fill', state.fuseInstalled ? '#7fe8a8' : '#8fa3b8');
  $('#keypad-display').textContent = keypad.padEnd(4, '·');
  $('#door-light').setAttribute('opacity', state.doorOpen ? '.45' : '0');
  $('#door-leaf').setAttribute('transform', state.doorOpen ? 'translate(-118 0) skewY(4)' : '');
  $('#exit-sign').setAttribute('fill', state.doorOpen ? '#7fe8a8' : '#ff7a5c');

  $('#panel-dial').hidden = openPanel !== 'dial';
  $('#panel-keypad').hidden = openPanel !== 'keypad';
  $('#escaped-banner').hidden = !state.escaped;
  if (state.escaped)
    $('#escaped-stats').textContent = `Out in ${state.moves} moves. The last reel is over — but you are not in it anymore.`;

  // panels
  $('#dial-wheels').innerHTML = dial.map((d, i) => `
    <div class="wheel-col${i === dialSel ? ' sel' : ''}">
      <button data-wheel="${i}" data-dir="1" aria-label="wheel ${i + 1} up">▲</button>
      <div class="wheel-digit">${d}</div>
      <button data-wheel="${i}" data-dir="-1" aria-label="wheel ${i + 1} down">▼</button>
    </div>`).join('');
  $('#keypad-entry').textContent = keypad.padEnd(4, '·');
}

function doAct(action, arg) { act(state, action, arg); render(); }

function showPanel(name) {
  openPanel = openPanel === name ? null : name;
  render();
}

// mouse: room hotspots + tooltip
const tooltip = $('#tooltip'), stage = $('#stage');
document.querySelectorAll('.hot').forEach(el => {
  el.addEventListener('click', () => {
    doAct(el.dataset.act);
    if (el.dataset.open && !state.escaped) showPanel(el.dataset.open);
  });
  el.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    tooltip.hidden = false;
    tooltip.textContent = el.dataset.label;
    tooltip.style.left = `${e.clientX - r.left}px`;
    tooltip.style.top = `${e.clientY - r.top}px`;
  });
  el.addEventListener('mouseleave', () => tooltip.hidden = true);
});

// dial panel
$('#dial-wheels').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  dialSel = +b.dataset.wheel;
  dial[dialSel] = (dial[dialSel] + +b.dataset.dir + 10) % 10;
  render();
});
$('#dial-try').addEventListener('click', () => {
  doAct('submit-dial', dial.join(''));
  if (state.drawerOpen) openPanel = null, render();
});

// keypad panel
$('#keypad-grid').innerHTML = [1,2,3,4,5,6,7,8,9,'⌫',0,'C']
  .map(k => `<button data-key="${k}">${k}</button>`).join('');
$('#keypad-grid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  pressKey(b.dataset.key);
});
function pressKey(k) {
  if (k === '⌫') keypad = keypad.slice(0, -1);
  else if (k === 'C') keypad = '';
  else if (keypad.length < 4) keypad += k;
  render();
}
$('#keypad-try').addEventListener('click', () => {
  doAct('submit-keypad', keypad.padStart(4, '0'));
  if (state.escaped) openPanel = null, render();
});

document.querySelectorAll('[data-close]').forEach(b =>
  b.addEventListener('click', () => { openPanel = null; render(); }));
$('#again').addEventListener('click', reset);
function reset() { doAct('reset'); dial = [0,0,0]; keypad = ''; openPanel = null; render(); }

// keyboard play
const INSPECT = ['examine-window','examine-poster','examine-clock','examine-shelf',
  'search-plant','try-drawer','try-vent','try-projector','try-door'];
document.addEventListener('keydown', e => {
  const k = e.key;
  if (k === 'Escape') { openPanel = null; render(); return; }
  if (k.toLowerCase() === 'r' && !openPanel) { reset(); return; }
  if (openPanel === 'dial') {
    if (k === 'ArrowLeft') dialSel = (dialSel + 2) % 3;
    else if (k === 'ArrowRight') dialSel = (dialSel + 1) % 3;
    else if (k === 'ArrowUp') dial[dialSel] = (dial[dialSel] + 1) % 10;
    else if (k === 'ArrowDown') dial[dialSel] = (dial[dialSel] + 9) % 10;
    else if (/^[0-9]$/.test(k)) { dial[dialSel] = +k; dialSel = Math.min(2, dialSel + 1); }
    else if (k === 'Enter') { $('#dial-try').click(); return; }
    else return;
    e.preventDefault(); render(); return;
  }
  if (openPanel === 'keypad') {
    if (/^[0-9]$/.test(k)) pressKey(k);
    else if (k === 'Backspace') pressKey('⌫');
    else if (k === 'Enter') $('#keypad-try').click();
    return;
  }
  if (/^[1-9]$/.test(k)) doAct(INSPECT[+k - 1]);
  else if (k.toLowerCase() === 'd') showPanel('dial');
  else if (k.toLowerCase() === 'k') showPanel('keypad');
});

// screenshot presets (?shot=...), real states reached through the same logic
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'dial') { act(state, 'examine-clock'); dial = [7, 2, 0]; dialSel = 2; openPanel = 'dial'; }
if (shot === 'projector') {
  act(state, 'search-plant'); act(state, 'submit-dial', '725');
  act(state, 'try-vent'); act(state, 'try-projector'); dial = [7, 2, 5];
}
if (shot === 'escaped') {
  act(state, 'search-plant'); act(state, 'submit-dial', '725');
  act(state, 'try-vent'); act(state, 'try-projector');
  act(state, 'submit-keypad', '8146'); dial = [7, 2, 5]; keypad = '8146';
}
render();
window.__game = { state, act: doAct };
