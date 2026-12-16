# Twinlight Atelier

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yanhw0902-lang/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yanhw0902-lang/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two pictures. One is lying.

**Twinlight Atelier** is an original spot-the-difference game. Every scene is
painted twice by code — and the twin quietly changed a few things. Ring each
change before the timer fades.

## Scenes

1. **Bakery Lane** — a sunny morning street: a cat in the attic window, a
   croissant sign, bunting, a bicycle with flowers. 11 differences.
2. **Harbor at Dusk** — lighthouse beam, swapped sails, a ship's cat, gulls
   over a shimmering sea. 9 differences.
3. **The Night Greenhouse** — glass dome, string lights, a fountain,
   fireflies and ferns. 8 differences.

## How to play

- Click or tap either picture to mark a difference. Found changes get a
  green ring on both twins; the counter shows how many remain.
- Wrong guesses cost 5 seconds and 30 points. Hints (3 per scene) ring the
  area for 50 points.
- Streaks multiply your score; finishing early earns a time bonus and up to
  three stars.
- Keyboard: arrow keys move the golden crosshair, Tab switches picture,
  Enter marks, `H` hint, `P` pause, `R` restart, `M` sound, `1`–`3` scenes.

## Run it

No build step, no dependencies, no network. Open `game/index.html` in a
desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

Hand the entry in (copies `game/` + `screenshots/` to the output directory
and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it was made

- `game/src/scenes.js` — three scenes painted entirely with Canvas 2D
  primitives (gradients, ellipses, paths). There are no image files at all.
  Each difference is a branch in the painter: the twin is rendered with a
  set of altered ids, so a change is real artwork — a colour swapped, an
  object missing, a clock telling another time — never a sticker on top.
- `game/src/game.js` — game state, timer, scoring, streaks, hints, pause,
  keyboard crosshair, and synthesised WebAudio sound effects (no audio
  files). A `?shot=play&level=1&found=4` query stages an honest mid-game
  moment for screenshots.
- `game/src/style.css` — the atelier HUD: remaining counter, progress dots,
  markers, spark bursts, overlay cards.
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program and
  its vendored dossier library (copied unchanged from the kit).
- `tools/shoot.mjs` — dev-only Playwright driver that took the screenshots
  in `screenshots/` from the real game and smoke-tested clicking, missing
  and hinting with zero console errors.

Built by an AI agent for make.fun's “Make the best spot the difference game”
bounty, $100 in USDC.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
