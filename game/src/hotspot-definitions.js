// hotspot-definitions.js — the three usable hotspots of the lamp room. Each
// one names what it is, where it sits, what it looks like and what the cursor
// should say about it. The geometry lives in game-config.js; this file owns
// the meaning of each hotspot and the hit test the mouse uses.

import { HOTSPOT_GEOMETRY, HOTSPOT_BADGE } from './game-config.js';

export const HOTSPOT_ORDER = ['lamp', 'workbench', 'tank'];

export const HOTSPOTS = {
  lamp: {
    id: 'lamp',
    number: 1,
    name: 'Lampu utama',
    hint: 'Lensa besar yang padam, retak di satu sisi',
    geometry: HOTSPOT_GEOMETRY.lamp,
    // The brass pedestal under the lens answers as the lamp too: a player
    // clicking the pedestal means the lamp, not the wall behind it.
    extra: { kind: 'rect', x: 572, y: 300, w: 136, h: 172 },
    badge: HOTSPOT_BADGE.lamp,
    cursorVerb: 'Periksa lampu',
  },
  workbench: {
    id: 'workbench',
    number: 2,
    name: 'Meja kerja',
    hint: 'Laci terbuka sebagian, ada sumbu cadangan di dalam',
    geometry: HOTSPOT_GEOMETRY.workbench,
    badge: HOTSPOT_BADGE.workbench,
    cursorVerb: 'Buka laci',
  },
  tank: {
    id: 'tank',
    number: 3,
    name: 'Tangki minyak',
    hint: 'Keran kuningan dan jeriken di sampingnya',
    geometry: HOTSPOT_GEOMETRY.tank,
    badge: HOTSPOT_BADGE.tank,
    cursorVerb: 'Isi jeriken',
  },
};

// The keeper himself is clickable for a line of memory, but he is not a
// hotspot: no badge, no number, no puzzle effect.
export const KEEPER_CLICK = { x: 596, y: 396, w: 88, h: 208 };

// True when the canvas point (x, y) lands inside the hotspot's shape,
// counting an extra rect when the hotspot has one (the lamp's pedestal).
export function pointInHotspot(hotspot, x, y) {
  if (shapeContains(hotspot.geometry, x, y)) return true;
  return hotspot.extra ? shapeContains(hotspot.extra, x, y) : false;
}

function shapeContains(shape, x, y) {
  if (shape.kind === 'circle') {
    const dx = x - shape.cx;
    const dy = y - shape.cy;
    return dx * dx + dy * dy <= shape.r * shape.r;
  }
  return x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h;
}

// The topmost hotspot under a canvas point, or null. Lamp is checked first
// because its circle overlaps the pedestal, never the other two.
export function hotspotAt(x, y) {
  for (const id of HOTSPOT_ORDER) {
    if (pointInHotspot(HOTSPOTS[id], x, y)) return HOTSPOTS[id];
  }
  return null;
}

export function keeperAt(x, y) {
  return (
    x >= KEEPER_CLICK.x &&
    x <= KEEPER_CLICK.x + KEEPER_CLICK.w &&
    y >= KEEPER_CLICK.y &&
    y <= KEEPER_CLICK.y + KEEPER_CLICK.h
  );
}
