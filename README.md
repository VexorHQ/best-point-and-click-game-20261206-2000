# Bunga Terakhir Rumah Kaca

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/VexorHQ/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/VexorHQ/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click storybook game: one night, one greenhouse, one rare orchid
that blooms only once a year. You are Laras, the botanist of the old
greenhouse at the edge of town. The Anggrek Bulan's petals are closing, its
soil is dry, and tonight is the only night it will bloom.

## Run it

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000 in a desktop browser
```

---

## How to play

Serve `game/` with any static server and open `game/index.html` in a desktop
browser. No network is needed; everything the game loads is a file under
`game/`.

- **Mouse:** click a hotspot — each one glints with a small golden sparkle
  (hover it to see its name) — or click an inventory item to pick it up,
  then click a hotspot to use it there. Hovering a hotspot shows what it
  answers with.
- **Keyboard:** `1` `2` `3` pick a hotspot, `Tab` cycles them, `Enter`
  interacts. `4` picks the watering can, `5` picks the liquid fertilizer.
  `Esc` deselects. `R` restarts.

## The puzzle

Examine the orchid (its petals are closing and the soil is dry), take the
liquid fertilizer from the seed rack, fill the watering can at the rain tank,
give the fertilizer, water the orchid, then open the glass roof so the
moonlight and morning dew can come in — and the orchid blooms. Water and
fertilizer can be given in either order; the bloom needs both. The wrong
order always answers with a hint from Laras, never a dead end.

## Screenshots

`1-cover.jpg` is the greenhouse with all three hotspots and both inventory
items, the fertilizer already in hand. `2-mid.jpg` has the watering can
filled: the blue can stands on the floor beside the tank. `3-late.jpg` has
the fertilizer given and the orchid watered: granules and a wet sheen show
in the pot. `4-end.jpg` is the orchid in full bloom, its petals glowing
under the moonbeam through the opened roof. All four are real renders of the
game's own code, taken with `?shot=cover|mid|late|end`; each frame shows the
room in a different state, not the same scene with different text.

## Files

- `game/index.html` — the page, HUD and overlays
- `game/style.css` — the storybook chrome (leaf green, orchid magenta, parchment)
- `game/src/game-config.js` — tuning numbers, geometry, palette
- `game/src/seeded-random.js` — deterministic random for stars and rain
- `game/src/painted-scene.js` — the painted greenhouse, rain, garden, bloom
- `game/src/botanist-sprite.js` — Laras, drawn in code
- `game/src/hotspot-definitions.js` — the three hotspots and hit testing
- `game/src/inventory-items.js` — watering can and liquid fertilizer, with icons
- `game/src/dialogue-lines.js` — every line Laras says, and the objectives
- `game/src/puzzle-state.js` — the puzzle: flags, hints, the ending
- `game/src/input-controls.js` — mouse and keyboard
- `game/src/game-loop.js` — the loop, the DOM, the shot presets
- `game/src/main.js` — thin boot
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` with `buildDossier`

---

<sub>Entered on [make.fun](https://make.fun/?ref=fz8q23de&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
