// hotspot-definitions.js — the three usable hotspots of the greenhouse. Each
// one names what it is, where it sits, what it looks like and what the cursor
// should say about it. The geometry lives in game-config.js; this file owns
// the meaning of each hotspot and the hit test the mouse uses.

import { HOTSPOT_GEOMETRY, HOTSPOT_BADGE } from './game-config.js';

export const HOTSPOT_ORDER = ['orchid', 'rack', 'tank'];

export const HOTSPOTS = {
  orchid: {
    id: 'orchid',
    number: 1,
    name: 'Anggrek langka',
    hint: 'Kelopak mulai menutup, tanah kering di potnya',
    geometry: HOTSPOT_GEOMETRY.orchid,
    // The table under the orchid answers as the orchid too: a player
    // clicking the table means the flower, not the wall behind it. The
    // rect covers the table top plate and panel, pot rim included.
    extra: { kind: 'rect', x: 540, y: 356, w: 200, h: 160 },
    badge: HOTSPOT_BADGE.orchid,
    cursorVerb: 'Periksa anggrek',
  },
  rack: {
    id: 'rack',
    number: 2,
    name: 'Rak benih',
    hint: 'Botol pupuk cair tersisa satu di rak',
    geometry: HOTSPOT_GEOMETRY.rack,
    badge: HOTSPOT_BADGE.rack,
    cursorVerb: 'Ambil pupuk',
  },
  tank: {
    id: 'tank',
    number: 3,
    name: 'Tangki air hujan',
    hint: 'Keran kuningan dan gulungan tali tambang',
    geometry: HOTSPOT_GEOMETRY.tank,
    badge: HOTSPOT_BADGE.tank,
    cursorVerb: 'Isi kaleng',
  },
};

// The botanist herself is clickable for a line of memory, but she is not a
// hotspot: no sparkle, no number, no puzzle effect.
export const KEEPER_CLICK = { x: 442, y: 316, w: 96, h: 224 };

// True when the canvas point (x, y) lands inside the hotspot's shape,
// counting an extra rect when the hotspot has one (the orchid's table).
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

// The topmost hotspot under a canvas point, or null. Orchid is checked first
// because its circle overlaps the table, never the other two.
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
