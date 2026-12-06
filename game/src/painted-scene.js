// painted-scene.js — the greenhouse, painted in code. A static backdrop is
// painted once (seeded, so every run paints the same room) and the living
// parts — rain on the glass, moonlight shimmer, the orchid's bloom — are
// drawn over it every frame. Moonlight through glass against leaf green and
// orchid magenta, style A (painted storybook).

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PALETTE,
  RAIN_DROPS,
  RAIN_SPEED,
  FLOOR_CAN,
  POT_FERTILIZER,
  POT_WATER,
} from './game-config.js';
import { mulberry32 } from './seeded-random.js';
import { drawWateringCanIcon } from './inventory-items.js';

const WINDOW_ARCH = { x: 360, y: 44, w: 560, h: 316 };
const ORCHID = { cx: 640, cy: 196, r: 108 };

// Rain drops on the glass, seeded once: each has an x, a y offset and a
// speed factor.
function makeRain(random) {
  const drops = [];
  for (let i = 0; i < RAIN_DROPS; i++) {
    drops.push({
      x: WINDOW_ARCH.x + random() * WINDOW_ARCH.w,
      y: random() * WINDOW_ARCH.h,
      speed: 0.7 + random() * 0.6,
      // Short, fine streaks: rain on glass reads as a sheen, not scratches.
      len: 5 + random() * 6,
    });
  }
  return drops;
}

// Stars over the garden, seeded once.
function makeStars(random) {
  const stars = [];
  for (let i = 0; i < 70; i++) {
    stars.push({
      x: WINDOW_ARCH.x + random() * WINDOW_ARCH.w,
      y: WINDOW_ARCH.y + random() * 150,
      r: 0.6 + random() * 1.4,
      a: 0.35 + random() * 0.6,
    });
  }
  return stars;
}

function paintWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#2a2118');
  g.addColorStop(0.55, '#33291c');
  g.addColorStop(1, '#241c12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Wooden beams, faint.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 40; x < CANVAS_WIDTH; x += 88) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  // Terracotta pots on a wooden wall shelf, left wall — the shelf board
  // and its two brackets carry the pots, so none of them floats.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(48, 150, 160, 10);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(48, 158, 160, 3);
  // Brackets under the shelf, bolted to the wall.
  ctx.fillStyle = '#4a2f18';
  ctx.beginPath();
  ctx.moveTo(64, 161);
  ctx.lineTo(84, 161);
  ctx.lineTo(64, 184);
  ctx.closePath();
  ctx.moveTo(172, 161);
  ctx.lineTo(192, 161);
  ctx.lineTo(192, 184);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(60, 120);
  ctx.lineTo(110, 120);
  ctx.lineTo(102, 150);
  ctx.lineTo(68, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b3520';
  ctx.fillRect(56, 112, 58, 10);
  ctx.fillStyle = '#a85c38';
  ctx.beginPath();
  ctx.moveTo(150, 120);
  ctx.lineTo(190, 120);
  ctx.lineTo(184, 150);
  ctx.lineTo(156, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b3520';
  ctx.fillRect(146, 112, 48, 10);
  // Small leaf sprigs in both pots, so they read as planted pots.
  ctx.fillStyle = PALETTE.leaf;
  for (const [lx, ly, a] of [[78, 108, -0.4], [88, 104, 0.3], [164, 108, -0.3], [174, 104, 0.4]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 5, 10, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWindowSky(ctx, stars) {
  const g = ctx.createLinearGradient(0, WINDOW_ARCH.y, 0, WINDOW_ARCH.y + WINDOW_ARCH.h);
  g.addColorStop(0, PALETTE.nightTop);
  g.addColorStop(0.7, PALETTE.nightBottom);
  g.addColorStop(1, PALETTE.gardenDeep);
  ctx.fillStyle = g;
  ctx.fillRect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  // Stars.
  for (const s of stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#e8eef7';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a halo, top right of the window.
  const mx = 862;
  const my = 92;
  const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 52);
  halo.addColorStop(0, 'rgba(244,232,194,0.55)');
  halo.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(mx, my, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,170,130,0.6)';
  ctx.beginPath();
  ctx.arc(mx - 5, my - 3, 4, 0, Math.PI * 2);
  ctx.arc(mx + 6, my + 5, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintGarden(ctx) {
  const gardenTop = 252;
  const g = ctx.createLinearGradient(0, gardenTop, 0, WINDOW_ARCH.y + WINDOW_ARCH.h);
  g.addColorStop(0, PALETTE.gardenLight);
  g.addColorStop(1, PALETTE.gardenDeep);
  ctx.fillStyle = g;
  ctx.fillRect(WINDOW_ARCH.x, gardenTop, WINDOW_ARCH.w, WINDOW_ARCH.y + WINDOW_ARCH.h - gardenTop);
  // Moonlit path through the garden.
  ctx.fillStyle = 'rgba(244,232,194,0.14)';
  for (let i = 0; i < 5; i++) {
    const w = 26 + i * 14;
    ctx.fillRect(862 - w / 2, gardenTop + 8 + i * 16, w, 5);
  }
  // Dark garden trees, left and right of the path.
  ctx.fillStyle = '#0a1f16';
  ctx.beginPath();
  ctx.moveTo(400, 360);
  ctx.lineTo(428, 286);
  ctx.lineTo(452, 320);
  ctx.lineTo(472, 296);
  ctx.lineTo(490, 360);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(884, 360);
  ctx.lineTo(906, 296);
  ctx.lineTo(928, 322);
  ctx.lineTo(946, 300);
  ctx.lineTo(962, 360);
  ctx.closePath();
  ctx.fill();
  // Fireflies over the garden.
  ctx.fillStyle = 'rgba(255,217,122,0.7)';
  for (const [fx, fy] of [[520, 300], [700, 320], [820, 290], [880, 330]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintGlassFrame(ctx) {
  // Copper frame around the glass, with mullions the orchid hides the
  // middle of.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(WINDOW_ARCH.x + 5, WINDOW_ARCH.y + 5, WINDOW_ARCH.w - 10, WINDOW_ARCH.h - 10);
  // Mullions.
  ctx.strokeStyle = 'rgba(107,74,42,0.9)';
  ctx.lineWidth = 5;
  for (const x of [500, 780]) {
    ctx.beginPath();
    ctx.moveTo(x, WINDOW_ARCH.y);
    ctx.lineTo(x, WINDOW_ARCH.y + WINDOW_ARCH.h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(WINDOW_ARCH.x, 252);
  ctx.lineTo(WINDOW_ARCH.x + WINDOW_ARCH.w, 252);
  ctx.stroke();
  // Arched top: a copper arc over the glass, with the roof vent seam.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(640, WINDOW_ARCH.y + 10, 280, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,122,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 44);
  ctx.lineTo(640, 60);
  ctx.stroke();
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 560, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#3a3226');
  g.addColorStop(1, '#241c12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, CANVAS_WIDTH, CANVAS_HEIGHT - 560);
  // Stone tiles.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 586; y < CANVAS_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  for (let x = 64; x < CANVAS_WIDTH; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  // A woven mat under the botanist.
  ctx.fillStyle = '#5a4a2e';
  ctx.beginPath();
  ctx.ellipse(640, 636, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a54';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 636, 132, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintOrchidTable(ctx) {
  // Wooden table under the orchid.
  const g = ctx.createLinearGradient(560, 300, 720, 300);
  g.addColorStop(0, PALETTE.woodDark);
  g.addColorStop(0.5, PALETTE.woodLight);
  g.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(576, 304);
  ctx.lineTo(704, 304);
  ctx.lineTo(688, 470);
  ctx.lineTo(592, 470);
  ctx.closePath();
  ctx.fill();
  // Wood grain on the front panel: faint wavy vertical fibres following
  // the panel's taper, plus two plank seams, a dark edge trim and a small
  // brass leaf inlay — the panel no longer reads as a flat slab.
  const panelEdge = (t) => [576 + t * 16, 704 - t * 16];
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 1;
  for (const f of [0.18, 0.34, 0.5, 0.66, 0.82]) {
    const [lx0, rx0] = panelEdge(0);
    const [lx1, rx1] = panelEdge(1);
    const x0 = lx0 + f * (rx0 - lx0);
    const x1 = lx1 + f * (rx1 - lx1);
    ctx.beginPath();
    ctx.moveTo(x0, 308);
    ctx.quadraticCurveTo(x0 + 4, 388, x1, 466);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,170,0.07)';
  ctx.lineWidth = 1;
  for (const f of [0.26, 0.58, 0.74]) {
    const [lx0, rx0] = panelEdge(0);
    const [lx1, rx1] = panelEdge(1);
    const x0 = lx0 + f * (rx0 - lx0);
    const x1 = lx1 + f * (rx1 - lx1);
    ctx.beginPath();
    ctx.moveTo(x0, 308);
    ctx.quadraticCurveTo(x0 - 3, 388, x1, 466);
    ctx.stroke();
  }
  // Plank seams across the panel, following the taper.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.5;
  for (const t of [0.36, 0.68]) {
    const [lx, rx] = panelEdge(t);
    ctx.beginPath();
    ctx.moveTo(lx, 308 + t * 158);
    ctx.lineTo(rx, 308 + t * 158);
    ctx.stroke();
  }
  // Dark edge trim down both sides of the panel.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(576, 304);
  ctx.lineTo(592, 470);
  ctx.moveTo(704, 304);
  ctx.lineTo(688, 470);
  ctx.stroke();
  // Small brass leaf inlay in the centre of the panel.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(640, 390, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(640, 382);
  ctx.lineTo(640, 398);
  ctx.stroke();
  // Rivets down the table front.
  ctx.fillStyle = '#3a2a16';
  for (const y of [330, 372, 414]) {
    ctx.beginPath();
    ctx.arc(600, y, 4, 0, Math.PI * 2);
    ctx.arc(680, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Table top plate.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(560, 296, 160, 12);
  // The terracotta pot.
  ctx.fillStyle = '#a85c38';
  ctx.beginPath();
  ctx.moveTo(612, 296);
  ctx.lineTo(668, 296);
  ctx.lineTo(660, 330);
  ctx.lineTo(620, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4a2e';
  ctx.fillRect(606, 290, 68, 10);
  // Soil in the pot.
  ctx.fillStyle = '#2e2114';
  ctx.beginPath();
  ctx.ellipse(640, 292, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The stem, rising from the pot to the flower head.
  ctx.strokeStyle = PALETTE.leafDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(640, 292);
  ctx.quadraticCurveTo(632, 250, 640, 216);
  ctx.stroke();
  // Leaves along the stem.
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.ellipse(622, 262, 16, 7, -0.5, 0, Math.PI * 2);
  ctx.ellipse(658, 244, 16, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // The closed bud: dull, drooping petals, the flower waiting.
  ctx.fillStyle = '#7d5a7d';
  ctx.beginPath();
  ctx.ellipse(640, 196, 26, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5e425e';
  ctx.beginPath();
  ctx.ellipse(628, 200, 12, 28, -0.3, 0, Math.PI * 2);
  ctx.ellipse(652, 200, 12, 28, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // A faint ring of unopened sepals.
  ctx.strokeStyle = 'rgba(232,238,247,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(640, 196, 34, 0, Math.PI * 2);
  ctx.stroke();
}

function paintSeedRack(ctx) {
  // Wooden shelves, raised so the fertilizer bottle reads above the
  // dialogue plate.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(88, 496, 320, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(100, 514, 16, 74);
  ctx.fillRect(380, 514, 16, 74);
  // Two shelf boards above the table.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(96, 452, 304, 10);
  ctx.fillRect(96, 408, 304, 10);
  // Seed packets on the shelves: small paper envelopes with leaf marks.
  const packets = [
    [110, 424, '#e8d9b0'], [160, 424, '#c8d8a8'], [210, 424, '#e8c8a8'],
    [260, 424, '#d8c8e8'], [310, 424, '#c8e8d8'],
    [120, 468, '#d8c8a8'], [170, 468, '#e8d9b0'], [270, 468, '#c8d8a8'],
  ];
  for (const [px, py, col] of packets) {
    ctx.fillStyle = col;
    ctx.fillRect(px, py, 34, 26);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, 34, 26);
    ctx.fillStyle = '#4a7d5a';
    ctx.beginPath();
    ctx.ellipse(px + 17, py + 13, 5, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small watering can and a trowel on the table.
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(330, 472, 44, 24);
  ctx.fillRect(368, 478, 18, 6);
  ctx.fillStyle = '#7d2e2a';
  ctx.beginPath();
  ctx.moveTo(120, 496);
  ctx.lineTo(150, 480);
  ctx.lineTo(176, 496);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa2ab';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(200, 484);
  ctx.lineTo(226, 496);
  ctx.stroke();
  // A wall chart above the rack: the orchid's yearly cycle.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(120, 392, 120, 52);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 392, 120, 52);
  ctx.strokeStyle = '#5a4a30';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(132, 432);
  ctx.quadraticCurveTo(170, 402, 210, 428);
  ctx.quadraticCurveTo(222, 436, 230, 420);
  ctx.stroke();
  ctx.fillStyle = '#5a4a30';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('SIKLUS ANGGREK', 132, 408);
  // A handwritten note pinned beside the chart: why this is the last one.
  ctx.fillStyle = '#efe3c0';
  ctx.fillRect(250, 392, 150, 30);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(250, 392, 150, 30);
  ctx.fillStyle = '#5a2e2e';
  ctx.font = 'italic 10px Georgia, serif';
  ctx.fillText('Anggrek terakhir di kota.', 256, 404);
  ctx.fillText('Yang lain mati saat kemarau.', 256, 416);
}

function paintRainTank(ctx) {
  // Rainwater tank: copper-green body.
  const g = ctx.createLinearGradient(872, 0, 1192, 0);
  g.addColorStop(0, '#2e5a44');
  g.addColorStop(0.5, '#4a7d5a');
  g.addColorStop(1, '#24503a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(892, 440, 260, 150, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(892, 440, 260, 150, 18);
  ctx.stroke();
  // Bands around the tank.
  ctx.strokeStyle = 'rgba(20,40,25,0.6)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(892, 486);
  ctx.lineTo(1152, 486);
  ctx.moveTo(892, 544);
  ctx.lineTo(1152, 544);
  ctx.stroke();
  // Water level window on the tank.
  ctx.fillStyle = 'rgba(168,216,240,0.5)';
  ctx.beginPath();
  ctx.roundRect(920, 470, 18, 90, 6);
  ctx.fill();
  // Tap at the front, with a drip tray.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1000, 590, 44, 12);
  ctx.beginPath();
  ctx.arc(1022, 606, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(990, 606, 64, 8);
  // Hose coiled on the tank's side.
  ctx.strokeStyle = '#2e2114';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(1120, 470, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1120, 470, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Water puddle on the floor.
  ctx.fillStyle = 'rgba(60,120,160,0.35)';
  ctx.beginPath();
  ctx.ellipse(1022, 622, 74, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // A rope coil on the wall above the tank.
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(1140, 408, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1140, 408, 14, 0, Math.PI * 2);
  ctx.stroke();
}

function paintHangingPlants(ctx) {
  // A hanging planter left of the glass, for the room's depth. It hangs
  // from a short ceiling beam by a brass hook ring and three pale rope
  // cords fanning to the pot's rim — the support is unmistakable, the pot
  // never reads as floating.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(300, 44, 52, 12);
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(300, 44, 52, 4);
  // Brass hook ring under the beam.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(340, 62, 6, 0, Math.PI * 2);
  ctx.stroke();
  // Three rope cords from the ring to the pot rim.
  ctx.strokeStyle = '#c8a878';
  ctx.lineWidth = 2.5;
  for (const [tx, ty] of [[326, 120], [340, 120], [354, 120]]) {
    ctx.beginPath();
    ctx.moveTo(340, 68);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(322, 120);
  ctx.lineTo(358, 120);
  ctx.lineTo(350, 150);
  ctx.lineTo(330, 150);
  ctx.closePath();
  ctx.fill();
  // Trailing leaves.
  ctx.fillStyle = PALETTE.leaf;
  for (const [lx, ly, a] of [[330, 152, -0.4], [340, 158, 0.3], [350, 152, 0.5]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 14, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Paint the whole static room once. Returns the backdrop canvas plus the
// seeded rain and star lists the live layer needs.
// Paper grain + faint brush strokes over the whole room, so the painted
// storybook texture is consistent from wall to floor, and a soft vignette
// that keeps the night mood without swallowing the centre of the room.
function paintPaperTexture(ctx, seed) {
  const random = mulberry32(seed + 99);
  ctx.save();
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(243,230,200,${0.015 + random() * 0.03})`;
    ctx.fillRect(random() * CANVAS_WIDTH, random() * CANVAS_HEIGHT, 1.6, 1.6);
  }
  ctx.strokeStyle = 'rgba(243,230,200,0.03)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 26; i++) {
    const x = random() * CANVAS_WIDTH;
    const y = random() * CANVAS_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 40 + random() * 60, y + (random() - 0.5) * 24, x + 120 + random() * 80, y + (random() - 0.5) * 40);
    ctx.stroke();
  }
  ctx.restore();
}

function paintVignette(ctx) {
  const g = ctx.createRadialGradient(640, 330, 260, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.75, 'rgba(0,0,0,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

export function createPaintedBackdrop(seed) {
  const random = mulberry32(seed);
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  const stars = makeStars(random);
  const rain = makeRain(random);

  paintWall(ctx);
  paintWindowSky(ctx, stars);
  paintGarden(ctx);
  paintGlassFrame(ctx);
  paintFloor(ctx);
  paintOrchidTable(ctx);
  paintSeedRack(ctx);
  paintRainTank(ctx);
  paintHangingPlants(ctx);
  paintPaperTexture(ctx, seed);
  paintVignette(ctx);

  return { canvas, rain, stars };
}

// The fertilizer bottle on the seed rack, drawn live so taking it is
// visible the moment it happens.
export function drawShelfFertilizer(ctx, hasFertilizer) {
  if (hasFertilizer) return;
  ctx.save();
  // Green bottle with a cap and a cream label, on the middle shelf.
  ctx.fillStyle = '#2c5a44';
  ctx.fillRect(229, 446, 12, 8);
  ctx.fillStyle = '#4a7d3a';
  ctx.strokeStyle = '#2c5a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(223, 454, 24, 40, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(226, 468, 18, 12);
  ctx.fillStyle = '#4a7d3a';
  ctx.beginPath();
  ctx.ellipse(235, 474, 4, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The filled watering can standing on the floor beside the tank: the
// mid-game state, visible in the room itself. Drawn with the same icon the
// inventory strip uses, so the two always agree.
export function drawFloorWateringCan(ctx, canFull) {
  if (!canFull) return;
  drawWateringCanIcon(ctx, FLOOR_CAN.x, FLOOR_CAN.y, FLOOR_CAN.w, FLOOR_CAN.h, true);
  // A soft shadow under the can so it sits on the stone floor.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(FLOOR_CAN.x + FLOOR_CAN.w / 2, FLOOR_CAN.y + FLOOR_CAN.h - 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The fertilizer granules and the water, seen in the orchid's pot: the
// late-game state. Brown granules on the soil once fertilized, and a blue
// sheen once watered.
export function drawOrchidFertilizerAndWater(ctx, fertilizerApplied, watered) {
  if (!fertilizerApplied && !watered) return;
  ctx.save();
  if (watered) {
    ctx.fillStyle = 'rgba(80,140,200,0.55)';
    ctx.beginPath();
    ctx.ellipse(POT_WATER.x, POT_WATER.y, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(168,216,240,0.6)';
    ctx.beginPath();
    ctx.ellipse(POT_WATER.x, POT_WATER.y - 2, 20, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (fertilizerApplied) {
    ctx.fillStyle = '#8a6b3a';
    for (const [gx, gy] of [[624, 300], [636, 306], [650, 300], [644, 310], [630, 312]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The bloom itself, drawn live: petals open with the ending progress, from
// a closed bud at 0 to a full glowing flower at 1.
export function drawBloom(ctx, endingProgress) {
  if (endingProgress <= 0) return;
  const p = endingProgress;
  ctx.save();
  ctx.translate(ORCHID.cx, ORCHID.cy);
  // Glow behind the petals.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 90);
  glow.addColorStop(0, `rgba(232,168,240,${0.55 * p})`);
  glow.addColorStop(1, 'rgba(232,168,240,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.fill();
  // Five petals, opening outward as progress grows.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const dist = 12 + 34 * p;
    const len = 20 + 34 * p;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -dist);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.orchid : PALETTE.orchidDeep;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -len / 2 + 4);
    ctx.lineTo(0, len / 2 - 4);
    ctx.stroke();
    ctx.restore();
  }
  // Golden centre.
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(0, 0, 7 + 3 * p, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a2e';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sparkles bursting off the opening petals at full bloom.
  if (p > 0.6) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + p;
      const r = 46 + 26 * p;
      ctx.strokeStyle = `rgba(255,217,122,${0.7 * p})`;
      ctx.lineWidth = 1.5;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx + 4, sy);
      ctx.moveTo(sx, sy - 4);
      ctx.lineTo(sx, sy + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// A soft moonbeam from the moon down to the orchid, so the flower is the
// room's focal point even before it blooms; a faint halo hugs the closed
// bud so it never sinks into the night.
export function drawMoonbeam(ctx, timeSeconds, bloomed) {
  if (bloomed) return;
  const breathe = 0.9 + 0.1 * Math.sin(timeSeconds * 0.8);
  ctx.save();
  const beam = ctx.createLinearGradient(862, 92, 640, 300);
  beam.addColorStop(0, `rgba(244,232,194,${0.16 * breathe})`);
  beam.addColorStop(0.6, `rgba(244,232,194,${0.07 * breathe})`);
  beam.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(836, 76);
  ctx.lineTo(888, 76);
  ctx.lineTo(700, 300);
  ctx.lineTo(580, 300);
  ctx.closePath();
  ctx.fill();
  const halo = ctx.createRadialGradient(640, 196, 6, 640, 196, 84);
  halo.addColorStop(0, `rgba(232,168,240,${0.22 * breathe})`);
  halo.addColorStop(1, 'rgba(232,168,240,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(640, 196, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The visible payoff of caring: once fertilized or watered, the leaves
// stand upright and brighter, and soft sparkles drift around the pot — the
// player sees the action worked without reading a line of text.
export function drawOrchidCare(ctx, fertilizerApplied, watered, timeSeconds) {
  if (!fertilizerApplied && !watered) return;
  ctx.save();
  // Upright, brighter leaves over the drooping ones in the backdrop.
  ctx.fillStyle = '#6fae7d';
  ctx.beginPath();
  ctx.ellipse(618, 252, 7, 18, -0.35, 0, Math.PI * 2);
  ctx.ellipse(662, 236, 7, 18, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8cc79a';
  ctx.beginPath();
  ctx.ellipse(640, 240, 6, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling sparkles around the pot and stem.
  for (let i = 0; i < 7; i++) {
    const a = timeSeconds * 1.4 + i * 2.4;
    const sx = 640 + Math.cos(a) * (34 + (i % 3) * 14);
    const sy = 268 - (i % 4) * 16 + Math.sin(a * 0.7) * 4;
    const alpha = 0.35 + 0.35 * Math.sin(timeSeconds * 2.2 + i * 1.9);
    ctx.strokeStyle = `rgba(255,217,122,${Math.max(0, alpha)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy);
    ctx.lineTo(sx + 4, sy);
    ctx.moveTo(sx, sy - 4);
    ctx.lineTo(sx, sy + 4);
    ctx.stroke();
  }
  ctx.restore();
}

// Rain on the glass, falling diagonally, wrapping around.
export function drawRain(ctx, rain, timeSeconds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,220,245,0.22)';
  ctx.lineWidth = 1;
  ctx.fillStyle = 'rgba(200,220,245,0.28)';
  for (const d of rain) {
    const y = WINDOW_ARCH.y + ((d.y + timeSeconds * RAIN_SPEED * d.speed) % WINDOW_ARCH.h);
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 3, y + d.len);
    ctx.stroke();
    // A fine bead where the drop ends, so the rain reads as droplets
    // on glass rather than bare scratches.
    ctx.beginPath();
    ctx.arc(d.x - 3, y + d.len, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Pale moonlight shimmer over the garden, breathing slowly.
export function drawMoonShimmer(ctx, timeSeconds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, 252, WINDOW_ARCH.w, WINDOW_ARCH.h - 208);
  ctx.clip();
  ctx.strokeStyle = `rgba(220,235,250,${0.1 + 0.06 * Math.sin(timeSeconds * 0.9)})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 268 + i * 20;
    const w = 90 + 40 * Math.sin(timeSeconds * 0.7 + i * 1.7);
    ctx.beginPath();
    ctx.moveTo(640 - w, y);
    ctx.lineTo(640 + w, y);
    ctx.stroke();
  }
  ctx.restore();
}

// The bloom light: a moonbeam through the opened roof and the orchid's own
// glow spilling across the floor. Progress opens the roof vent.
export function drawBloomLight(ctx, bloomed, timeSeconds, progress) {
  if (!bloomed) return;
  const flicker = 0.88 + 0.07 * Math.sin(timeSeconds * 7.3) + 0.05 * Math.sin(timeSeconds * 13.1);
  // Glow around the flower.
  const glow = ctx.createRadialGradient(ORCHID.cx, ORCHID.cy, 8, ORCHID.cx, ORCHID.cy, ORCHID.r + 30);
  glow.addColorStop(0, `rgba(232,168,240,${0.9 * flicker})`);
  glow.addColorStop(0.55, `rgba(200,109,215,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(200,109,215,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ORCHID.cx, ORCHID.cy, ORCHID.r + 30, 0, Math.PI * 2);
  ctx.fill();
  // The moonbeam, clipped to the glass so it reads as light coming in
  // through the opened roof.
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.clip();
  const beamAngle = -Math.PI / 2 + 0.3 * progress;
  const beam = ctx.createLinearGradient(
    ORCHID.cx, ORCHID.cy,
    ORCHID.cx + Math.cos(beamAngle) * 560, ORCHID.cy + Math.sin(beamAngle) * 560,
  );
  beam.addColorStop(0, `rgba(244,232,194,${0.5 * flicker})`);
  beam.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(ORCHID.cx, ORCHID.cy);
  ctx.arc(ORCHID.cx, ORCHID.cy, 560, beamAngle - 0.13, beamAngle + 0.13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Expanding rings of light as the bloom opens: the dark room turns
  // bright, so the ending reads as a transformation, not just a flower.
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ringR = 40 + progress * 320 + i * 46;
    const ringA = Math.max(0, (1 - progress) * 0.55 - i * 0.14) * flicker;
    ctx.strokeStyle = `rgba(244,232,194,${ringA})`;
    ctx.lineWidth = 3 - i * 0.7;
    ctx.beginPath();
    ctx.arc(ORCHID.cx, ORCHID.cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Soft magenta spill on the stone floor, wider now that the room is lit.
  const spill = ctx.createRadialGradient(640, 600, 10, 640, 600, 340);
  spill.addColorStop(0, `rgba(200,109,215,${0.22 * flicker})`);
  spill.addColorStop(1, 'rgba(200,109,215,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(300, 470, 680, 250);
  // A warm wash over the whole room at full bloom: dark to light.
  const wash = ctx.createRadialGradient(640, 300, 60, 640, 360, 720);
  wash.addColorStop(0, `rgba(244,232,194,${0.14 * progress * flicker})`);
  wash.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

// A soft pulsing outline around the focused or hovered hotspot, so the
// player always sees what the cursor and the keyboard are pointing at.
export function drawHotspotPulse(ctx, hotspot, timeSeconds, strong) {
  const g = hotspot.geometry;
  const alpha = strong ? 0.85 : 0.45 + 0.2 * Math.sin(timeSeconds * 3);
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,122,${alpha})`;
  ctx.lineWidth = strong ? 4 : 3;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -timeSeconds * 24;
  if (g.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.r + 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(g.x - 8, g.y - 8, g.w + 16, g.h + 16, 10);
    ctx.stroke();
  }
  ctx.restore();
}
