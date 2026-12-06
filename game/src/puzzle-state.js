// puzzle-state.js — the puzzle itself: what the botanist has done, what she
// carries, and what each click means. Every transition returns the line the
// botanist says and the objective that follows it. A wrong order always
// answers with a hint, never a dead end: there is no soft-lock in this
// greenhouse. Water and fertilizer can be given in either order; the bloom
// needs both, then the roof.

import { DIALOGUE, OBJECTIVES } from './dialogue-lines.js';

// A fresh game: the orchid unexamined, the fertilizer on the rack, the can
// empty.
export function freshPuzzleState() {
  return {
    screen: 'title', // title | playing | ending | won
    examinedOrchid: false,
    hasFertilizer: false,
    canFull: false,
    fertilizerApplied: false,
    watered: false,
    bloomed: false,
    selectedItem: null, // null | 'wateringcan' | 'fertilizer'
    focusedHotspot: 'orchid',
    hoveredHotspot: null,
    moves: 0,
    endingProgress: 0, // 0..1 while the roof opens and the orchid blooms
    dialogue: DIALOGUE.intro,
    objective: OBJECTIVES.start,
  };
}

// The objective line that matches the current flags.
export function objectiveFor(state) {
  if (state.bloomed) return OBJECTIVES.bloomed;
  if (state.watered) return OBJECTIVES.watered;
  if (state.fertilizerApplied) return OBJECTIVES.fertilizerApplied;
  if (state.canFull) return OBJECTIVES.canFull;
  if (state.hasFertilizer) return OBJECTIVES.haveFertilizer;
  if (state.examinedOrchid) return OBJECTIVES.diagnosed;
  return OBJECTIVES.start;
}

function answer(state, dialogue) {
  state.dialogue = dialogue;
  state.objective = objectiveFor(state);
  state.moves += 1;
  return { dialogue, objective: state.objective };
}

// Clicking the orchid with nothing selected: examine it, or open the roof
// when everything is ready, or say what is still missing.
export function examineOrOpenOrchid(state) {
  if (state.bloomed) return answer(state, DIALOGUE.orchidBloomed);
  if (!state.examinedOrchid) {
    state.examinedOrchid = true;
    return answer(state, DIALOGUE.examineOrchid);
  }
  if (!state.fertilizerApplied || !state.watered) {
    if (!state.fertilizerApplied && !state.watered) {
      return answer(state, state.hasFertilizer ? DIALOGUE.orchidHaveFertilizer : DIALOGUE.orchidNeedFertilizer);
    }
    if (!state.watered) {
      return answer(state, state.canFull ? DIALOGUE.orchidNeedWater : DIALOGUE.canEmpty);
    }
    return answer(state, DIALOGUE.waterBeforeFertilizer);
  }
  return openRoof(state);
}

// Using the fertilizer on the orchid: apply it, or say why it cannot be.
export function useFertilizerOnOrchid(state) {
  if (state.fertilizerApplied) return answer(state, DIALOGUE.fertilizerAlreadyApplied);
  if (!state.hasFertilizer) return answer(state, DIALOGUE.noFertilizerYet);
  state.fertilizerApplied = true;
  state.selectedItem = null;
  return answer(state, DIALOGUE.applyFertilizer);
}

// Using the watering can on the orchid: water it, or say what is missing.
export function useCanOnOrchid(state) {
  if (state.watered) return answer(state, DIALOGUE.waterAlreadyGiven);
  if (!state.canFull) return answer(state, DIALOGUE.canEmptyWater);
  state.watered = true;
  state.canFull = false; // the can is empty again once poured
  state.selectedItem = null;
  return answer(state, DIALOGUE.waterOrchid);
}

// The seed rack: take the liquid fertilizer, once.
export function openRack(state) {
  if (state.hasFertilizer) return answer(state, DIALOGUE.rackEmpty);
  state.hasFertilizer = true;
  return answer(state, DIALOGUE.takeFertilizer);
}

// The rain tank: fill the watering can, once, until it is poured.
export function fillAtTank(state) {
  if (state.canFull) return answer(state, DIALOGUE.canAlreadyFull);
  state.canFull = true;
  return answer(state, DIALOGUE.fillCan);
}

// The roof is opened: the room changes state, the moonlight comes in and
// the ending timeline runs. The dialogue lines for the ending are spoken in
// order by the game loop as the timeline advances.
export function openRoof(state) {
  state.bloomed = true;
  state.screen = 'ending';
  state.endingProgress = 0;
  state.selectedItem = null;
  return answer(state, DIALOGUE.orchidBloomed);
}

// One interaction, resolved the way the player meant it: a selected
// inventory item is used on the hotspot, otherwise the hotspot's own action.
export function interactWithHotspot(state, hotspotId) {
  if (state.screen !== 'playing') return null;
  const item = state.selectedItem;
  if (hotspotId === 'orchid') {
    if (item === 'fertilizer') return useFertilizerOnOrchid(state);
    if (item === 'wateringcan') return useCanOnOrchid(state);
    return examineOrOpenOrchid(state);
  }
  if (hotspotId === 'rack') {
    if (item === 'fertilizer') return answer(state, DIALOGUE.itemOnRack);
    if (item === 'wateringcan') return answer(state, DIALOGUE.itemOnRack);
    return openRack(state);
  }
  if (hotspotId === 'tank') {
    if (item === 'fertilizer') return answer(state, DIALOGUE.fertilizerOnTank);
    if (item === 'wateringcan') return fillAtTank(state);
    return fillAtTank(state);
  }
  return null;
}

// The botanist remembers what happened: clicking her repeats a line that
// fits the moment, never the same generic greeting twice in a row.
export function keeperLine(state) {
  if (state.bloomed) return DIALOGUE.endingRest;
  if (state.watered) return DIALOGUE.orchidRoofReady;
  if (state.fertilizerApplied) return DIALOGUE.orchidNeedWater;
  if (state.canFull) return DIALOGUE.canFull;
  if (state.hasFertilizer) return DIALOGUE.haveFertilizer;
  if (state.examinedOrchid) return DIALOGUE.diagnosed;
  return DIALOGUE.keeperSelf;
}

// The ending timeline speaks its lines as the roof opens: 0-35% the roof,
// 35-70% the bloom opening, 70-100% the botanist breathing out.
export function endingDialogueAt(progress) {
  if (progress < 0.35) return DIALOGUE.endingRoof;
  if (progress < 0.7) return DIALOGUE.endingBloom;
  return DIALOGUE.endingRest;
}
