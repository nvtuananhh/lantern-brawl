# LANTERN BRAWL — 2 fighters, 8 moves, 3 rounds, 1 rooftop

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nvtuananhh/lantern-brawl/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nvtuananhh/lantern-brawl/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**First to 2 KOs takes the night market.** A complete two-player fighting
game that plays offline in a desktop browser from its own files — no
network, no library, no build step. Open `game/index.html` and fight.

## The fighters

- **LINH — the Lantern Keeper** (red and gold, tall and slim, lantern
  staff). Fast jab, lantern-swing heavy, special **Lantern Flare**: a slow
  fireball that arcs across the roof.
- **KHANG — the Kite Hawk** (teal, broad, kite-wing cape). Slow heavy with
  long reach, special **Kite Dive**: a leaping overhead strike.

## The rules of the night

- 60-second rounds, best of 3 — first to 2 round wins takes the market.
- Every move has a trade-off: jab is fast, weak and short; heavy is slow,
  strong, long-reaching and leaves you open; special costs 1 lantern;
  block takes no damage, only chip; jump leaves you open in the air.
- A lantern (meter) is earned for every hit you land. Stagger is a free hit.
- Hits freeze the action for a frame and burst into sparks. The KO plays
  in slow motion, then the next round begins.

## Controls

| | P1 — LINH | P2 — KHANG |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | , |
| Heavy | G | . |
| Special | H | / |

Mouse starts the fight and rematches. M mutes. `?demo=1` plays both
fighters with the built-in brain; `?shot=1..4` freezes a staged moment.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` + `game/js/` — the game: `audio.js` (WebAudio bleeps),
  `input.js` (keyboard, mouse, demo brain), `fighters.js` (moves, hit
  resolution, projectiles, sparks), `arena.js` (the night-market rooftop),
  `render.js` (fighters, HUD, banners), `game.js` (the loop, rounds, KO
  slow-mo, staged shots).
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — four real renders of the game's own code.
