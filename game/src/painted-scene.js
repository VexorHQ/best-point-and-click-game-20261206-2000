// painted-scene.js — the greenhouse, painted in code. A static backdrop is
// painted once (seeded, so every run paints the same room) and the living
// parts — rain on the glass, moonlight shimmer, the orchid's bloom — are
// drawn over it every frame. Moonlight through glass against leaf green and
// orchid magenta, style A (painted storybook).
//
// One light rules the room: the moon sits at the upper right of the window,
// so every rim light, beam, pool of light and cast shadow in this file falls
// away from it, toward the lower left — character, table, rack and tank all
// lit by the same moon, finished by a single unifying light layer drawn over
// the whole scene (drawLightLayer).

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
const ORCHID = { cx: 640, cy: 296, r: 108 };

// Rain drops on the glass, seeded once: each has an x, a y offset, a speed
// factor, its own faintness and its own width — so the rain varies in
// intensity across the glass instead of falling as one uniform scratch.
function makeRain(random) {
  const drops = [];
  for (let i = 0; i < RAIN_DROPS; i++) {
    drops.push({
      x: WINDOW_ARCH.x + random() * WINDOW_ARCH.w,
      y: random() * WINDOW_ARCH.h,
      speed: 0.7 + random() * 0.6,
      // Short, fine streaks: rain on glass reads as a sheen, not scratches.
      len: 5 + random() * 6,
      // Most drops faint, a few heavy and bright: varied intensity.
      a: random() < 0.18 ? 0.42 + random() * 0.2 : 0.1 + random() * 0.18,
      w: random() < 0.18 ? 2 : 1,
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
  // Wispy clouds drifting past the moon and across the lower sky, so the
  // window is never a flat empty field: soft pale bands, darker where they
  // cross the moon's halo.
  ctx.fillStyle = 'rgba(200,215,235,0.09)';
  ctx.beginPath();
  ctx.ellipse(700, 78, 120, 12, -0.08, 0, Math.PI * 2);
  ctx.ellipse(560, 130, 90, 9, 0.06, 0, Math.PI * 2);
  ctx.ellipse(830, 170, 110, 10, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,30,45,0.35)';
  ctx.beginPath();
  ctx.ellipse(836, 84, 46, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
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
  // Layered mountains, far ridge first: smooth peaks with a moonlit top
  // edge, so the range reads as distance, not flat triangles.
  const far = ctx.createLinearGradient(0, 282, 0, 360);
  far.addColorStop(0, '#2e5a44');
  far.addColorStop(1, '#16301f');
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(360, 360);
  ctx.lineTo(360, 322);
  ctx.quadraticCurveTo(400, 296, 440, 308);
  ctx.quadraticCurveTo(480, 288, 530, 302);
  ctx.quadraticCurveTo(580, 282, 630, 300);
  ctx.quadraticCurveTo(680, 290, 730, 304);
  ctx.quadraticCurveTo(780, 284, 830, 300);
  ctx.quadraticCurveTo(870, 292, 920, 312);
  ctx.lineTo(920, 360);
  ctx.closePath();
  ctx.fill();
  // Moonlit edge along the far ridge.
  ctx.strokeStyle = 'rgba(244,232,194,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, 322);
  ctx.quadraticCurveTo(400, 296, 440, 308);
  ctx.quadraticCurveTo(480, 288, 530, 302);
  ctx.quadraticCurveTo(580, 282, 630, 300);
  ctx.quadraticCurveTo(680, 290, 730, 304);
  ctx.quadraticCurveTo(780, 284, 830, 300);
  ctx.quadraticCurveTo(870, 292, 920, 312);
  ctx.stroke();
  // Near ridge, darker and lower, in front of the far one.
  ctx.fillStyle = '#0d2118';
  ctx.beginPath();
  ctx.moveTo(360, 360);
  ctx.lineTo(360, 340);
  ctx.quadraticCurveTo(420, 322, 480, 334);
  ctx.quadraticCurveTo(540, 318, 600, 332);
  ctx.quadraticCurveTo(660, 320, 720, 334);
  ctx.quadraticCurveTo(800, 322, 860, 336);
  ctx.quadraticCurveTo(900, 328, 920, 338);
  ctx.lineTo(920, 360);
  ctx.closePath();
  ctx.fill();
  // Pine silhouettes at the foot of the near ridge, layered branches with
  // a faint moonlit left edge — trees, not bare triangles.
  for (const [px, py, ph] of [[428, 356, 30], [508, 352, 24], [600, 356, 20], [760, 354, 26], [878, 354, 28]]) {
    ctx.fillStyle = '#081a12';
    ctx.beginPath();
    ctx.moveTo(px, py - ph);
    ctx.lineTo(px - ph * 0.42, py - ph * 0.45);
    ctx.lineTo(px + ph * 0.42, py - ph * 0.45);
    ctx.closePath();
    ctx.moveTo(px, py - ph * 0.72);
    ctx.lineTo(px - ph * 0.32, py - ph * 0.22);
    ctx.lineTo(px + ph * 0.32, py - ph * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 1.5, py - ph * 0.22, 3, ph * 0.22);
    ctx.strokeStyle = 'rgba(244,232,194,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px - 1, py - ph);
    ctx.lineTo(px - ph * 0.4, py - ph * 0.46);
    ctx.stroke();
  }
  // Two cottages on the far bank, their windows warm against the night:
  // the view through the glass is a place, not an empty backdrop.
  for (const [cx, cy, cw] of [[452, 342, 34], [812, 346, 28]]) {
    ctx.fillStyle = '#0a1a12';
    ctx.fillRect(cx, cy, cw, 360 - cy);
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy);
    ctx.lineTo(cx + cw / 2, cy - 10);
    ctx.lineTo(cx + cw + 3, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,0.85)';
    ctx.fillRect(cx + 5, cy + 5, 5, 6);
    ctx.fillRect(cx + cw - 10, cy + 5, 5, 6);
    ctx.fillStyle = 'rgba(255,217,122,0.4)';
    ctx.fillRect(cx + 5, cy + 12, 5, 2);
    ctx.fillRect(cx + cw - 10, cy + 12, 5, 2);
  }
  // A still pond at the foot of the garden, catching the moon: a dark
  // ellipse with a pale glint where the moonlight lands on the water.
  ctx.fillStyle = 'rgba(18,40,58,0.9)';
  ctx.beginPath();
  ctx.ellipse(700, 354, 48, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,232,194,0.35)';
  ctx.beginPath();
  ctx.ellipse(706, 353, 16, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // A soft pool of moonlight on the garden ground, under the moon — a
  // glow, not steps: the old stacked bars read as a floating staircase.
  const pool = ctx.createRadialGradient(840, 344, 6, 840, 344, 120);
  pool.addColorStop(0, 'rgba(244,232,194,0.12)');
  pool.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(840, 344, 120, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Low fog drifting over the garden: three pale bands that soften
  // the far ridge and push the cottages and pines into depth.
  for (const [fx, fy, fw, fh, fa] of [
    [560, 318, 200, 10, 0.10], [780, 332, 260, 12, 0.12], [640, 348, 300, 14, 0.09],
  ]) {
    ctx.fillStyle = `rgba(200,220,235,${fa})`;
    ctx.beginPath();
    ctx.ellipse(fx, fy, fw, fh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Two more mid-ground pines, half-lost in the fog.
  ctx.fillStyle = '#122e22';
  for (const [px, py, ph] of [[660, 354, 18], [700, 356, 15]]) {
    ctx.beginPath();
    ctx.moveTo(px, py - ph);
    ctx.lineTo(px - ph * 0.42, py - ph * 0.45);
    ctx.lineTo(px + ph * 0.42, py - ph * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 1.5, py - ph * 0.22, 3, ph * 0.22);
  }
  // Fireflies over the garden.
  ctx.fillStyle = 'rgba(255,217,122,0.7)';
  for (const [fx, fy] of [[520, 330], [700, 342], [820, 322], [880, 344]]) {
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
  // Windowsill: a ledge under the glass that separates the window from
  // the wall below, so the orchid table reads as standing in front of
  // the wall, not glued to the glass.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(348, 360, 584, 10);
  ctx.fillStyle = 'rgba(255,220,170,0.25)';
  ctx.fillRect(348, 360, 584, 2);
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

function paintFloor(ctx, random) {
  // A worn wooden plank floor, not bare stone: the wall/floor junction is
  // a clear horizontal line, and the whole band down to the dialogue plate
  // (568) stays visible, so every object's feet and contact shadow can be
  // seen. The planks run left-right in three boards, with grain, knots,
  // dust, and a pale wash of moonlight reflected under the window.
  const floorTop = 520;
  const g = ctx.createLinearGradient(0, floorTop, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#4a3823');
  g.addColorStop(1, '#2e2114');
  ctx.fillStyle = g;
  ctx.fillRect(0, floorTop, CANVAS_WIDTH, CANVAS_HEIGHT - floorTop);
  // Ambient occlusion where the wall meets the floor: a dark band that
  // grounds the whole room, deepest behind the furniture.
  const ao = ctx.createLinearGradient(0, floorTop, 0, floorTop + 16);
  ao.addColorStop(0, 'rgba(0,0,0,0.55)');
  ao.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, floorTop, CANVAS_WIDTH, 16);
  // Deeper occlusion pockets behind the rack, the table and the tank.
  for (const [cx, rx] of [[248, 190], [640, 140], [1022, 160]]) {
    const pocket = ctx.createRadialGradient(cx, floorTop + 4, 4, cx, floorTop + 4, rx);
    pocket.addColorStop(0, 'rgba(0,0,0,0.4)');
    pocket.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pocket;
    ctx.beginPath();
    ctx.ellipse(cx, floorTop + 6, rx, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wall/floor junction: a pale edge over a dark seam, unmistakable.
  ctx.fillStyle = 'rgba(232,220,190,0.28)';
  ctx.fillRect(0, floorTop, CANVAS_WIDTH, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, floorTop + 3, CANVAS_WIDTH, 2);
  // Plank seams: three boards, staggered vertical joints.
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (const y of [536, 552]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const row = i % 3;
    const y0 = 520 + row * 16;
    const x = 90 + i * 140 + (row === 1 ? 70 : 0);
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y0 + 16);
    ctx.stroke();
  }
  // Wood grain: faint wavy fibres along each board, light and dark.
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    const y = 524 + random() * 42;
    const x = random() * 1200;
    const len = 60 + random() * 120;
    ctx.strokeStyle = random() < 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,220,170,0.07)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y + (random() - 0.5) * 4, x + len, y + (random() - 0.5) * 3);
    ctx.stroke();
  }
  // Knots: two dark rings in the wood.
  for (const [kx, ky] of [[180, 544], [1080, 530]]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 7, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx, ky, 3, 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Dust motes settled on the boards.
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(243,230,200,${0.04 + random() * 0.09})`;
    ctx.fillRect(random() * CANVAS_WIDTH, 522 + random() * 44, 1.8, 1.8);
  }
  // Rain and moonlight reflected on the floor under the window: a soft
  // pale pool, with a few upright streaks where the wet boards catch the
  // moon.
  const sheen = ctx.createRadialGradient(640, 548, 6, 640, 548, 210);
  sheen.addColorStop(0, 'rgba(220,235,250,0.13)');
  sheen.addColorStop(1, 'rgba(220,235,250,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.ellipse(640, 548, 210, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,235,250,0.07)';
  for (const sx of [560, 620, 690, 750]) {
    ctx.fillRect(sx, 528, 3, 34);
  }
}

function paintOrchidTable(ctx) {
  // Wooden table under the orchid, standing on the stone floor below the
  // window: the top plate sits just under the windowsill, so the pot
  // clearly stands on the table in front of the wall, never on the glass.
  // The table stands a little forward now — wider plate and panel, lower
  // foot, and a much heavier contact shadow — while the seed rack behind
  // it sits higher and dimmer, so the room reads in depth, not flat.
  const g = ctx.createLinearGradient(548, 376, 732, 376);
  g.addColorStop(0, PALETTE.woodDark);
  g.addColorStop(0.5, PALETTE.woodLight);
  g.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(548, 376);
  ctx.lineTo(732, 376);
  ctx.lineTo(720, 522);
  ctx.lineTo(560, 522);
  ctx.closePath();
  ctx.fill();
  // Wood grain on the front panel: faint wavy vertical fibres following
  // the panel's taper, plus two plank seams, a dark edge trim and a small
  // brass leaf inlay — the panel no longer reads as a flat slab.
  const panelEdge = (t) => [548 + t * 12, 732 - t * 12];
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 1;
  for (const f of [0.18, 0.34, 0.5, 0.66, 0.82]) {
    const [lx0, rx0] = panelEdge(0);
    const [lx1, rx1] = panelEdge(1);
    const x0 = lx0 + f * (rx0 - lx0);
    const x1 = lx1 + f * (rx1 - lx1);
    ctx.beginPath();
    ctx.moveTo(x0, 380);
    ctx.quadraticCurveTo(x0 + 4, 448, x1, 518);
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
    ctx.moveTo(x0, 380);
    ctx.quadraticCurveTo(x0 - 3, 448, x1, 518);
    ctx.stroke();
  }
  // Plank seams across the panel, following the taper.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.5;
  for (const t of [0.36, 0.68]) {
    const [lx, rx] = panelEdge(t);
    ctx.beginPath();
    ctx.moveTo(lx, 376 + t * 146);
    ctx.lineTo(rx, 376 + t * 146);
    ctx.stroke();
  }
  // Dark edge trim down both sides of the panel.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(548, 376);
  ctx.lineTo(560, 522);
  ctx.moveTo(732, 376);
  ctx.lineTo(720, 522);
  ctx.stroke();
  // Small brass leaf inlay in the centre of the panel.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(640, 446, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(640, 438);
  ctx.lineTo(640, 454);
  ctx.stroke();
  // Rivets down the table front.
  ctx.fillStyle = '#3a2a16';
  for (const y of [398, 434, 470]) {
    ctx.beginPath();
    ctx.arc(596, y, 4, 0, Math.PI * 2);
    ctx.arc(684, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Contact shadow where the table meets the floor: thick and dark, so
  // the table truly stands on the boards, plus a tight occlusion strip
  // right under its foot.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(640, 524, 108, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(640, 520, 78, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Table top plate, with a pale top edge so the surface reads as a
  // surface, not a line.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(528, 364, 224, 12);
  ctx.fillStyle = 'rgba(255,220,170,0.18)';
  ctx.fillRect(528, 364, 224, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(528, 376, 224, 3);
  // Soft shadow of the pot on the tabletop, so the pot sits on the wood.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(640, 366, 48, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The terracotta pot, rim on the tabletop, body in front of the panel.
  ctx.fillStyle = '#a85c38';
  ctx.beginPath();
  ctx.moveTo(612, 366);
  ctx.lineTo(668, 366);
  ctx.lineTo(660, 400);
  ctx.lineTo(620, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4a2e';
  ctx.fillRect(606, 356, 68, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(606, 356, 68, 3);
  // Soil in the pot.
  ctx.fillStyle = '#2e2114';
  ctx.beginPath();
  ctx.ellipse(640, 358, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The stem, rising from the pot to the flower head. It starts below the
  // window, so only the stem — never the pot — stands against the glass.
  ctx.strokeStyle = PALETTE.leafDark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 358);
  ctx.quadraticCurveTo(634, 342, 640, 322);
  ctx.stroke();
  // Pale highlight down the stem's moon side, so it reads as a stalk.
  ctx.strokeStyle = 'rgba(127,176,105,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(643, 356);
  ctx.quadraticCurveTo(638, 342, 643, 324);
  ctx.stroke();
  // Leaves along the short stem, hugging the pot.
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.ellipse(616, 340, 18, 8, -0.5, 0, Math.PI * 2);
  ctx.ellipse(664, 332, 18, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // The closed bud: dull, drooping petals, the flower waiting.
  ctx.fillStyle = '#7d5a7d';
  ctx.beginPath();
  ctx.ellipse(640, 296, 26, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5e425e';
  ctx.beginPath();
  ctx.ellipse(628, 300, 12, 28, -0.3, 0, Math.PI * 2);
  ctx.ellipse(652, 300, 12, 28, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // A faint ring of unopened sepals.
  ctx.strokeStyle = 'rgba(232,238,247,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(640, 296, 34, 0, Math.PI * 2);
  ctx.stroke();
}

function paintSeedRack(ctx) {
  // Wooden rack on the left wall, standing on the stone floor: table
  // board, two shelf boards above it, legs down to the floor line — every
  // board and leg fully above the dialogue plate. The rack sits a little
  // further back than the orchid table: its shelves and table are raised
  // 8 px and its wood is dimmed by a cool wash, so the table reads closer
  // and the rack reads deeper, breaking the flat symmetry.
  // Ambient occlusion on the wall behind the rack, so it hangs in the
  // room instead of pasted on the wall.
  const rackAo = ctx.createRadialGradient(248, 360, 20, 248, 360, 230);
  rackAo.addColorStop(0, 'rgba(0,0,0,0.22)');
  rackAo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rackAo;
  ctx.fillRect(76, 190, 344, 352);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(88, 462, 320, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(100, 480, 16, 60);
  ctx.fillRect(380, 480, 16, 60);
  // Contact shadow under the rack legs.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(248, 542, 150, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Two shelf boards above the table.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(96, 416, 304, 10);
  ctx.fillRect(96, 370, 304, 10);
  // Seed packets on the shelves: small paper envelopes with leaf marks.
  // Top row sits on the top board, middle row on the middle board — no
  // packet is cut off or hidden behind another board.
  const packets = [
    [110, 344, '#e8d9b0'], [160, 344, '#c8d8a8'], [210, 344, '#e8c8a8'],
    [260, 344, '#d8c8e8'], [310, 344, '#c8e8d8'],
    [120, 390, '#d8c8a8'], [170, 390, '#e8d9b0'], [270, 390, '#c8d8a8'],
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
  // Two stacked books on the left of the table, a small grey watering
  // can on the right, and a trowel between them — each one a whole,
  // readable object, none of them a stray triangle or box.
  ctx.fillStyle = '#7d2e2a';
  ctx.fillRect(112, 448, 62, 14);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(116, 452, 54, 6);
  ctx.fillStyle = '#2c5a44';
  ctx.fillRect(118, 436, 52, 12);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(122, 439, 44, 5);
  // Small grey watering can: body, spout and handle.
  ctx.fillStyle = '#4a4f55';
  ctx.beginPath();
  ctx.roundRect(330, 438, 36, 24, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(366, 444);
  ctx.lineTo(384, 434);
  ctx.lineTo(384, 446);
  ctx.lineTo(366, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e3236';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(348, 436, 10, Math.PI, 0);
  ctx.stroke();
  // Trowel: brown handle, silver blade.
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(196, 446);
  ctx.lineTo(214, 456);
  ctx.stroke();
  ctx.fillStyle = '#9aa2ab';
  ctx.beginPath();
  ctx.moveTo(214, 456);
  ctx.lineTo(232, 450);
  ctx.lineTo(226, 462);
  ctx.lineTo(210, 462);
  ctx.closePath();
  ctx.fill();
  // A wall chart above the rack: the orchid's yearly cycle, pinned to
  // the wall with a brass pin. Big enough to read at 720p: a 17 px title,
  // four labelled stages along the curve, and a small moon over the
  // blooming stage.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(84, 196, 240, 96);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 196, 240, 96);
  ctx.fillStyle = '#5a4a30';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('SIKLUS ANGGREK', 96, 218);
  // Small crescent moon over the bloom stage.
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.arc(306, 212, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(309, 210, 6, 0, Math.PI * 2);
  ctx.fill();
  // The cycle curve, rising from seed to bloom, with a dot per stage.
  ctx.strokeStyle = '#5a4a30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 268);
  ctx.quadraticCurveTo(180, 258, 236, 240);
  ctx.quadraticCurveTo(268, 230, 292, 228);
  ctx.stroke();
  const stages = [
    [112, 268, 'Benih'],
    [168, 256, 'Tunas'],
    [226, 242, 'Kuncup'],
    [292, 228, 'Mekar'],
  ];
  ctx.font = '12px Georgia, serif';
  for (const [sx, sy, label] of stages) {
    ctx.fillStyle = '#4a7d5a';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4a30';
    ctx.fillText(label, sx - 16, sy + 18);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(204, 200, 4, 0, Math.PI * 2);
  ctx.fill();
  // A handwritten note pinned under the chart — on the wall, clear of
  // the chart, the packets and the window frame, so nothing overlaps.
  ctx.fillStyle = '#efe3c0';
  ctx.fillRect(84, 300, 240, 32);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 300, 240, 32);
  ctx.fillStyle = '#5a2e2e';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('Anggrek terakhir di kota.', 92, 313);
  ctx.fillText('Yang lain mati saat kemarau.', 92, 326);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(204, 304, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // The cool wash that pushes the rack back: moonlight barely reaches
  // this corner, so the rack reads dimmer and further than the table.
  ctx.fillStyle = 'rgba(24,40,60,0.12)';
  ctx.fillRect(84, 196, 324, 344);
}

function paintRainTank(ctx) {
  // Rainwater barrel: old wood and iron, not a modern capsule. Vertical
  // staves in alternating wood tones, three dark iron hoops with rivets,
  // a wooden lid with a brass ring handle, a brass tap, a rope coil, and
  // moss at the foot — it belongs in a greenhouse this old. The whole
  // barrel — feet, tap, drip tray and puddle included — sits on the floor
  // above the dialogue plate.
  // Barrel body: slightly bulged, wider at the middle than at the lid.
  const staves = ['#6b4a2e', '#7a5636', '#5d3f24', '#6b4a2e', '#7a5636', '#5d3f24', '#6b4a2e'];
  const staveW = 272 / staves.length;
  for (let i = 0; i < staves.length; i++) {
    const x0 = 888 + i * staveW;
    ctx.fillStyle = staves[i];
    ctx.beginPath();
    ctx.moveTo(x0, 406);
    ctx.lineTo(x0 + staveW, 406);
    ctx.lineTo(x0 + staveW - 3, 518);
    ctx.lineTo(x0 + 3, 518);
    ctx.closePath();
    ctx.fill();
    // Seam between staves, following the bulge.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0 + staveW, 406);
    ctx.lineTo(x0 + staveW - 3, 518);
    ctx.stroke();
    // Wood grain down the stave.
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0 + staveW / 2, 412);
    ctx.quadraticCurveTo(x0 + staveW / 2 + 3, 462, x0 + staveW / 2 - 2, 512);
    ctx.stroke();
  }
  // Wooden lid, slightly domed, with a pale top edge.
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.ellipse(1024, 404, 136, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(1024, 404, 136, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,170,0.2)';
  ctx.beginPath();
  ctx.ellipse(1024, 402, 120, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Iron hoops around the barrel, with rivets.
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 7;
  for (const hy of [424, 466, 504]) {
    ctx.beginPath();
    ctx.moveTo(890, hy);
    ctx.lineTo(1158, hy);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a443c';
  for (const [rx, ry] of [[916, 424], [1024, 424], [1132, 424], [916, 466], [1132, 466], [916, 504], [1024, 504], [1132, 504]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sight glass: a narrow brass-framed gauge showing the water inside.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(918, 428, 20, 66, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(168,216,240,0.75)';
  ctx.beginPath();
  ctx.roundRect(922, 432, 12, 58, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,60,90,0.5)';
  ctx.fillRect(922, 432, 12, 18);
  // Tap at the front: a brass pipe runs down the barrel's face into
  // the tap body, the spout points down with a droplet, and the drip
  // tray sits on the floor under it — nothing floats.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1018, 468, 8, 44);
  ctx.fillRect(1000, 508, 44, 10);
  ctx.fillRect(1018, 518, 8, 14);
  ctx.beginPath();
  ctx.arc(1022, 536, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(168,216,240,0.9)';
  ctx.beginPath();
  ctx.arc(1022, 540, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(986, 544, 72, 6);
  // Short wooden feet under the barrel, so it stands on the floor.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(916, 518, 20, 16);
  ctx.fillRect(1112, 518, 14, 16);
  // Moss creeping up the foot of the barrel, and a rust patch on the
  // middle hoop: age, not factory finish.
  ctx.fillStyle = 'rgba(74,125,90,0.55)';
  for (const [mx, my, mr] of [[930, 516, 7], [950, 518, 5], [1100, 516, 6], [1120, 518, 4]]) {
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(122,72,40,0.5)';
  ctx.beginPath();
  ctx.ellipse(1060, 466, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Rope coiled on the barrel's side, hanging from a peg.
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1120, 440, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1120, 440, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.arc(1120, 418, 3, 0, Math.PI * 2);
  ctx.fill();
  // A loose tail of rope hangs down from the coil.
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1126, 456);
  ctx.quadraticCurveTo(1132, 470, 1124, 482);
  ctx.stroke();
  // Contact shadow under the barrel, cast a little to the left — the moon
  // is up on the right — then the water puddle on the floor.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(1008, 536, 124, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(60,120,160,0.35)';
  ctx.beginPath();
  ctx.ellipse(1022, 542, 74, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // A brass ring on the barrel's lid edge: the hotspot sparkle hangs from
  // it, so the marker is attached to the barrel, never floating on the wall.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1152, 398, 6, 0, Math.PI * 2);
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
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = `rgba(243,230,200,${0.015 + random() * 0.035})`;
    ctx.fillRect(random() * CANVAS_WIDTH, random() * CANVAS_HEIGHT, 1.8, 1.8);
  }
  // Longer, wavier fibres: the paper grain reads hand-made, not digital noise.
  ctx.strokeStyle = 'rgba(243,230,200,0.045)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 40; i++) {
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
  paintFloor(ctx, random);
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
  // Green bottle with a cap and a cream label, standing on the rack's
  // table board (raised with the rack), in front of the middle shelf.
  ctx.fillStyle = '#2c5a44';
  ctx.fillRect(229, 412, 12, 8);
  ctx.fillStyle = '#4a7d3a';
  ctx.strokeStyle = '#2c5a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(223, 420, 24, 42, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(226, 436, 18, 12);
  ctx.fillStyle = '#4a7d3a';
  ctx.beginPath();
  ctx.ellipse(235, 442, 4, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The filled watering can standing on the floor beside the tank: the
// mid-game state, visible in the room itself. Drawn with the same icon the
// inventory strip uses, so the two always agree.
export function drawFloorWateringCan(ctx, canFull) {
  if (!canFull) return;
  // The shadow goes down first, so it grounds the can instead of
  // painting over its base: the can stands on the stone floor beside
  // the tank, its base and shadow both visible above the dialogue plate.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(FLOOR_CAN.x + FLOOR_CAN.w / 2, FLOOR_CAN.y + FLOOR_CAN.h - 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  drawWateringCanIcon(ctx, FLOOR_CAN.x, FLOOR_CAN.y, FLOOR_CAN.w, FLOOR_CAN.h, true);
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
    for (const [ox, oy] of [[-16, -4], [-4, 2], [10, -4], [4, 6], [-10, 8]]) {
      ctx.beginPath();
      ctx.arc(POT_FERTILIZER.x + ox, POT_FERTILIZER.y + oy, 3, 0, Math.PI * 2);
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
// bud so it never sinks into the night. The beam is three tapered quads,
// widest and faintest first, so the light fades at its edges instead of
// reading as a hard diagonal stain across the glass.
export function drawMoonbeam(ctx, timeSeconds, bloomed) {
  if (bloomed) return;
  const breathe = 0.9 + 0.1 * Math.sin(timeSeconds * 0.8);
  ctx.save();
  const mx = 862;
  const my = 92;
  const tx = 640;
  const ty = 360;
  const dx = tx - mx;
  const dy = ty - my;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  for (const L of [
    { wTop: 34, wBot: 150, a: 0.05 },
    { wTop: 22, wBot: 100, a: 0.06 },
    { wTop: 12, wBot: 56, a: 0.07 },
  ]) {
    const beam = ctx.createLinearGradient(mx, my, tx, ty);
    beam.addColorStop(0, `rgba(244,232,194,${L.a * 2.2 * breathe})`);
    beam.addColorStop(0.6, `rgba(244,232,194,${L.a * breathe})`);
    beam.addColorStop(1, 'rgba(244,232,194,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(mx + nx * L.wTop / 2, my + ny * L.wTop / 2);
    ctx.lineTo(mx - nx * L.wTop / 2, my - ny * L.wTop / 2);
    ctx.lineTo(tx - nx * L.wBot / 2, ty - ny * L.wBot / 2);
    ctx.lineTo(tx + nx * L.wBot / 2, ty + ny * L.wBot / 2);
    ctx.closePath();
    ctx.fill();
  }
  // A soft pool of moonlight on the table around the pot.
  const pool = ctx.createRadialGradient(640, 366, 4, 640, 366, 90);
  pool.addColorStop(0, `rgba(244,232,194,${0.14 * breathe})`);
  pool.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(640, 366, 90, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  const halo = ctx.createRadialGradient(640, 296, 6, 640, 296, 84);
  halo.addColorStop(0, `rgba(232,168,240,${0.22 * breathe})`);
  halo.addColorStop(1, 'rgba(232,168,240,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(640, 296, 84, 0, Math.PI * 2);
  ctx.fill();
  // Dust motes drifting inside the god ray itself, from the moon to the
  // pot — the beam is lit air, not a flat diagonal stain.
  for (let i = 0; i < 14; i++) {
    const f = i / 13;
    const dx = 862 + (640 - 862) * f + Math.sin(i * 2.3) * 12;
    const dy = 92 + (360 - 92) * f;
    const a = 0.18 + 0.16 * Math.abs(Math.sin(timeSeconds * 0.9 + i * 1.7));
    ctx.fillStyle = `rgba(244,232,194,${a})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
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
  ctx.ellipse(614, 338, 7, 18, -0.35, 0, Math.PI * 2);
  ctx.ellipse(666, 330, 7, 18, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8cc79a';
  ctx.beginPath();
  ctx.ellipse(640, 334, 6, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling sparkles around the pot and stem.
  for (let i = 0; i < 7; i++) {
    const a = timeSeconds * 1.4 + i * 2.4;
    const sx = 640 + Math.cos(a) * (34 + (i % 3) * 14);
    const sy = 348 - (i % 4) * 16 + Math.sin(a * 0.7) * 4;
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

// Rain on the glass, falling diagonally, wrapping around. Each drop draws
// with its own faintness and width, so the rain varies in intensity — a
// few heavy bright drops among many faint ones.
export function drawRain(ctx, rain, timeSeconds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.clip();
  for (const d of rain) {
    const y = WINDOW_ARCH.y + ((d.y + timeSeconds * RAIN_SPEED * d.speed) % WINDOW_ARCH.h);
    ctx.strokeStyle = `rgba(200,220,245,${d.a})`;
    ctx.lineWidth = d.w;
    ctx.fillStyle = `rgba(200,220,245,${d.a + 0.06})`;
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

// Pale moonlight shimmer over the garden, breathing slowly: soft
// horizontal glows that fade at both ends, never hard lines. The pond
// catches a vertical glitter where the moon stands over it.
export function drawMoonShimmer(ctx, timeSeconds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, 252, WINDOW_ARCH.w, WINDOW_ARCH.h - 208);
  ctx.clip();
  for (let i = 0; i < 3; i++) {
    const y = 296 + i * 20;
    const w = 110 + 50 * Math.sin(timeSeconds * 0.7 + i * 1.7);
    const g = ctx.createLinearGradient(640 - w, y, 640 + w, y);
    g.addColorStop(0, 'rgba(220,235,250,0)');
    g.addColorStop(0.5, `rgba(220,235,250,${0.1 + 0.05 * Math.sin(timeSeconds * 0.9 + i)})`);
    g.addColorStop(1, 'rgba(220,235,250,0)');
    ctx.fillStyle = g;
    ctx.fillRect(640 - w, y, w * 2, 5);
  }
  // Moon glitter on the pond: a narrow vertical band that breathes.
  const pg = ctx.createLinearGradient(700, 344, 700, 360);
  pg.addColorStop(0, `rgba(244,232,194,${0.12 + 0.06 * Math.sin(timeSeconds * 1.1)})`);
  pg.addColorStop(1, 'rgba(244,232,194,0)');
  ctx.fillStyle = pg;
  ctx.fillRect(694, 346, 14, 12);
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

// The one light layer that ties character and room together, drawn over
// everything after the keeper: a single cool moonlight wash falling from
// the upper right, long soft shadows cast away from the moon toward the
// lower left, dust motes drifting inside the beam, and — once it blooms —
// the orchid's own magenta glow washing back over the room and Laras.
export function drawLightLayer(ctx, timeSeconds, bloomed, progress) {
  ctx.save();
  // 1) The unifying wash: cool moonlight from the upper right, fading to
  // a faint blue dusk at the lower left.
  const wash = ctx.createLinearGradient(CANVAS_WIDTH, 0, 0, CANVAS_HEIGHT);
  wash.addColorStop(0, 'rgba(244,232,194,0.07)');
  wash.addColorStop(0.45, 'rgba(244,232,194,0.02)');
  wash.addColorStop(1, 'rgba(20,30,50,0.05)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // 2) Long soft shadows, all cast toward the lower left, away from the
  // moon at the upper right: the table's, Laras's, and the barrel's.
  // They are darker and longer now, so the lighting reads as one moon
  // dramatising the room instead of a flat wash.
  ctx.fillStyle = 'rgba(0,0,0,0.27)';
  ctx.beginPath();
  ctx.ellipse(556, 540, 108, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(420, 542, 82, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(940, 540, 122, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Pale rim light on the moon side of the table panel and the barrel:
  // the same moon that rims Laras rims the furniture.
  ctx.strokeStyle = 'rgba(244,232,194,0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(730, 380);
  ctx.lineTo(718, 518);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1156, 410);
  ctx.lineTo(1154, 514);
  ctx.stroke();
  // 3) Dust motes drifting inside the moonbeam, from the moon to the pot.
  for (let i = 0; i < 26; i++) {
    const f = ((i * 0.038 + timeSeconds * 0.02) % 1);
    const mx = 862 + (640 - 862) * f + Math.sin(timeSeconds * 0.6 + i * 2.1) * 14;
    const my = 92 + (360 - 92) * f;
    const a = 0.16 + 0.2 * Math.abs(Math.sin(timeSeconds * 1.3 + i * 1.7));
    ctx.fillStyle = `rgba(244,232,194,${a})`;
    ctx.beginPath();
    ctx.arc(mx, my, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  // 4) The orchid's glow washing back over the room once it blooms,
  // including a faint magenta kiss on the floor in front of Laras.
  if (bloomed) {
    const spill = ctx.createRadialGradient(640, 300, 20, 640, 300, 300);
    spill.addColorStop(0, `rgba(232,168,240,${0.1 * progress})`);
    spill.addColorStop(1, 'rgba(232,168,240,0)');
    ctx.fillStyle = spill;
    ctx.fillRect(340, 0, 600, 600);
  }
  ctx.restore();
}

// A thin solid outline around the focused or hovered hotspot, with small
// four-point sparkles on its edge — an organic glint, never a dashed radar
// ring — so the player always sees what the cursor and the keyboard are
// pointing at.
export function drawHotspotPulse(ctx, hotspot, timeSeconds, strong) {
  const g = hotspot.geometry;
  const alpha = strong ? 0.9 : 0.5 + 0.15 * Math.sin(timeSeconds * 3);
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,122,${alpha})`;
  ctx.lineWidth = strong ? 3 : 2;
  if (g.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.r + 8, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(g.x - 8, g.y - 8, g.w + 16, g.h + 16, 10);
    ctx.stroke();
  }
  // Four-point sparkles on the outline's edge, twinkling gently.
  const pts = g.kind === 'circle'
    ? [[g.cx, g.cy - g.r - 8], [g.cx + g.r + 8, g.cy], [g.cx, g.cy + g.r + 8], [g.cx - g.r - 8, g.cy]]
    : [[g.x + g.w / 2, g.y - 8], [g.x + g.w + 8, g.y + g.h / 2], [g.x + g.w / 2, g.y + g.h + 8], [g.x - 8, g.y + g.h / 2]];
  for (let i = 0; i < pts.length; i++) {
    const [sx, sy] = pts[i];
    const tw = 0.55 + 0.35 * Math.sin(timeSeconds * 2.4 + i * 1.9);
    const len = strong ? 8 : 6;
    ctx.strokeStyle = `rgba(255,233,168,${alpha * tw})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - len, sy);
    ctx.lineTo(sx + len, sy);
    ctx.moveTo(sx, sy - len);
    ctx.lineTo(sx, sy + len);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,233,168,${alpha * tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
