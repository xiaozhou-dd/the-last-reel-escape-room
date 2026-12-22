# The Last Reel 🎞️

An original one-room escape game for the make.fun "best escape room game" bounty
(https://make.fun/bounty/best-escape-room-game-20261221-1600).

You are locked in a film projection room at night. The whole room is one frame:
a rainy window, a hand-painted poster, a clock that stopped at 7:25, a desk
with a three-wheel dial drawer, a screwed-shut wall vent, a threaded projector
with an empty fuse socket, a fern, and a heavy exit door with a keypad and a
brass keyhole.

## The three locks

1. **Drawer dial** — three wheels. The clue is hidden in plain sight: the
   poster says "the show starts when time stopped", and the clock stopped at
   7:25. Inside: a screwdriver.
2. **Vent screws** — four screws, opened with the screwdriver. Inside: a fuse.
3. **Door keypad + brass key** — power the projector with the fuse and its
   last reel throws the four-digit code onto the screen; the brass key is
   buried in the fern's soil. Code and key together open the door.

An inventory bar at the bottom lists everything you have found; lock badges at
the top track the three locks.

## Play

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve it:

    node serve.ts        # http://localhost:8080

- Mouse: click objects in the room (hover shows a label).
- Keyboard: `1`–`9` inspect objects, `D` drawer dial, `K` door keypad,
  arrows/digits/`Enter` inside panels, `Esc` step back, `R` restart.

## Layout

- `main.ts` — entry program (Node 22): copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.
- `game/` — the playable game: `index.html` (the room, hand-drawn SVG),
  `src/logic.js` (pure game logic), `src/game.js` (UI), `src/style.css`.
- `screenshots/` — 4 real browser renders of the game.
- `tests/simulate.mjs` — headless playthrough test: `node tests/simulate.mjs`.

MIT licensed (see `LICENSE`). All art, names and text are original.
