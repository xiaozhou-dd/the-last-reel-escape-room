# The Last Reel

A one-room escape game set in a rain-locked cinema projection room.
The last showing ended an hour ago, the door is locked, and the room
itself remembers every code you need.

## The three locks

1. **LOCK I — drawer dial.** The poster says *“when time stopped, the
   reel kept turning.”* The wall clock beside it stopped at **7:25**, in
   plain sight. Turn the dial to 725 and take the screwdriver.
2. **LOCK II — screwed vent.** Four screws, one screwdriver. Inside: a
   glass fuse, filament intact.
3. **LOCK III — door keypad.** Fit the fuse, wake the projector, and it
   throws **8146** huge on the screen. Type it on the keypad and turn
   the brass key buried in the fern pot. Out into the rain.

## Play

Static files, no build step, works offline. Open `game/index.html` in a
desktop browser, or serve it:

```sh
node serve.ts        # http://localhost:8077/
```

- **Mouse:** click objects to search them; click dial and keypad digits.
- **Keyboard:** number keys type codes, Backspace corrects, Esc closes,
  `H` asks for an escalating hint, `?` opens help, Enter activates a
  focused object.
- Found items collect in the inventory bar; lock badges track progress;
  idling too long makes the next thing to try glow.

## Layout

- `game/index.html` — page shell: HUD, room, inventory bar.
- `game/src/logic.js` — pure puzzle logic (state, locks, hints), no DOM.
- `game/src/game.js` — SVG room, input, synthesized sound, modals.
- `game/src/style.css` — letterboxed projection-room styling.
- `tests/simulate.mjs` — headless playthrough and refusal tests.
- `main.ts` — competition entrypoint: copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — competition kit library, unmodified.
- `screenshots/` — real renders of the game, cover first.
- `transcripts/` — how the AI session record is bundled at submission.

## Test

```sh
node tests/simulate.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22.18 or newer for the entrypoint and tests; the game
itself is plain HTML, CSS and JavaScript with zero network requests.

MIT licensed; see `LICENSE`.

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/xiaozhou-dd/the-last-reel-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/xiaozhou-dd/the-last-reel-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
