// The Last Reel — pure game logic (no DOM), shared by the page and the tests.
// One room, three locks:
//   1. Desk drawer — a 3-wheel dial. The clue is in plain sight: the wall
//      clock stopped at 7:25, and the poster says "the show starts when
//      time stopped". Code: 725. Inside: a screwdriver.
//   2. Wall vent — four screws. Needs the screwdriver. Inside: a fuse.
//   3. Exit door — a 4-digit keypad plus a brass key (hidden in the plant
//      pot). The code appears only when the fuse powers the projector and
//      its last reel throws "8146" onto the screen.

export const DRAWER_CODE = '725';
export const DOOR_CODE = '8146';

export function createState() {
  return {
    inventory: [],            // 'brass-key' | 'screwdriver' | 'fuse'
    drawerOpen: false,
    ventOpen: false,
    fuseInstalled: false,
    projectorOn: false,
    doorOpen: false,
    escaped: false,
    moves: 0,
    message: 'The projection room door clicked shut behind you. The last reel is still threaded. Find a way out.',
  };
}

const has = (s, item) => s.inventory.includes(item);

function say(s, message) { s.message = message; return s; }

/** Every player action goes through here. Returns the (mutated) state. */
export function act(s, action, arg) {
  if (s.escaped && action !== 'reset') return say(s, 'You are already out, breathing the rainy night air.');
  s.moves += 1;
  switch (action) {
    case 'reset': return Object.assign(s, createState());

    case 'examine-clock':
      return say(s, 'The wall clock stopped at 7:25. Its second hand trembles, but never moves on.');
    case 'examine-poster':
      return say(s, 'A hand-painted poster: “THE LAST REEL — the show starts when time stopped.” Someone underlined “when time stopped” twice.');
    case 'examine-window':
      return say(s, 'Rain slides down the glass. Three floors up, no fire escape. The window is painted shut.');
    case 'examine-shelf':
      return say(s, 'Film cans labelled by year. Every one is empty except the reel already threaded in the projector.');
    case 'examine-rug':
      return say(s, 'A worn rug, patterned with little stars. Nothing underneath but dust and a ticket stub from 1962.');

    case 'search-plant':
      if (has(s, 'brass-key')) return say(s, 'Only soil and one very patient fern now.');
      s.inventory.push('brass-key');
      return say(s, 'Buried in the fern’s soil: a small brass key, still warm from the lamp. Taken.');

    case 'try-drawer':
      return say(s, s.drawerOpen
        ? 'The drawer hangs open, empty but for a strip of blank film.'
        : 'Locked. A three-wheel dial is set into the drawer front. The wheels turn with a soft, oily click.');

    case 'submit-dial': {
      if (s.drawerOpen) return say(s, 'The drawer is already open.');
      if (String(arg) !== DRAWER_CODE)
        return say(s, `The dial reads ${arg}. The drawer stays shut. Somewhere in this room, the right three numbers are staring at you.`);
      s.drawerOpen = true;
      if (!has(s, 'screwdriver')) s.inventory.push('screwdriver');
      return say(s, '7-2-5. The drawer springs open: a screwdriver and a note — “Vent. Then light. Then the door remembers.” Screwdriver taken.');
    }

    case 'try-vent': {
      if (s.ventOpen) return say(s, 'The vent gapes open, dark and empty now.');
      if (!has(s, 'screwdriver'))
        return say(s, 'A wall vent held by four screws. Your fingernails are not going to do it.');
      s.ventOpen = true;
      if (!has(s, 'fuse')) s.inventory.push('fuse');
      return say(s, 'Four screws out, one by one. Behind the grille, wrapped in a handkerchief: a glass fuse. Taken.');
    }

    case 'try-projector': {
      if (s.projectorOn)
        return say(s, 'The projector hums. On the screen, frozen mid-reel: a door, and four big numbers — 8 1 4 6.');
      if (!has(s, 'fuse') && !s.fuseInstalled)
        return say(s, 'The projector is threaded and ready, but its fuse socket is empty. No fuse, no light.');
      s.fuseInstalled = true;
      s.inventory = s.inventory.filter(i => i !== 'fuse');
      s.projectorOn = true;
      return say(s, 'The fuse seats with a click. The lamp flares, dust dances in the beam, and the last reel throws a single frame onto the screen: a door, and four big numbers — 8 1 4 6.');
    }

    case 'try-door':
      return say(s, 'A heavy door with a keypad and a brass keyhole. It wants both: the right four numbers, and a key turned at the same moment.');

    case 'submit-keypad': {
      if (String(arg) !== DOOR_CODE)
        return say(s, `The keypad blinks red at ${arg}. Wrong numbers. The room keeps its secret a little longer.`);
      if (!has(s, 'brass-key'))
        return say(s, 'The keypad glows green — 8146 is right — but the brass keyhole still holds the bolt. You need a key as well.');
      s.doorOpen = true;
      s.escaped = true;
      return say(s, 'Green light. The brass key turns, the bolt sighs back, and cool rainy air rushes in. You step out as the projector, behind you, runs out of film. YOU ESCAPED.');
    }

    default:
      return say(s, 'Nothing happens.');
  }
}

export function locksStatus(s) {
  return [
    { id: 'drawer', label: 'Drawer dial', open: s.drawerOpen },
    { id: 'vent', label: 'Vent screws', open: s.ventOpen },
    { id: 'door', label: 'Door keypad + key', open: s.doorOpen },
  ];
}
