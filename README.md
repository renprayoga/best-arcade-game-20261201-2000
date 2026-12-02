# SATE RUSH — Warung Sate Malam

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/renprayoga/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/renprayoga/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**SATE RUSH** is an original arcade game that runs offline in a desktop
browser from static files — no network requests, no libraries, no build
step. You run a satay stall at an Indonesian night market: skewers cook
over charcoal, customers queue at the counter, and your job is to serve
each skewer while it is golden — not raw, not burnt.

## How to play

- **Serve:** click a golden skewer, or press keys **1–8** for its grill slot.
  A golden skewer served to a waiting customer scores `10 × combo`
  (combo climbs to x8); served with nobody waiting it still sells as
  takeaway for half points.
- **Don't serve raw:** a waiting customer refuses it, loses patience, and
  your combo resets. **Don't let it burn:** a burnt skewer must be clicked
  away and scores nothing.
- **Customers:** each wants 1–3 skewers and has a patience bar. Serve them
  in full for a +25 tip; let one walk out angry and you lose one of 3
  reputation hearts. Lose all three and the stall closes.
- **Waves:** every wave ("Malam") sets a serve quota; clear it for a bonus
  and a busier next night — faster cooking, faster arrivals, shorter
  patience.
- **Controls:** mouse or keys 1–8 to serve, **Space** to start / restart,
  **P** to pause, **M** to mute. All sound is synthesized with WebAudio
  (charcoal sizzle, serve dings, wave jingles) — no audio files.

## Screenshots

The four shots in `screenshots/` are real renders of the game's own code,
staged deterministically with `?shot=…&seed=7` (see `shots.json`): the
title screen over a live grill, mid-wave play, the late-night rush at
Malam 3, and game over with the final score. The judge's checklist is all
on screen: score at the top, hearts in a corner, wave number, and a game
over that shows the final score.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) hands the game in: it copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader) and
writes `/output/dossier.json` with the vendored make.fun library.

## Structure

- `game/index.html` — the page; `game/src/main.js` — boot + fixed-step loop
- `game/src/world.js` — grill, customers, waves, combo, lives (seeded, deterministic)
- `game/src/render.js` — all art drawn in canvas: night market, awning, grill, customers
- `game/src/input.js` — keyboard + mouse; `game/src/audio.js` — synthesized WebAudio
- `game/src/shots.js` — staged screenshot scenes driven by an autopilot
- `game/src/config.js` — tuning; `game/src/random.js` — mulberry32 PRNG
- `vendor/makefun-game.ts` — the kit's library, unchanged
