// input-controls.js — mouse and keyboard for the greenhouse. Clicks land on
// the canvas, keys pick hotspots and inventory items, and the cursor says
// what will answer before the player clicks. This file only translates raw
// input into game calls; the puzzle decides what each call means.

import { HOTSPOT_ORDER, HOTSPOTS } from './hotspot-definitions.js';
import { ITEM_ORDER } from './inventory-items.js';

// Wire the canvas and the inventory strip to a game object that owns the
// state. The game object must provide: canvasClick(x, y), canvasMove(x, y),
// canvasLeave(), focusHotspot(id), cycleFocus(step), interactFocused(),
// selectItem(id), clearSelection(), startGame(), restart(), and a `state`
// with screen/focusedHotspot/selectedItem.
export function attachInputControls(canvas, inventoryStrip, game) {
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    game.canvasMove(canvasPoint(event).x, canvasPoint(event).y);
  });
  canvas.addEventListener('mouseleave', () => game.canvasLeave());
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(event);
    game.canvasClick(point.x, point.y);
  });

  inventoryStrip.addEventListener('click', (event) => {
    const slot = event.target.closest('[data-item]');
    if (slot) game.selectItem(slot.dataset.item);
  });

  document.addEventListener('keydown', (event) => {
    const state = game.state;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (state.screen === 'title') game.startGame();
      else if (state.screen === 'playing') game.interactFocused();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      if (state.screen === 'playing') game.cycleFocus(event.shiftKey ? -1 : 1);
      return;
    }
    // Arrow keys cycle the hotspot focus too, for players who never find Tab.
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (state.screen === 'playing') game.cycleFocus(1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (state.screen === 'playing') game.cycleFocus(-1);
      return;
    }
    if (event.key === 'Escape') {
      game.clearSelection();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.screen !== 'title') game.restart();
      return;
    }
    if (state.screen !== 'playing') return;
    // 1-3 focus a hotspot by its number; 4-5 pick an inventory item.
    const hotspotId = HOTSPOT_ORDER[Number(event.key) - 1];
    if (hotspotId) {
      game.focusHotspot(hotspotId);
      return;
    }
    const itemId = ITEM_ORDER[Number(event.key) - 1 - HOTSPOT_ORDER.length];
    if (itemId) game.selectItem(itemId);
  });

  // The cursor's label: what the hovered hotspot answers with.
  return {
    cursorVerbFor(hotspot) {
      return hotspot ? hotspot.cursorVerb : '';
    },
  };
}

// The hotspot names in Tab order, for the help line. No numerals: the
// on-screen markers are sparkles, not numbered coins.
export function hotspotHelpText() {
  return HOTSPOT_ORDER.map((id) => HOTSPOTS[id].name).join(' · ');
}
