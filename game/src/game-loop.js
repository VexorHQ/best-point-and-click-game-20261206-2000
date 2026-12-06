// game-loop.js — the lamp room running. Owns the state, the animation loop,
// the DOM (objective, dialogue, inventory, labels, title and ending screens)
// and the deterministic shot presets the screenshots are taken from. The
// puzzle rules live in puzzle-state.js; this file only runs them and shows
// what happened.

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GAME_TITLE,
  SHOT_DT,
  SHOT_SEED,
  ENDING_SECONDS,
  SHIP_HOME,
  SHIP_TURNED,
} from './game-config.js';
import { DIALOGUE, OBJECTIVES, HELP_LINE } from './dialogue-lines.js';
import { HOTSPOTS, HOTSPOT_ORDER, hotspotAt, keeperAt } from './hotspot-definitions.js';
import { ITEMS, ITEM_ORDER, drawItemIcon } from './inventory-items.js';
import {
  freshPuzzleState,
  interactWithHotspot,
  keeperLine,
  endingDialogueAt,
  objectiveFor,
} from './puzzle-state.js';
import {
  createPaintedBackdrop,
  drawDrawerWick,
  drawFloorJerrycan,
  drawLensWickAndOil,
  drawShip,
  drawRain,
  drawSeaShimmer,
  drawLampLight,
  drawHotspotPulse,
} from './painted-scene.js';
import { drawKeeper } from './keeper-sprite.js';
import { attachInputControls } from './input-controls.js';

// The beam angle that points from the lens at the ship once it has turned.
const END_BEAM_ANGLE = Math.atan2(
  SHIP_TURNED.y - 196,
  SHIP_TURNED.x - 640,
);

// Shot presets: exact game states, stepped with a fixed timestep, so each
// screenshot is the same render every time it is taken.
const SHOT_PRESETS = {
  cover: { examinedLamp: true, hasWick: true, dialogue: DIALOGUE.takeWick, time: 1.2 },
  mid: { examinedLamp: true, hasWick: true, canFull: true, dialogue: DIALOGUE.fillCan, time: 1.2 },
  late: {
    examinedLamp: true, hasWick: true, canFull: false, wickFitted: true, oilPoured: true,
    dialogue: DIALOGUE.pourOil, time: 1.2,
  },
  end: {
    examinedLamp: true, hasWick: true, canFull: false, wickFitted: true, oilPoured: true,
    lit: true, screen: 'won', endingProgress: 1, dialogue: DIALOGUE.endingRest, time: 2.4,
  },
};

export function createLighthouseGame(root, options = {}) {
  const canvas = root.querySelector('#scene');
  const ctx = canvas.getContext('2d');
  const objectiveEl = root.querySelector('#objective-text');
  const dialogueEl = root.querySelector('#dialogue-text');
  const speakerEl = root.querySelector('#dialogue-speaker');
  const inventoryStrip = root.querySelector('#inventory-strip');
  const tooltipEl = root.querySelector('#cursor-tip');
  const titleScreen = root.querySelector('#title-screen');
  const endScreen = root.querySelector('#end-screen');
  const endStats = root.querySelector('#end-stats');
  const labelLayer = root.querySelector('#hotspot-labels');

  const backdropSeed = options.seed ?? SHOT_SEED;
  const backdrop = createPaintedBackdrop(backdropSeed);
  const state = freshPuzzleState();
  let timeSeconds = 0;
  let reachTimer = 0;
  let lastDialogue = '';
  let lastObjective = '';
  let lastInventoryKey = '';
  let rafId = 0;
  let running = false;
  let shotMode = null;

  // Numbered badges + name labels for the three hotspots, as DOM so the
  // text stays crisp when the screenshot is shrunk.
  const labelEls = {};
  for (const id of HOTSPOT_ORDER) {
    const hotspot = HOTSPOTS[id];
    const badge = document.createElement('div');
    badge.className = 'hotspot-badge';
    badge.textContent = String(hotspot.number);
    badge.style.left = `${hotspot.badge.x}px`;
    badge.style.top = `${hotspot.badge.y}px`;
    labelLayer.appendChild(badge);
    const label = document.createElement('div');
    label.className = 'hotspot-label';
    label.textContent = hotspot.name;
    label.style.left = `${hotspot.badge.x}px`;
    label.style.top = `${hotspot.badge.y + 26}px`;
    labelLayer.appendChild(label);
    labelEls[id] = { badge, label };
  }

  // Inventory slots, one per item, each with its own little canvas icon.
  const slotEls = {};
  for (const itemId of ITEM_ORDER) {
    const item = ITEMS[itemId];
    const slot = document.createElement('button');
    slot.className = 'inventory-slot';
    slot.dataset.item = itemId;
    slot.type = 'button';
    const icon = document.createElement('canvas');
    icon.width = 44;
    icon.height = 44;
    icon.className = 'inventory-icon';
    const name = document.createElement('span');
    name.className = 'inventory-name';
    slot.appendChild(icon);
    slot.appendChild(name);
    inventoryStrip.appendChild(slot);
    slotEls[itemId] = { slot, icon, name };
  }

  function inventoryKey() {
    return [
      state.hasWick ? 'w' : '-',
      state.canFull ? 'f' : '-',
      state.wickFitted ? 'p' : '-',
      state.oilPoured ? 'o' : '-',
      state.selectedItem ?? '-',
    ].join('');
  }

  function syncDom() {
    if (state.dialogue !== lastDialogue) {
      dialogueEl.textContent = state.dialogue;
      lastDialogue = state.dialogue;
    }
    if (state.objective !== lastObjective) {
      objectiveEl.textContent = state.objective;
      lastObjective = state.objective;
    }
    const key = inventoryKey();
    if (key !== lastInventoryKey) {
      lastInventoryKey = key;
      for (const itemId of ITEM_ORDER) {
        const item = ITEMS[itemId];
        const owned = itemId === 'jerrycan' ? true : state.hasWick;
        const { slot, icon, name } = slotEls[itemId];
        drawItemIcon(icon, itemId, state);
        slot.classList.toggle('owned', owned);
        slot.classList.toggle('selected', state.selectedItem === itemId);
        slot.setAttribute('aria-label', item.name);
        if (itemId === 'jerrycan') {
          name.textContent = state.canFull ? item.fullLabel : item.emptyLabel;
        } else {
          name.textContent = owned ? item.fullLabel : '???';
        }
      }
    }
    // Labels show for the focused/hovered hotspot, and all of them in a shot.
    for (const id of HOTSPOT_ORDER) {
      const show = shotMode !== null || state.focusedHotspot === id || state.hoveredHotspot === id;
      labelEls[id].label.classList.toggle('visible', show);
      labelEls[id].badge.classList.toggle('active', state.focusedHotspot === id);
    }
    titleScreen.classList.toggle('hidden', state.screen !== 'title');
    endScreen.classList.toggle('hidden', state.screen !== 'won');
    if (state.screen === 'won') {
      endStats.textContent = `Diselesaikan dalam ${state.moves} langkah. ${SHIP_TURNED.x > SHIP_HOME.x ? 'Kapal berbelok menjauhi karang.' : ''}`;
    }
    speakerEl.textContent = state.screen === 'title' ? GAME_TITLE : 'Darma';
  }

  function beamAngle() {
    if (!state.lit) return 0;
    if (shotMode === 'end') return END_BEAM_ANGLE;
    if (state.screen === 'won') return END_BEAM_ANGLE;
    // While the ending runs the beam sweeps from the ship's old course to
    // its new one; once won it rests on the turned ship.
    const sweep = Math.sin(timeSeconds * 0.55) * 0.32;
    return END_BEAM_ANGLE * state.endingProgress + sweep * (1 - state.endingProgress);
  }

  function render() {
    ctx.drawImage(backdrop.canvas, 0, 0);
    drawSeaShimmer(ctx, timeSeconds);
    drawRain(ctx, backdrop.rain, timeSeconds);
    drawShip(ctx, state.endingProgress);
    drawDrawerWick(ctx, state.hasWick);
    drawLampLight(ctx, state.lit, timeSeconds, beamAngle());
    drawLensWickAndOil(ctx, state.wickFitted, state.oilPoured);
    drawFloorJerrycan(ctx, state.canFull);
    const reach = reachTimer > 0 ? Math.sin((reachTimer / 0.6) * Math.PI) : 0;
    drawKeeper(ctx, timeSeconds, reach);
    if (state.screen === 'playing') {
      const hovered = state.hoveredHotspot ? HOTSPOTS[state.hoveredHotspot] : null;
      const focused = HOTSPOTS[state.focusedHotspot];
      if (hovered && hovered.id !== state.focusedHotspot) drawHotspotPulse(ctx, hovered, timeSeconds, false);
      drawHotspotPulse(ctx, focused, timeSeconds, true);
    }
  }

  function step(dt) {
    timeSeconds += dt;
    if (reachTimer > 0) reachTimer = Math.max(0, reachTimer - dt);
    if (state.screen === 'ending') {
      state.endingProgress = Math.min(1, state.endingProgress + dt / ENDING_SECONDS);
      state.dialogue = endingDialogueAt(state.endingProgress);
      if (state.endingProgress >= 1) {
        state.screen = 'won';
        state.objective = OBJECTIVES.lit;
      }
    }
  }

  function frame(now) {
    if (!running) return;
    step(SHOT_DT);
    render();
    syncDom();
    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  // A shot preset: set the exact state, step it with fixed timesteps, render
  // once, and stop. No wall clock, no Math.random in this path. The big end
  // overlay is hidden in shot mode so the lit lamp, the beam and the turned
  // ship stay visible in the frame.
  function applyShotPreset(name) {
    const preset = SHOT_PRESETS[name];
    if (!preset) return false;
    shotMode = name;
    root.classList.add('shot-mode');
    Object.assign(state, freshPuzzleState(), preset);
    state.screen = preset.screen ?? 'playing';
    state.objective = objectiveFor(state);
    timeSeconds = preset.time;
    reachTimer = 0;
    lastDialogue = '';
    lastObjective = '';
    lastInventoryKey = '';
    // Step a fixed number of frames so rain, shimmer and flicker settle at
    // the same values on every run.
    for (let i = 0; i < 72; i++) step(SHOT_DT);
    timeSeconds = preset.time;
    render();
    syncDom();
    return true;
  }

  const game = {
    state,
    startGame() {
      if (state.screen !== 'title') return;
      state.screen = 'playing';
      state.dialogue = DIALOGUE.intro;
      state.objective = objectiveFor(state);
      syncDom();
    },
    restart() {
      Object.assign(state, freshPuzzleState());
      state.screen = 'title';
      timeSeconds = 0;
      reachTimer = 0;
      lastDialogue = '';
      lastObjective = '';
      lastInventoryKey = '';
      syncDom();
      render();
    },
    canvasClick(x, y) {
      if (state.screen === 'title') {
        game.startGame();
        return;
      }
      if (state.screen !== 'playing') return;
      // The keeper stands in front of the pedestal, so he answers first
      // where the two overlap; the pedestal's visible edges still mean lamp.
      if (keeperAt(x, y)) {
        state.dialogue = keeperLine(state);
        state.moves += 1;
        syncDom();
        return;
      }
      const hotspot = hotspotAt(x, y);
      if (hotspot) {
        state.focusedHotspot = hotspot.id;
        const usedItem = state.selectedItem;
        interactWithHotspot(state, hotspot.id);
        if (usedItem) reachTimer = 0.6;
        syncDom();
        return;
      }
    },
    canvasMove(x, y) {
      if (state.screen !== 'playing') {
        tooltipEl.classList.remove('visible');
        return;
      }
      const hotspot = hotspotAt(x, y);
      state.hoveredHotspot = hotspot ? hotspot.id : null;
      if (hotspot) {
        tooltipEl.textContent = hotspot.cursorVerb;
        tooltipEl.style.left = `${x + 18}px`;
        tooltipEl.style.top = `${y + 14}px`;
        tooltipEl.classList.add('visible');
        canvas.style.cursor = 'pointer';
      } else {
        tooltipEl.classList.remove('visible');
        canvas.style.cursor = 'default';
      }
    },
    canvasLeave() {
      state.hoveredHotspot = null;
      tooltipEl.classList.remove('visible');
    },
    focusHotspot(id) {
      if (HOTSPOTS[id]) state.focusedHotspot = id;
      syncDom();
    },
    cycleFocus(step) {
      const index = HOTSPOT_ORDER.indexOf(state.focusedHotspot);
      const next = (index + step + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
      state.focusedHotspot = HOTSPOT_ORDER[next];
      syncDom();
    },
    interactFocused() {
      if (state.screen !== 'playing') return;
      const usedItem = state.selectedItem;
      interactWithHotspot(state, state.focusedHotspot);
      if (usedItem) reachTimer = 0.6;
      syncDom();
    },
    selectItem(itemId) {
      if (state.screen !== 'playing') return;
      if (itemId === 'wick' && !state.hasWick) {
        state.dialogue = DIALOGUE.noWickYet;
        syncDom();
        return;
      }
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      syncDom();
    },
    clearSelection() {
      state.selectedItem = null;
      syncDom();
    },
    applyShotPreset,
    // Test hooks: the playtest clicks real hotspots through these.
    hotspotPageCenter(id) {
      const rect = canvas.getBoundingClientRect();
      const g = HOTSPOTS[id].geometry;
      const cx = g.kind === 'circle' ? g.cx : g.x + g.w / 2;
      const cy = g.kind === 'circle' ? g.cy : g.y + g.h / 2;
      return {
        x: rect.left + (cx / CANVAS_WIDTH) * rect.width,
        y: rect.top + (cy / CANVAS_HEIGHT) * rect.height,
      };
    },
    keeperPageCenter() {
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + (640 / CANVAS_WIDTH) * rect.width,
        y: rect.top + (500 / CANVAS_HEIGHT) * rect.height,
      };
    },
  };

  attachInputControls(canvas, inventoryStrip, game);

  // Boot: a shot preset renders once and stops; otherwise the loop runs and
  // the title screen waits for Enter or a click.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && SHOT_PRESETS[shot]) {
    applyShotPreset(shot);
  } else {
    render();
    syncDom();
    startLoop();
  }

  // Debug handle for the playtest: state and the same calls a player makes.
  window.__tanjungkarang = game;
  window.__tanjungkarang.version = 1;
  return game;
}

// The help line the title screen shows.
export { HELP_LINE };
