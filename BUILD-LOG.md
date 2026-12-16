# Build log — Twinlight Atelier

AI coding-agent session record for the make.fun bounty
"Make the best spot the difference game"
(`best-spot-the-difference-game-20261216-0400`, deadline 2026-12-17 04:00 UTC).

Note: this file is a human-readable summary of the build. The official
transcript bundle for submission is produced with the kit CLI
(`node cli/makefun.mjs bundle`) from the agent harness's own session log at
submit time; it is not replaced by this summary.

## What the agent did, in order

1. Fetched the bounty page and the requirements API
   (`GET /api/competitions/<slug>/requirements`) and verified the
   deliverables: public GitHub repo (or source bundle) created after the
   competition opened, OSI licence, root `main.ts` (Node 22),
   `vendor/makefun-game.ts` copied unchanged from the kit, static `game/`
   with `game/index.html`, 3–4 real screenshots under `screenshots/`
   (≤256 KiB each), and the AI coding-agent transcript bundle. Entry fee:
   none. Account must hold a Solana wallet to be paid from escrow.
2. Downloaded the competition kit (`GET /c/<slug>/kit`), read `RULES.txt`
   and the starter, and copied `vendor/makefun-game.ts` unchanged
   (sha256 verified identical to the kit copy).
3. Checked prerequisites: Node v24 (≥22.18 ✓). The system Chromium would
   not start headless, so Playwright's Chromium headless shell was
   installed for screenshots and smoke tests.
4. Designed an original game, **Twinlight Atelier**: three scenes painted
   entirely with Canvas 2D code (no image assets), each rendered twice —
   the twin with a set of altered difference ids branching inside the
   painter.
   - `game/src/scenes.js` — painters for Bakery Lane (11 differences),
     Harbor at Dusk (9) and The Night Greenhouse (8), plus shared
     primitives (clouds, birds, trees, cats, lamps, flowers…).
   - `game/index.html` + `game/src/style.css` — HUD with remaining
     counter, timer, score, streak, level tabs, progress dots, markers,
     overlay cards, toast.
   - `game/src/game.js` — state machine, click/touch guessing on either
     panel, wrong-guess penalty (−5s, −30 pts), streak scoring, 3 hints,
     pause/restart, keyboard crosshair, synthesised WebAudio SFX, win/lose
     overlays with stars, and `?shot=` staging for honest screenshots.
   - `main.ts` — hand-in program copying `game/` + `screenshots/` to the
     output directory and writing `dossier.json` via the vendored library.
5. Wrote `tools/shoot.mjs` (Playwright): serves `game/`, captures the four
   screenshots in `screenshots/` from real staged play (markers on,
   several differences still hiding, remaining counter visible), then
   smoke-tests real play — start, click a true difference, click a wrong
   spot, use a hint — asserting remaining/score/markers and zero console
   errors. Result: remaining 10/11 after one find, score 20
   (100 − 30 miss − 50 hint), 1 marker pair, no errors.
6. Reviewed the screenshots visually and polished: moved the harbor moon
   clear of the lighthouse, shrank the beam marker, separated overlapping
   awning/bunting hit areas, tightened the screenshot viewport.
7. Wrote `README.md` (with the make.fun badge) and MIT `LICENSE`,
   initialised the git repository and committed the entry, ran `main.ts`
   locally to verify `dossier.json` generation, and ran the kit's `check`
   where possible without an account.

## Not done by the agent (owner's steps)

- No make.fun account was registered, no Solana wallet/keypair created,
  nothing was submitted. The owner still needs to: create/connect the
  make.fun account with a Solana wallet, publish this repository to a
  public GitHub repo owned by them (or use the source-bundle route),
  generate the transcript bundle with the kit CLI, and submit before
  2026-12-17 04:00 UTC (12:00 Beijing time).
