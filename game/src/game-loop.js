// game-loop.js — the greenhouse running. Owns the state, the animation loop,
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
  drawShelfFertilizer,
  drawFloorWateringCan,
  drawOrchidFertilizerAndWater,
  drawBloom,
  drawRain,
  drawMoonShimmer,
  drawMoonbeam,
  drawOrchidCare,
  drawBloomLight,
  drawHotspotPulse,
  drawLightLayer,
} from './painted-scene.js';
import { drawKeeper } from './botanist-sprite.js';
import { attachInputControls } from './input-controls.js';

// Shot presets: exact game states, stepped with a fixed timestep, so each
// screenshot is the same render every time it is taken.
const SHOT_PRESETS = {
  cover: { examinedOrchid: true, hasFertilizer: true, dialogue: DIALOGUE.takeFertilizer, time: 1.2 },
  mid: { examinedOrchid: true, hasFertilizer: true, canFull: true, dialogue: DIALOGUE.fillCan, time: 1.2 },
  late: {
    examinedOrchid: true, hasFertilizer: true, canFull: false, fertilizerApplied: true, watered: true,
    dialogue: DIALOGUE.waterOrchid, time: 1.2,
  },
  end: {
    examinedOrchid: true, hasFertilizer: true, canFull: false, fertilizerApplied: true, watered: true,
    bloomed: true, screen: 'won', endingProgress: 1, dialogue: DIALOGUE.endingRest, time: 2.4,
  },
};

export function createGreenhouseGame(root, options = {}) {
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

  // Golden sparkle markers for the three hotspots, as DOM so they stay
  // crisp when the screenshot is shrunk. No numbers: the sparkle and the
  // name label (on hover / focus) are the whole marker.
  const labelEls = {};
  for (const id of HOTSPOT_ORDER) {
    const hotspot = HOTSPOTS[id];
    const badge = document.createElement('div');
    badge.className = 'hotspot-badge';
    badge.setAttribute('aria-label', hotspot.name);
    badge.dataset.hotspot = id;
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
      state.hasFertilizer ? 'f' : '-',
      state.canFull ? 'w' : '-',
      state.fertilizerApplied ? 'p' : '-',
      state.watered ? 'a' : '-',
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
        const owned = itemId === 'wateringcan'
          ? true
          : state.hasFertilizer && !state.fertilizerApplied;
        const { slot, icon, name } = slotEls[itemId];
        drawItemIcon(icon, itemId, state);
        slot.classList.toggle('owned', owned);
        slot.classList.toggle('selected', state.selectedItem === itemId);
        slot.setAttribute('aria-label', item.name);
        if (itemId === 'wateringcan') {
          name.textContent = state.canFull ? item.fullLabel : item.emptyLabel;
        } else if (state.fertilizerApplied) {
          name.textContent = 'Pupuk cair (habis)';
        } else {
          name.textContent = state.hasFertilizer ? item.fullLabel : '???';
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
      endStats.textContent = `Diselesaikan dalam ${state.moves} langkah. Anggrek mekar di bawah cahaya bulan.`;
    }
    speakerEl.textContent = state.screen === 'title' ? GAME_TITLE : 'Laras';
  }

  function render() {
    ctx.drawImage(backdrop.canvas, 0, 0);
    drawMoonShimmer(ctx, timeSeconds);
    drawMoonbeam(ctx, timeSeconds, state.bloomed);
    drawRain(ctx, backdrop.rain, timeSeconds);
    drawBloom(ctx, state.endingProgress);
    drawShelfFertilizer(ctx, state.hasFertilizer);
    drawBloomLight(ctx, state.bloomed, timeSeconds, state.endingProgress);
    drawOrchidFertilizerAndWater(ctx, state.fertilizerApplied, state.watered);
    drawOrchidCare(ctx, state.fertilizerApplied, state.watered, timeSeconds);
    drawFloorWateringCan(ctx, state.canFull);
    const reach = reachTimer > 0 ? Math.sin((reachTimer / 0.6) * Math.PI) : 0;
    drawKeeper(ctx, timeSeconds, reach, state.bloomed);
    // One unifying light layer over character and room alike: the cool
    // moonlight wash, the long shadows cast away from the moon, dust in
    // the beam, and the orchid's own glow once it blooms.
    drawLightLayer(ctx, timeSeconds, state.bloomed, state.endingProgress);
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
        state.objective = OBJECTIVES.bloomed;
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
  // overlay is hidden in shot mode so the blooming orchid stays visible in
  // the frame.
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
    // Step a fixed number of frames so rain, shimmer and glow settle at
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
      // The botanist stands in front of the table, so she answers first
      // where the two overlap; the table's visible edges still mean orchid.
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
        // Hand cursor over a hotspot; crosshair when an item is selected,
        // so the player knows the next click will use that item there.
        canvas.style.cursor = state.selectedItem ? 'crosshair' : 'pointer';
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
      if (itemId === 'fertilizer' && !state.hasFertilizer) {
        state.dialogue = DIALOGUE.noFertilizerYet;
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
        x: rect.left + (490 / CANVAS_WIDTH) * rect.width,
        y: rect.top + (430 / CANVAS_HEIGHT) * rect.height,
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
  window.__rumahkaca = game;
  window.__rumahkaca.version = 1;
  return game;
}

// The help line the title screen shows.
export { HELP_LINE };
