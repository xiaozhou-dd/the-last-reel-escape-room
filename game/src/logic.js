// The Last Reel — puzzle logic, pure and testable without a browser.
//
// One projection room, three locks, each feeding the next:
//   LOCK I   drawer dial, code from the stopped clock in plain sight -> screwdriver
//   LOCK II  screwed vent, opened with that screwdriver              -> fuse
//   LOCK III door keypad, code projected by the repaired projector,
//            turned with the brass key from the fern pot             -> out

export const DRAWER_CODE = '725';
export const DOOR_CODE = '8146';

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Buried in the fern pot, still warm from the soil.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat-head, smelling of machine oil and dust.' },
  fuse: { name: 'Fuse', blurb: 'A glass fuse, filament intact. Something here is dead without it.' },
};

export function createState() {
  return {
    elapsed: 0,
    idle: 0,
    clicks: 0,
    hintsUsed: 0,
    hintStage: -1,
    hintLevel: 0,
    modal: null, // 'dial' | 'keypad' | 'poster' | 'help'
    dialEntry: '',
    keypadEntry: '',
    shake: 0,
    inventory: [],
    flags: {
      fernSearched: false,
      drawerOpen: false,
      ventOpen: false,
      projectorOn: false,
      codeSeen: false,
      escaped: false,
    },
    message: 'The last reel ended an hour ago. The door is locked. Search the projection room.',
    messageKind: 'info',
    lastPickup: null,
    pickupAt: -10,
    unlockFlash: { lock: 0, at: -10 },
    escapedAt: null,
  };
}

export const has = (state, item) => state.inventory.includes(item);

function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
  state.lastPickup = item;
  state.pickupAt = state.elapsed;
}

function say(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

function opened(state, lock, text) {
  state.unlockFlash = { lock, at: state.elapsed };
  say(state, text, 'good');
  return ['unlock'];
}

export function stage(state) {
  const f = state.flags;
  if (f.escaped) return 4;
  if (!f.drawerOpen) return 1;
  if (!f.ventOpen) return 2;
  return 3;
}

export function objective(state) {
  const f = state.flags;
  if (f.escaped) return 'Out into the rain, before the next showing.';
  if (!f.drawerOpen) return 'LOCK I — the drawer dial wants three digits. The room remembers them.';
  if (!f.ventOpen) return 'LOCK II — the vent is screwed shut. Your new tool fits it.';
  if (!f.projectorOn) return 'LOCK III — the projector is dead. Something small and glass would revive it.';
  if (!f.codeSeen) return 'LOCK III — the projector is throwing numbers on the screen. Read them.';
  return 'LOCK III — code seen, brass key in hand. Open the door.';
}

const HINTS = {
  1: [
    'Something in this room stopped at a particular time, in plain sight.',
    'The poster says “when time stopped”. Look at the wall clock beside it.',
    'The clock stopped at 7:25. Turn the drawer dial to 7, 2, 5.',
  ],
  2: [
    'The drawer gave you exactly the tool the next lock wants.',
    'Four screws hold the vent cover. You are carrying their undoing.',
    'Click the vent with the screwdriver in your inventory.',
  ],
  3: [
    'The projector died for want of one small glass part.',
    'Fit the fuse, switch the projector on, and read what it throws on the screen.',
    'The screen shows 8146. Type it on the door keypad, with the brass key from the fern.',
  ],
  4: ['You are already out. Mind the puddles.'],
};

export function askHint(state) {
  const now = stage(state);
  if (state.hintStage !== now) {
    state.hintStage = now;
    state.hintLevel = 0;
  }
  const list = HINTS[now];
  say(state, `Hint: ${list[Math.min(state.hintLevel, list.length - 1)]}`, 'hint');
  state.hintLevel += 1;
  state.hintsUsed += 1;
  return ['hint'];
}

export function tick(state, dt) {
  if (!state.flags.escaped) {
    state.elapsed += dt;
    state.idle += dt;
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  return [];
}

/** Clicking a thing in the room. Returns sound events. */
export function act(state, id) {
  const f = state.flags;
  state.clicks += 1;
  state.idle = 0;
  if (f.escaped) return [];

  switch (id) {
    case 'fern': {
      if (!f.fernSearched) {
        f.fernSearched = true;
        give(state, 'brassKey');
        say(state, 'Fingers in the fern’s soil find cold metal: a brass key, buried on purpose.', 'good');
        return ['pickup'];
      }
      say(state, 'Just soil and one very patient fern now.');
      return ['click'];
    }
    case 'poster': {
      state.modal = 'poster';
      say(state, 'The poster for tonight’s lost film: “When time stopped, the reel kept turning.”');
      return ['click'];
    }
    case 'clock': {
      say(state, 'The wall clock stopped at 7:25, hands frozen mid-tick. Someone circled it in pencil.');
      return ['click'];
    }
    case 'drawer': {
      if (f.drawerOpen) {
        say(state, 'The drawer stands open. Screwdriver taken; only ticket stubs remain.');
        return ['click'];
      }
      state.modal = 'dial';
      state.dialEntry = '';
      say(state, 'LOCK I. A three-digit dial guards the projectionist’s drawer.');
      return ['click'];
    }
    case 'vent': {
      if (f.ventOpen) {
        say(state, 'The vent gapes open. The fuse is yours; the dust is everyone’s.');
        return ['click'];
      }
      if (has(state, 'screwdriver')) {
        f.ventOpen = true;
        give(state, 'fuse');
        return opened(state, 2, 'Four screws, one sigh of dust — LOCK II opens on a glass fuse, filament intact.');
      }
      say(state, 'LOCK II. The vent cover is screwed shut, and your fingernails are not a tool.', 'warn');
      return ['deny'];
    }
    case 'projector': {
      if (f.projectorOn) {
        f.codeSeen = true;
        say(state, 'The projector throws four numbers on the screen, huge and unmissable: 8 1 4 6.', 'good');
        return ['click'];
      }
      if (has(state, 'fuse')) {
        f.projectorOn = true;
        f.codeSeen = true;
        say(state, 'Fuse seated, switch thrown — the projector roars awake and burns 8 1 4 6 onto the screen.', 'good');
        return ['unlock'];
      }
      say(state, 'The projector is dead. Its fuse holder is empty, and it will not run without one.', 'warn');
      return ['deny'];
    }
    case 'screen': {
      if (f.projectorOn) {
        f.codeSeen = true;
        say(state, 'Four numbers burn on the screen: 8 1 4 6. The last reel was hiding a key.', 'good');
        return ['click'];
      }
      say(state, 'A blank screen, grey as unexposed film. The projector behind you is silent.');
      return ['click'];
    }
    case 'door': {
      state.modal = 'keypad';
      state.keypadEntry = '';
      say(state, has(state, 'brassKey')
        ? 'LOCK III. Keypad first, then the brass key turns.'
        : 'LOCK III. A keypad and a keyhole. You are missing at least one of those answers.');
      return ['click'];
    }
    case 'reels': {
      say(state, 'Film cans labelled in pencil: RAIN, HARBOUR, THE LAST REEL — DO NOT THREAD.');
      return ['click'];
    }
    case 'window': {
      say(state, 'Rain needling the glass, marquee bulbs buzzing below. Freedom is one lock away, give or take.');
      return ['click'];
    }
    default:
      return [];
  }
}

export function actInventory(state, item) {
  state.idle = 0;
  if (ITEMS[item]) say(state, `${ITEMS[item].name} — ${ITEMS[item].blurb}`);
  return ['click'];
}

/** One dial digit for LOCK I. The third digit submits by itself. */
export function enterDialDigit(state, digit) {
  if (state.modal !== 'dial' || state.flags.drawerOpen) return [];
  state.idle = 0;
  if (!/^[0-9]$/.test(digit) || state.dialEntry.length >= 3) return [];
  state.dialEntry += digit;
  if (state.dialEntry.length < 3) return ['ratchet'];
  if (state.dialEntry === DRAWER_CODE) {
    state.flags.drawerOpen = true;
    state.modal = null;
    state.dialEntry = '';
    give(state, 'screwdriver');
    return opened(state, 1, '7-2-5. LOCK I springs open on a screwdriver and a smell of machine oil.');
  }
  state.dialEntry = '';
  state.shake = 1;
  say(state, 'The dial clicks, considers, and refuses. The room knows the right three digits.', 'warn');
  return ['deny'];
}

/** One keypad digit for LOCK III. The fourth digit submits by itself. */
export function enterKeypadDigit(state, digit) {
  if (state.modal !== 'keypad' || state.flags.escaped) return [];
  state.idle = 0;
  if (!/^[0-9]$/.test(digit) || state.keypadEntry.length >= 4) return [];
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return ['beep'];
  if (state.keypadEntry !== DOOR_CODE) {
    state.keypadEntry = '';
    state.shake = 1;
    say(state, 'The keypad buzzes red. Four numbers, thrown huge on a screen somewhere…', 'warn');
    return ['deny'];
  }
  if (!has(state, 'brassKey')) {
    state.keypadEntry = '';
    say(state, 'The keypad glows green — but the keyhole beside it still wants its brass key.', 'warn');
    return ['deny'];
  }
  state.flags.escaped = true;
  state.escapedAt = state.elapsed;
  state.modal = null;
  state.keypadEntry = '';
  say(state, 'Code accepted, brass key turned, and the door opens on rain and marquee light. Out.', 'good');
  return ['escape'];
}

export function backspace(state) {
  if (state.modal === 'dial') state.dialEntry = state.dialEntry.slice(0, -1);
  if (state.modal === 'keypad') state.keypadEntry = state.keypadEntry.slice(0, -1);
  return ['beep'];
}

export function closeModal(state) {
  state.modal = null;
  state.dialEntry = '';
  state.keypadEntry = '';
  return ['click'];
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function escapeGrade(state) {
  if (!state.flags.escaped) return '';
  const score = state.elapsed + state.hintsUsed * 45 + Math.max(0, state.clicks - 36) * 2;
  if (score < 210) return 'Projectionist — out before the credits.';
  if (score < 390) return 'Usher — a clean escape, torch and all.';
  if (score < 660) return 'Latecomer — out, if a little damp.';
  return 'Straggler — out at last, and that is what counts.';
}
