# Design notes — The Last Reel

Theme: a cinema projection room after the last showing. Everything the
player needs is in one frame: rainy window, film poster, stopped clock,
screwed vent, drawer with a dial, dead projector, blank screen, fern,
keypad door, inventory along the bottom, lock badges along the top.

Clue chain, each lock feeding the next:

- The poster (“when time stopped”) points at the clock stopped at 7:25,
  circled in pencil — the plain-sight clue for the drawer dial (725).
- The drawer holds the screwdriver the vent screws want; the vent hides
  the fuse the projector wants; the projector projects the door code
  (8146) the keypad wants; the fern pot hides the brass key the door
  also wants, so the keypad alone is never enough.

Feel: escalating hints per stage, idle glow on the next useful object,
shake on a wrong code, unlock flash, synthesized clicks/beeps/ratchets,
and an escape grade from time, hints and clicks. No images, no fonts,
no network: hand-drawn SVG and WebAudio only, so `game/` runs offline
from static files.

Screenshot staging uses `?shot=dial|projector|end`, which walks the real
solution functions to each state before first render.
