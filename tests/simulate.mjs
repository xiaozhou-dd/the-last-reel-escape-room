// Headless playthrough test: drives the pure logic through the full
// solution and the important failure branches. Run: node tests/simulate.mjs
import assert from 'node:assert';
import { createState, act, locksStatus } from '../game/src/logic.js';

const s = createState();
assert.equal(locksStatus(s).filter(l => l.open).length, 0, 'starts with 3 closed locks');

// failure branches first
act(s, 'submit-dial', '000');
assert.equal(s.drawerOpen, false, 'wrong dial code keeps drawer shut');
act(s, 'try-vent');
assert.equal(s.ventOpen, false, 'vent needs the screwdriver');
act(s, 'try-projector');
assert.equal(s.projectorOn, false, 'projector needs the fuse');
act(s, 'submit-keypad', '8146');
assert.equal(s.escaped, false, 'door code alone is not enough without the key');
act(s, 'submit-keypad', '1234');
assert.equal(s.escaped, false, 'wrong door code rejected');

// the clue is in plain sight
act(s, 'examine-clock');  assert.match(s.message, /7:25/);
act(s, 'examine-poster'); assert.match(s.message, /when time stopped/);

// solution path
act(s, 'search-plant');
assert.ok(s.inventory.includes('brass-key'), 'brass key found in the fern');
act(s, 'submit-dial', '725');
assert.ok(s.drawerOpen && s.inventory.includes('screwdriver'), 'dial 725 opens drawer, screwdriver taken');
act(s, 'try-vent');
assert.ok(s.ventOpen && s.inventory.includes('fuse'), 'vent opens, fuse taken');
act(s, 'try-projector');
assert.ok(s.projectorOn && /8 1 4 6/.test(s.message), 'projector reveals 8146');
assert.ok(!s.inventory.includes('fuse'), 'fuse consumed by projector');
act(s, 'submit-keypad', '8146');
assert.ok(s.doorOpen && s.escaped, 'keypad + brass key escapes');
assert.equal(locksStatus(s).filter(l => l.open).length, 3, 'all 3 locks open at the end');

console.log(`PASS: full playthrough escapes in ${s.moves} moves; inventory at end: ${s.inventory.join(', ')}`);
