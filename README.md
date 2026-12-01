# Neon Tide

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oxizbinance-aox/aox-arcade-neon-tide/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oxizbinance-aox/aox-arcade-neon-tide/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000). No libraries, no build step, no network — plain canvas, plain JavaScript, and sounds synthesized live in the browser.

## The idea

You pilot a little tide-skiff across a neon lagoon at night. Embers drift in from the edges — the orange ones wander, the hot ones hunt you. Tide-cores glow gold between them. Blast the embers, grab the cores, and whatever you do, do not touch an ember.

The whole game is one rule you learn in ten seconds: **ride the tide, grab the cores, never touch an ember.** Everything else is mastering how greedy you dare to be.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). No install, no network, no account.

- **Move:** Arrow keys / WASD, or hold the mouse — the skiff steers toward your pointer.
- **Fire:** Space (or hold the mouse button).
- **Restart:** R, instantly, from anywhere — mid-run or on the game-over screen.
- **Mute:** M.

## Scoring and risk

- A tide-core is worth **50 points**; a popped ember is worth **100**.
- Every third grab raises the **combo multiplier** (up to **x12**). The multiplier applies to everything you score.
- A core grabbed **close to an ember** (inside the risk radius) pays a **RISK BONUS** of 30 points per combo step on top — the HUD says so out loud: `COMBO x8 — RISK BONUS +240`.
- The combo decays after 4 seconds without a grab, and **one hit wipes it to x1** — so the richest play is also the most dangerous one.
- Clearing a wave banks a **wave bonus** (500 + 100 per wave) and the next wave surges in with more embers, faster drift, and more hunters.
- You have **3 lives**. Every death names its cause on screen (`HIT BY EMBER`, `HIT BY A HUNTER EMBER`), and the game-over screen shows the final score big, the wave reached, your best combo, and your best score.

## What is in the code

| File | Job |
| --- | --- |
| `game/index.html` | The cabinet: canvas + module entry |
| `game/style.css` | Page chrome around the cabinet |
| `game/src/config.js` | Every tuning number and colour |
| `game/src/random.js` | Seeded RNG for reproducible waves and shots |
| `game/src/input.js` | Keyboard + mouse, same-frame steering |
| `game/src/audio.js` | WebAudio synth — all sounds generated |
| `game/src/player.js` | The tide-skiff: steering, firing, trail |
| `game/src/hazards.js` | Embers: drift, hunters, collision |
| `game/src/cores.js` | Tide-cores: spawn, bob, risky distance |
| `game/src/comboRisk.js` | Combo multiplier + risk bonus scoring |
| `game/src/waves.js` | Wave escalation and the wave surge |
| `game/src/particles.js` | Sparks and floating score text |
| `game/src/render.js` | Lagoon, HUD, title and game-over screens |
| `game/src/shots.js` | Deterministic staged states for screenshots |
| `game/src/main.js` | Loop, state machine, death reasons |
| `main.ts` | Entry program: copies the game, writes the dossier |

## Screenshots

The four shots in `screenshots/` are real renders of this game's own code, staged with `?shot=` states: the cover (dense wave-4 play with the full HUD), a wave-9 escalation with a hunter closing in, the title screen, and the game-over screen with the final score.

## License

MIT — see `LICENSE`.
