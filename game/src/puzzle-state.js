// puzzle-state.js — the puzzle itself: what the keeper has done, what he
// carries, and what each click means. Every transition returns the line the
// keeper says and the objective that follows it. A wrong order always answers
// with a hint, never a dead end: there is no soft-lock in this room.

import { DIALOGUE, OBJECTIVES } from './dialogue-lines.js';

// A fresh game: the lamp unexamined, the wick in the drawer, the can empty.
export function freshPuzzleState() {
  return {
    screen: 'title', // title | playing | ending | won
    examinedLamp: false,
    hasWick: false,
    canFull: false,
    wickFitted: false,
    oilPoured: false,
    lit: false,
    selectedItem: null, // null | 'jerrycan' | 'wick'
    focusedHotspot: 'lamp',
    hoveredHotspot: null,
    moves: 0,
    endingProgress: 0, // 0..1 while the beam sweeps and the ship turns
    dialogue: DIALOGUE.intro,
    objective: OBJECTIVES.start,
  };
}

// The objective line that matches the current flags.
export function objectiveFor(state) {
  if (state.lit) return OBJECTIVES.lit;
  if (state.oilPoured) return OBJECTIVES.oilPoured;
  if (state.wickFitted) return OBJECTIVES.wickFitted;
  if (state.canFull) return OBJECTIVES.canFull;
  if (state.hasWick) return OBJECTIVES.haveWick;
  if (state.examinedLamp) return OBJECTIVES.diagnosed;
  return OBJECTIVES.start;
}

function answer(state, dialogue) {
  state.dialogue = dialogue;
  state.objective = objectiveFor(state);
  state.moves += 1;
  return { dialogue, objective: state.objective };
}

// Clicking the lamp with nothing selected: examine it, or light it when
// everything is ready, or say what is still missing.
export function examineOrLightLamp(state) {
  if (state.lit) return answer(state, DIALOGUE.lampLit);
  if (!state.examinedLamp) {
    state.examinedLamp = true;
    return answer(state, DIALOGUE.examineLamp);
  }
  if (!state.wickFitted) {
    return answer(state, state.hasWick ? DIALOGUE.lampHaveWick : DIALOGUE.lampNeedWick);
  }
  if (!state.oilPoured) {
    return answer(state, state.canFull ? DIALOGUE.lampNeedOil : DIALOGUE.oilCanEmpty);
  }
  return lightLamp(state);
}

// Using the wick on the lamp: fit it, or say why it cannot be fitted.
export function useWickOnLamp(state) {
  if (state.wickFitted) return answer(state, DIALOGUE.wickAlreadyFitted);
  if (!state.hasWick) return answer(state, DIALOGUE.noWickYet);
  state.wickFitted = true;
  state.selectedItem = null;
  return answer(state, DIALOGUE.fitWick);
}

// Using the jerrycan on the lamp: pour the oil, or say what is missing.
export function useCanOnLamp(state) {
  if (state.oilPoured) return answer(state, DIALOGUE.oilAlreadyPoured);
  if (!state.wickFitted) return answer(state, DIALOGUE.oilBeforeWick);
  if (!state.canFull) return answer(state, DIALOGUE.canEmptyPour);
  state.oilPoured = true;
  state.canFull = false; // the can is empty again once poured
  state.selectedItem = null;
  return answer(state, DIALOGUE.pourOil);
}

// The workbench drawer: take the spare wick, once.
export function openWorkbench(state) {
  if (state.hasWick) return answer(state, DIALOGUE.drawerEmpty);
  state.hasWick = true;
  return answer(state, DIALOGUE.takeWick);
}

// The oil tank: fill the jerrycan, once, until it is poured.
export function fillAtTank(state) {
  if (state.canFull) return answer(state, DIALOGUE.canAlreadyFull);
  state.canFull = true;
  return answer(state, DIALOGUE.fillCan);
}

// The lamp is lit: the room changes state, the beam starts sweeping and the
// ending timeline runs. The dialogue lines for the ending are spoken in
// order by the game loop as the timeline advances.
export function lightLamp(state) {
  state.lit = true;
  state.screen = 'ending';
  state.endingProgress = 0;
  state.selectedItem = null;
  return answer(state, DIALOGUE.lampLit);
}

// One interaction, resolved the way the player meant it: a selected
// inventory item is used on the hotspot, otherwise the hotspot's own action.
export function interactWithHotspot(state, hotspotId) {
  if (state.screen !== 'playing') return null;
  const item = state.selectedItem;
  if (hotspotId === 'lamp') {
    if (item === 'wick') return useWickOnLamp(state);
    if (item === 'jerrycan') return useCanOnLamp(state);
    return examineOrLightLamp(state);
  }
  if (hotspotId === 'workbench') {
    if (item === 'wick') return answer(state, DIALOGUE.itemOnBench);
    if (item === 'jerrycan') return answer(state, DIALOGUE.itemOnBench);
    return openWorkbench(state);
  }
  if (hotspotId === 'tank') {
    if (item === 'wick') return answer(state, DIALOGUE.wickOnTank);
    if (item === 'jerrycan') return fillAtTank(state);
    return fillAtTank(state);
  }
  return null;
}

// The keeper remembers what happened: clicking him repeats a line that fits
// the moment, never the same generic greeting twice in a row.
export function keeperLine(state) {
  if (state.lit) return DIALOGUE.endingRest;
  if (state.oilPoured) return DIALOGUE.lampLightReady;
  if (state.wickFitted) return DIALOGUE.lampNeedOil;
  if (state.canFull) return DIALOGUE.canFull;
  if (state.hasWick) return DIALOGUE.haveWick;
  if (state.examinedLamp) return DIALOGUE.diagnosed;
  return DIALOGUE.keeperSelf;
}

// The ending timeline speaks its lines as the beam sweeps: 0-35% the beam,
// 35-70% the ship turning, 70-100% the keeper breathing out.
export function endingDialogueAt(progress) {
  if (progress < 0.35) return DIALOGUE.endingBeam;
  if (progress < 0.7) return DIALOGUE.endingShip;
  return DIALOGUE.endingRest;
}
