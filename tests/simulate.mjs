// Headless checks for The Last Reel logic: full escape, wrong codes refused,
// locks refusing out of order, hints escalating, screenshot staging states.
import assert from 'node:assert/strict';
import {
  act, askHint, closeModal, createState, enterDialDigit, enterKeypadDigit, has, stage,
} from '../game/src/logic.js';

const dial = (s, code) => { for (const d of code) enterDialDigit(s, d); };
const keys = (s, code) => { for (const d of code) enterKeypadDigit(s, d); };

// Wrong dial code is refused and the drawer stays shut.
{
  const s = createState();
  act(s, 'drawer');
  dial(s, '123');
  assert.equal(s.flags.drawerOpen, false);
  assert.equal(s.dialEntry, '');
  assert.ok(s.shake > 0);
}

// Vent and projector refuse before their tools exist.
{
  const s = createState();
  act(s, 'vent');
  assert.equal(s.flags.ventOpen, false);
  act(s, 'projector');
  assert.equal(s.flags.projectorOn, false);
}

// Correct door code without the brass key does not escape.
{
  const s = createState();
  act(s, 'door');
  keys(s, '8146');
  assert.equal(s.flags.escaped, false);
  closeModal(s);
}

// Hints escalate within a stage and name the plain-sight clue.
{
  const s = createState();
  askHint(s);
  const first = s.message;
  askHint(s);
  askHint(s);
  assert.notEqual(s.message, first);
  assert.match(s.message, /7, 2, 5/);
  assert.equal(s.hintsUsed, 3);
}

// The full chain: fern key, stopped-clock dial, vent fuse, projector code, door.
{
  const s = createState();
  act(s, 'fern');
  assert.ok(has(s, 'brassKey'));
  act(s, 'poster');
  assert.equal(s.modal, 'poster');
  closeModal(s);
  act(s, 'clock');
  act(s, 'drawer');
  assert.equal(stage(s), 1);
  dial(s, '725');
  assert.ok(s.flags.drawerOpen && has(s, 'screwdriver'));
  assert.equal(stage(s), 2);
  act(s, 'vent');
  assert.ok(s.flags.ventOpen && has(s, 'fuse'));
  assert.equal(stage(s), 3);
  act(s, 'projector');
  assert.ok(s.flags.projectorOn && s.flags.codeSeen);
  act(s, 'door');
  keys(s, '0000');
  assert.equal(s.flags.escaped, false);
  keys(s, '8146');
  assert.equal(s.flags.escaped, true);
  assert.equal(stage(s), 4);
}

console.log('simulate: all playthrough and refusal checks passed');
