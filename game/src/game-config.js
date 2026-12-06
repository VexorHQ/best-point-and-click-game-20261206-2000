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
// the player sees: a tight circle around the orchid's bud (never covering
// the flower), rectangles for the seed rack and the rain tank. The dialogue
// plate covers the canvas below y=568, so every hotspot sits above it.
export const HOTSPOT_GEOMETRY = {
  orchid: { kind: 'circle', cx: 640, cy: 196, r: 52 },
  // The rack sits a little further back now: its chart hangs higher on the
  // wall (y 196) while the shelves and table stay on the floor line, so the
  // whole rect covers chart, shelves and table.
  rack: { kind: 'rect', x: 88, y: 196, w: 320, h: 344 },
  tank: { kind: 'rect', x: 872, y: 396, w: 320, h: 140 },
};

// Where the numbered badge for each hotspot sits on the canvas. The tank
// badge straddles the tank's top edge, hanging from the brass ring drawn
// on the lid, so it never floats on the wall above the tank.
export const HOTSPOT_BADGE = {
  orchid: { x: 640, y: 66 },
  rack: { x: 120, y: 440 },
  tank: { x: 1152, y: 412 },
};

// Where the botanist stands, in canvas pixels (feet on the stone floor).
// She stands to the left of the orchid table — clear of the table panel,
// the seed rack and the window — with her boots and the woven mat fully
// above the dialogue plate. Foot x 462 leaves a clear gap to the table
// panel (left edge x 548 at the top) so she never reads as stuck to it.
export const KEEPER_FOOT = { x: 462, y: 540 };
export const KEEPER_HEIGHT = 224;

// The bloom as it opens, before and after the roof opens to the moon.
// Home is the closed bud; opened is the flower in full bloom, glowing.
export const BLOOM_HOME = { x: 640, y: 196, angle: 0 };
export const BLOOM_OPENED = { x: 640, y: 196, angle: 0 };

// Where the filled watering can stands on the floor beside the tank, once
// the player has filled it: a visible change in the room, not just the strip.
// Its base and shadow sit on the stone floor, clear of the tank's hotspot
// and fully above the dialogue plate.
export const FLOOR_CAN = { x: 812, y: 476, w: 56, h: 64 };

// Where the fertilizer granules and the water show in the orchid's pot:
// on the soil, with the pot sitting on the table below the window.
export const POT_FERTILIZER = { x: 640, y: 358 };
export const POT_WATER = { x: 640, y: 358 };

// Rain on the glass roof: how many drops, how fast they fall.
export const RAIN_DROPS = 90;
export const RAIN_SPEED = 420;

// The ending: how long the roof opening and the bloom take, in seconds.
export const ENDING_SECONDS = 4.5;

// Fixed timestep the shot presets step with, so a screenshot is the same
// render every time it is taken.
export const SHOT_DT = 1 / 60;
export const SHOT_SEED = 7;
