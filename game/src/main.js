// main.js — thin boot: find the game root, create the lighthouse game, and
// hand the help line to the title screen. All of the game lives in the
// modules this file imports.

import { createLighthouseGame, HELP_LINE } from './game-loop.js';
import { SHOT_SEED } from './game-config.js';

const root = document.getElementById('game-root');
const helpEl = document.getElementById('help-line');
if (helpEl) helpEl.textContent = HELP_LINE;

// ?seed= repaints the room with another deterministic sky (the screenshots
// use the default seed); ?shot= renders one frozen preset and stops.
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isSafeInteger(seedParam) && seedParam > 0 ? seedParam : SHOT_SEED;

createLighthouseGame(root, { seed });
