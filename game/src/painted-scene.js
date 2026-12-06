// painted-scene.js — the lamp room, painted in code. A static backdrop is
// painted once (seeded, so every run paints the same room) and the living
// parts — rain, sea shimmer, the ship, the beam, the lens glow — are drawn
// over it every frame. Warm lamp light against cold night sea, style A.

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PALETTE,
  RAIN_DROPS,
  RAIN_SPEED,
  SHIP_HOME,
  SHIP_TURNED,
  FLOOR_CAN,
  LENS_WICK,
  LENS_OIL,
} from './game-config.js';
import { mulberry32 } from './seeded-random.js';
import { drawJerrycanIcon } from './inventory-items.js';

const WINDOW_ARCH = { x: 360, y: 44, w: 560, h: 316 };
const LENS = { cx: 640, cy: 196, r: 108 };

// Rain drops, seeded once: each has an x, a y offset and a speed factor.
function makeRain(random) {
  const drops = [];
  for (let i = 0; i < RAIN_DROPS; i++) {
    drops.push({
      x: WINDOW_ARCH.x + random() * WINDOW_ARCH.w,
      y: random() * WINDOW_ARCH.h,
      speed: 0.7 + random() * 0.6,
      len: 9 + random() * 10,
    });
  }
  return drops;
}

// Stars over the sea, seeded once.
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
  g.addColorStop(0, '#241a10');
  g.addColorStop(0.55, '#2e2114');
  g.addColorStop(1, '#1d150c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Vertical wall planks, faint.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 40; x < CANVAS_WIDTH; x += 88) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
}

function paintWindowSky(ctx, stars) {
  const g = ctx.createLinearGradient(0, WINDOW_ARCH.y, 0, WINDOW_ARCH.y + WINDOW_ARCH.h);
  g.addColorStop(0, PALETTE.nightTop);
  g.addColorStop(0.7, PALETTE.nightBottom);
  g.addColorStop(1, PALETTE.seaDeep);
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

function paintSea(ctx) {
  const seaTop = 252;
  const g = ctx.createLinearGradient(0, seaTop, 0, WINDOW_ARCH.y + WINDOW_ARCH.h);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(WINDOW_ARCH.x, seaTop, WINDOW_ARCH.w, WINDOW_ARCH.y + WINDOW_ARCH.h - seaTop);
  // Moon road: a pale path on the water under the moon.
  ctx.fillStyle = 'rgba(244,232,194,0.14)';
  for (let i = 0; i < 5; i++) {
    const w = 26 + i * 14;
    ctx.fillRect(862 - w / 2, seaTop + 8 + i * 16, w, 5);
  }
  // Rocks jutting out of the sea, right of the ship.
  ctx.fillStyle = '#0a1524';
  ctx.beginPath();
  ctx.moveTo(884, 360);
  ctx.lineTo(906, 296);
  ctx.lineTo(928, 322);
  ctx.lineTo(946, 300);
  ctx.lineTo(962, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(232,238,247,0.25)';
  ctx.beginPath();
  ctx.moveTo(906, 296);
  ctx.lineTo(916, 312);
  ctx.lineTo(906, 318);
  ctx.closePath();
  ctx.fill();
}

function paintWindowFrame(ctx) {
  // Brass frame around the arch, with mullions the lamp hides the middle of.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(WINDOW_ARCH.x + 5, WINDOW_ARCH.y + 5, WINDOW_ARCH.w - 10, WINDOW_ARCH.h - 10);
  // Mullions.
  ctx.strokeStyle = 'rgba(125,90,36,0.9)';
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
  // Arched top: a brass arc over the window.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(640, WINDOW_ARCH.y + 10, 280, Math.PI, 0);
  ctx.stroke();
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 560, 0, CANVAS_HEIGHT);
  g.addColorStop(0, PALETTE.woodDark);
  g.addColorStop(1, '#2e1e0e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, CANVAS_WIDTH, CANVAS_HEIGHT - 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 586; y < CANVAS_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // A worn rug under the keeper.
  ctx.fillStyle = '#5a2e2a';
  ctx.beginPath();
  ctx.ellipse(640, 636, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 636, 132, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintLampHousing(ctx) {
  // Pedestal under the lens.
  const g = ctx.createLinearGradient(560, 300, 720, 300);
  g.addColorStop(0, PALETTE.brassDark);
  g.addColorStop(0.5, PALETTE.brass);
  g.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(576, 304);
  ctx.lineTo(704, 304);
  ctx.lineTo(688, 470);
  ctx.lineTo(592, 470);
  ctx.closePath();
  ctx.fill();
  // Rivets down the pedestal.
  ctx.fillStyle = '#5e4218';
  for (const y of [330, 372, 414]) {
    ctx.beginPath();
    ctx.arc(600, y, 4, 0, Math.PI * 2);
    ctx.arc(680, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Base plate.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(560, 462, 160, 14);
  // The dark lens: brass ring, cold glass, Fresnel rings, one crack.
  ctx.fillStyle = '#0c1420';
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r, 0, Math.PI * 2);
  ctx.fill();
  const glass = ctx.createRadialGradient(
    LENS.cx - 30, LENS.cy - 36, 10, LENS.cx, LENS.cy, LENS.r,
  );
  glass.addColorStop(0, '#274b6d');
  glass.addColorStop(0.6, '#14273e');
  glass.addColorStop(1, '#0a1424');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r - 12, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = 'rgba(180,210,240,0.16)';
  ctx.lineWidth = 3;
  for (let r = 22; r < LENS.r - 12; r += 18) {
    ctx.beginPath();
    ctx.arc(LENS.cx, LENS.cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The crack, upper right of the lens.
  ctx.strokeStyle = 'rgba(232,238,247,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(700, 128);
  ctx.lineTo(716, 148);
  ctx.lineTo(706, 162);
  ctx.lineTo(724, 178);
  ctx.lineTo(712, 192);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(716, 148);
  ctx.lineTo(732, 142);
  ctx.stroke();
  // Brass ring and bolts around the lens.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r - 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(LENS.cx + Math.cos(a) * (LENS.r - 2), LENS.cy + Math.sin(a) * (LENS.r - 2), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cold sheen on the glass.
  ctx.strokeStyle = 'rgba(220,235,250,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r - 26, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();
}

function paintWorkbench(ctx) {
  // Table top and legs, raised so the drawer reads above the dialogue plate.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(88, 496, 320, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(100, 514, 16, 74);
  ctx.fillRect(380, 514, 16, 74);
  // Drawer, half open: dark gap, then the drawer front slid down.
  ctx.fillStyle = '#120c06';
  ctx.fillRect(150, 514, 170, 40);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(150, 528, 170, 34);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 528, 170, 34);
  // Drawer knob.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(235, 545, 6, 0, Math.PI * 2);
  ctx.fill();
  // Tools on the bench: a small oil can, a rag, a wrench.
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
  // A wall chart above the bench.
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
  ctx.fillText('PETA KARANG', 138, 408);
}

function paintOilTank(ctx) {
  // Copper tank body.
  const g = ctx.createLinearGradient(872, 0, 1192, 0);
  g.addColorStop(0, '#8a5c2e');
  g.addColorStop(0.5, '#c98a4a');
  g.addColorStop(1, '#7d5024');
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
  ctx.strokeStyle = 'rgba(60,35,10,0.6)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(892, 486);
  ctx.lineTo(1152, 486);
  ctx.moveTo(892, 544);
  ctx.lineTo(1152, 544);
  ctx.stroke();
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
  // Oil sheen puddle on the floor.
  ctx.fillStyle = 'rgba(20,16,40,0.5)';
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

function paintHangingLantern(ctx) {
  // A small unlit lantern hanging left of the window, for the room's depth.
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(340, 60);
  ctx.lineTo(340, 120);
  ctx.stroke();
  ctx.fillStyle = '#2e2620';
  ctx.beginPath();
  ctx.roundRect(322, 120, 36, 48, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,176,32,0.12)';
  ctx.beginPath();
  ctx.roundRect(328, 128, 24, 32, 4);
  ctx.fill();
}

// Paint the whole static room once. Returns the backdrop canvas plus the
// seeded rain and star lists the live layer needs.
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
  paintSea(ctx);
  paintWindowFrame(ctx);
  paintFloor(ctx);
  paintLampHousing(ctx);
  paintWorkbench(ctx);
  paintOilTank(ctx);
  paintHangingLantern(ctx);

  return { canvas, rain, stars };
}

// The wick coil inside the half-open drawer, drawn live so taking it is
// visible the moment it happens. The drawer sits higher now, so the coil
// reads above the dialogue plate.
export function drawDrawerWick(ctx, hasWick) {
  if (hasWick) return;
  ctx.save();
  ctx.strokeStyle = '#e8d9b0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(235, 524, 12 - i * 3, 0.4, Math.PI * 2 - 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

// The filled jerrycan standing on the floor beside the tank: the mid-game
// state, visible in the room itself. Drawn with the same icon the inventory
// strip uses, so the two always agree.
export function drawFloorJerrycan(ctx, canFull) {
  if (!canFull) return;
  drawJerrycanIcon(ctx, FLOOR_CAN.x, FLOOR_CAN.y, FLOOR_CAN.w, FLOOR_CAN.h, true);
  // A soft shadow under the can so it sits on the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(FLOOR_CAN.x + FLOOR_CAN.w / 2, FLOOR_CAN.y + FLOOR_CAN.h - 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The fitted wick and the poured oil, seen through the lens glass: the
// late-game state. A pale coil low in the lens, and an amber oil level
// under it once the oil is in.
export function drawLensWickAndOil(ctx, wickFitted, oilPoured) {
  if (!wickFitted && !oilPoured) return;
  ctx.save();
  // Clip to the glass so nothing spills over the brass ring.
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r - 14, 0, Math.PI * 2);
  ctx.clip();
  if (oilPoured) {
    ctx.fillStyle = 'rgba(201,138,46,0.55)';
    ctx.beginPath();
    ctx.ellipse(LENS_OIL.x, LENS_OIL.y + 14, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,122,0.5)';
    ctx.beginPath();
    ctx.ellipse(LENS_OIL.x, LENS_OIL.y + 8, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (wickFitted) {
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(LENS_WICK.x, LENS_WICK.y, 13 - i * 3, 0.4, Math.PI * 2 - 0.4);
      ctx.stroke();
    }
    // The wick thread rising from the coil toward the lens centre.
    ctx.beginPath();
    ctx.moveTo(LENS_WICK.x + 8, LENS_WICK.y - 6);
    ctx.quadraticCurveTo(LENS_WICK.x + 16, LENS_WICK.y - 30, LENS_WICK.x + 4, LENS_WICK.y - 48);
    ctx.stroke();
  }
  ctx.restore();
}

// The ship, drawn live: it drifts with the ending progress and turns away
// from the rocks once the light is on.
export function drawShip(ctx, endingProgress) {
  const x = SHIP_HOME.x + (SHIP_TURNED.x - SHIP_HOME.x) * endingProgress;
  const y = SHIP_HOME.y + (SHIP_TURNED.y - SHIP_HOME.y) * endingProgress;
  const angle = SHIP_HOME.angle + (SHIP_TURNED.angle - SHIP_HOME.angle) * endingProgress;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Hull.
  ctx.fillStyle = '#101c2e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 12);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fill();
  // Cabin and mast.
  ctx.fillStyle = '#18293f';
  ctx.fillRect(-14, -14, 26, 14);
  ctx.fillStyle = '#0d1826';
  ctx.fillRect(2, -30, 3, 18);
  // Tiny warm windows.
  ctx.fillStyle = '#ffd97a';
  for (const wx of [-8, 0, 8]) {
    ctx.fillRect(wx, -10, 4, 4);
  }
  // Wake behind the stern.
  ctx.strokeStyle = 'rgba(232,238,247,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, 12);
  ctx.lineTo(-52, 16);
  ctx.moveTo(-30, 14);
  ctx.lineTo(-44, 20);
  ctx.stroke();
  ctx.restore();
}

// Rain inside the window arch, falling diagonally, wrapping around.
export function drawRain(ctx, rain, timeSeconds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,220,245,0.35)';
  ctx.lineWidth = 1.5;
  for (const d of rain) {
    const y = WINDOW_ARCH.y + ((d.y + timeSeconds * RAIN_SPEED * d.speed) % WINDOW_ARCH.h);
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 4, y + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

// Pale moonlight shimmer on the sea, breathing slowly.
export function drawSeaShimmer(ctx, timeSeconds) {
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

// The light itself: a warm glow in the lens, a spill of light across the
// floor, and a beam sweeping out to sea. Angle is fixed in shot mode.
export function drawLampLight(ctx, lit, timeSeconds, beamAngle) {
  if (!lit) return;
  const flicker = 0.88 + 0.07 * Math.sin(timeSeconds * 7.3) + 0.05 * Math.sin(timeSeconds * 13.1);
  // Glow inside the lens.
  const glow = ctx.createRadialGradient(LENS.cx, LENS.cy, 8, LENS.cx, LENS.cy, LENS.r + 30);
  glow.addColorStop(0, `rgba(255,217,122,${0.95 * flicker})`);
  glow.addColorStop(0.55, `rgba(255,176,32,${0.55 * flicker})`);
  glow.addColorStop(1, 'rgba(255,176,32,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(LENS.cx, LENS.cy, LENS.r + 30, 0, Math.PI * 2);
  ctx.fill();
  // The beam, clipped to the window so it reads as light shining out to sea.
  ctx.save();
  ctx.beginPath();
  ctx.rect(WINDOW_ARCH.x, WINDOW_ARCH.y, WINDOW_ARCH.w, WINDOW_ARCH.h);
  ctx.clip();
  const beam = ctx.createLinearGradient(
    LENS.cx, LENS.cy,
    LENS.cx + Math.cos(beamAngle) * 560, LENS.cy + Math.sin(beamAngle) * 560,
  );
  beam.addColorStop(0, `rgba(255,217,122,${0.68 * flicker})`);
  beam.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(LENS.cx, LENS.cy);
  ctx.arc(LENS.cx, LENS.cy, 560, beamAngle - 0.13, beamAngle + 0.13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Warm spill on the floorboards.
  const spill = ctx.createRadialGradient(640, 600, 10, 640, 600, 260);
  spill.addColorStop(0, `rgba(255,176,32,${0.16 * flicker})`);
  spill.addColorStop(1, 'rgba(255,176,32,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(360, 470, 560, 250);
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
