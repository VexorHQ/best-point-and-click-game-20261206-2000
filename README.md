# Lampu Terakhir Tanjung Karang

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/VexorHQ/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/VexorHQ/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click storybook game: one night, one lighthouse, one lamp gone
dark. You are Darma, the keeper of Mercusuar Tanjung Karang. The ship KM
Bahari Jaya is too close to the rocks, the storm is coming in, and the only
way to turn it away is to get the lamp burning again.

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

- **Mouse:** click a hotspot (the big lens, the workbench drawer, the oil
  tank) or click an inventory item to pick it up, then click a hotspot to use
  it there. Hovering a hotspot shows what it answers with.
- **Keyboard:** `1` `2` `3` pick a hotspot, `Tab` cycles them, `Enter`
  interacts. `4` picks the jerrycan, `5` picks the spare wick. `Esc`
  deselects. `R` restarts.

## The puzzle

Examine the lamp (the wick is burnt out and the oil tank is empty), take the
spare wick from the workbench drawer, fill the jerrycan at the oil tank, fit
the wick, pour the oil, light the lamp. The wrong order always answers with
a hint from Darma, never a dead end.

## Screenshots

`1-cover.jpg` is the room with all three hotspots and both inventory items,
the wick already in hand. `2-mid.jpg` has the jerrycan filled: the amber can
stands on the floor beside the tank. `3-late.jpg` has the wick fitted and
the oil poured: the coil and the oil level show inside the lens glass.
`4-end.jpg` is the lamp burning, its beam reaching the ship as it turns away
from the rocks. All four are real renders of the game's own code, taken with
`?shot=cover|mid|late|end`; each frame shows the room in a different state,
not the same scene with different text.

## Files

- `game/index.html` — the page, HUD and overlays
- `game/style.css` — the storybook chrome (night blue, lamp amber, parchment)
- `game/src/game-config.js` — tuning numbers, geometry, palette
- `game/src/seeded-random.js` — deterministic random for stars and rain
- `game/src/painted-scene.js` — the painted room, rain, sea, ship, beam
- `game/src/keeper-sprite.js` — Darma, drawn in code
- `game/src/hotspot-definitions.js` — the three hotspots and hit testing
- `game/src/inventory-items.js` — jerrycan and spare wick, with icons
- `game/src/dialogue-lines.js` — every line Darma says, and the objectives
- `game/src/puzzle-state.js` — the puzzle: flags, hints, the ending
- `game/src/input-controls.js` — mouse and keyboard
- `game/src/game-loop.js` — the loop, the DOM, the shot presets
- `game/src/main.js` — thin boot
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` with `buildDossier`

---

<sub>Entered on [make.fun](https://make.fun/?ref=fz8q23de&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
