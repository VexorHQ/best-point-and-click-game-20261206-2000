// game-config.js — every number the lighthouse room is tuned with.
// One place for canvas size, hotspot geometry, timings and palette, so the
// scene, the input and the screenshots all read the same values.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const GAME_TITLE = 'Lampu Terakhir Tanjung Karang';
export const GAME_SUBTITLE = 'Mercusuar Tanjung Karang, malam badai. Lampunya padam.';

// The keeper, the ship and the room, named once so dialogue and code agree.
export const KEEPER_NAME = 'Darma';
export const KEEPER_AGE = 58;
export const SHIP_NAME = 'KM Bahari Jaya';
export const LIGHTHOUSE_NAME = 'Mercusuar Tanjung Karang';

// Warm lamp light against cold night sea: the whole palette of the game.
export const PALETTE = {
  nightTop: '#0a1830',
  nightBottom: '#1b3358',
  seaDeep: '#0d2138',
  seaLight: '#274b6d',
  moon: '#f4e8c2',
  lampWarm: '#ffb020',
  lampHot: '#ffd97a',
  brass: '#b98a3e',
  brassDark: '#7d5a24',
  wood: '#6b4a2a',
  woodDark: '#4a3018',
  woodLight: '#8a6238',
  keeperCoat: '#2c3e57',
  keeperSkin: '#c98f66',
  keeperCap: '#22303f',
  parchment: '#f3e6c8',
  ink: '#1d2733',
  danger: '#d95f43',
};

// Hotspot geometry, in canvas pixels. The clickable shape matches the shape
// the player sees: a circle for the lens, rectangles for the bench and tank.
export const HOTSPOT_GEOMETRY = {
  lamp: { kind: 'circle', cx: 640, cy: 196, r: 108 },
  workbench: { kind: 'rect', x: 88, y: 452, w: 320, h: 112 },
  tank: { kind: 'rect', x: 872, y: 440, w: 320, h: 124 },
};

// Where the numbered badge for each hotspot sits on the canvas.
export const HOTSPOT_BADGE = {
  lamp: { x: 640, y: 66 },
  workbench: { x: 120, y: 440 },
  tank: { x: 1160, y: 428 },
};

// Where the keeper stands, in canvas pixels (feet on the floorboards).
export const KEEPER_FOOT = { x: 640, y: 604 };
export const KEEPER_HEIGHT = 208;

// The ship as drawn inside the window, before and after it turns away.
// Home sits clear of the lens (its right edge is 748) so the player can see
// the ship from the first frame; turned sits clear of the rocks.
export const SHIP_HOME = { x: 830, y: 245, angle: 0 };
export const SHIP_TURNED = { x: 880, y: 232, angle: -0.21 };

// Where the filled jerrycan stands on the floor beside the tank, once the
// player has filled it: a visible change in the room, not just the strip.
export const FLOOR_CAN = { x: 828, y: 500, w: 56, h: 64 };

// Where the fitted wick coil and the poured oil show inside the lens.
export const LENS_WICK = { x: 640, y: 272 };
export const LENS_OIL = { x: 640, y: 288 };

// Rain outside the window: how many drops, how fast they fall.
export const RAIN_DROPS = 90;
export const RAIN_SPEED = 420;

// The ending: how long the beam sweep and the ship turn take, in seconds.
export const ENDING_SECONDS = 4.5;

// Fixed timestep the shot presets step with, so a screenshot is the same
// render every time it is taken.
export const SHOT_DT = 1 / 60;
export const SHOT_SEED = 7;
