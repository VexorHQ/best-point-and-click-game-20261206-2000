// game-config.js — every number the greenhouse is tuned with.
// One place for canvas size, hotspot geometry, timings and palette, so the
// scene, the input and the screenshots all read the same values.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const GAME_TITLE = 'Bunga Terakhir Rumah Kaca';
export const GAME_SUBTITLE = 'Rumah kaca tua di tepi kota. Anggrek langka itu cuma mekar sekali setahun — malam ini.';

// The botanist, the orchid and the greenhouse, named once so dialogue and
// code agree.
export const KEEPER_NAME = 'Laras';
export const KEEPER_AGE = 27;
export const ORCHID_NAME = 'Anggrek Bulan';
export const GREENHOUSE_NAME = 'Rumah Kaca Tepi Kota';

// Moonlight through glass against warm lamplight and leaf green: the whole
// palette of the game.
export const PALETTE = {
  nightTop: '#0d1f2b',
  nightBottom: '#1d3a2f',
  gardenDeep: '#0e241c',
  gardenLight: '#2c5a44',
  moon: '#f4e8c2',
  lampWarm: '#ffb020',
  lampHot: '#ffd97a',
  brass: '#a8875a',
  brassDark: '#6b4a2a',
  wood: '#6b4a2a',
  woodDark: '#4a3018',
  woodLight: '#8a6238',
  leaf: '#4a7d5a',
  leafDark: '#2c5a44',
  leafLight: '#7fb069',
  orchid: '#c86dd7',
  orchidDeep: '#8a3d9e',
  orchidGlow: '#e8a8f0',
  keeperCoat: '#2c5a44',
  keeperSkin: '#d9a583',
  keeperCap: '#3a2a16',
  parchment: '#f3e6c8',
  ink: '#1d2733',
  danger: '#d95f43',
};

// Hotspot geometry, in canvas pixels. The clickable shape matches the shape
// the player sees: a circle for the orchid on its table, rectangles for the
// seed rack and the rain tank.
export const HOTSPOT_GEOMETRY = {
  orchid: { kind: 'circle', cx: 640, cy: 196, r: 108 },
  rack: { kind: 'rect', x: 88, y: 452, w: 320, h: 112 },
  tank: { kind: 'rect', x: 872, y: 440, w: 320, h: 124 },
};

// Where the numbered badge for each hotspot sits on the canvas.
export const HOTSPOT_BADGE = {
  orchid: { x: 640, y: 66 },
  rack: { x: 120, y: 440 },
  tank: { x: 1160, y: 428 },
};

// Where the botanist stands, in canvas pixels (feet on the stone floor).
export const KEEPER_FOOT = { x: 640, y: 604 };
export const KEEPER_HEIGHT = 208;

// The bloom as it opens, before and after the roof opens to the moon.
// Home is the closed bud; opened is the flower in full bloom, glowing.
export const BLOOM_HOME = { x: 640, y: 196, angle: 0 };
export const BLOOM_OPENED = { x: 640, y: 196, angle: 0 };

// Where the filled watering can stands on the floor beside the tank, once
// the player has filled it: a visible change in the room, not just the strip.
export const FLOOR_CAN = { x: 828, y: 500, w: 56, h: 64 };

// Where the fertilizer granules and the water show in the orchid's pot.
export const POT_FERTILIZER = { x: 640, y: 304 };
export const POT_WATER = { x: 640, y: 304 };

// Rain on the glass roof: how many drops, how fast they fall.
export const RAIN_DROPS = 90;
export const RAIN_SPEED = 420;

// The ending: how long the roof opening and the bloom take, in seconds.
export const ENDING_SECONDS = 4.5;

// Fixed timestep the shot presets step with, so a screenshot is the same
// render every time it is taken.
export const SHOT_DT = 1 / 60;
export const SHOT_SEED = 7;
