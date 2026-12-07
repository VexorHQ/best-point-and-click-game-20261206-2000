// botanist-sprite.js — Laras, the young botanist, drawn in code. She reads
// by silhouette: a green apron over a cream shirt, soil gloves, a hair bun
// with a wooden pin. She breathes, and she reaches toward the orchid when
// the player uses an item on it.
//
// Proportions (local space, 224 tall, origin at the top of her head):
// head 0–36, neck 36–46 (short, 12 wide), torso 46–124, legs 124–204,
// boots 204–220. Legs are ~36% of her height and the torso ~35% — an
// adult's balance, not a doll's: no stick legs under a slab torso, no
// long thin neck. She does NOT face the camera in an A-pose: her body
// turns three-quarters toward the orchid on her right, her head is
// turned the same way (face shifted +4), her right arm reaches toward
// the flower at rest, and her left arm hangs. Light: the moon stands
// at the upper right of the window, so her rim light falls on the
// RIGHT edge of her hair and shoulder only — never across her face, so
// it can never read as a headphone or a white ear. Her soft shadow is
// cast long to the lower left, away from the moon. When the orchid
// blooms, its magenta glow kisses her orchid side instead.

import { KEEPER_FOOT, KEEPER_HEIGHT, PALETTE } from './game-config.js';

// reach: 0 at rest, 1 with her arm raised toward the orchid. bob: idle breath.
// bloomed: the orchid is open, and its glow touches her.
export function drawKeeper(ctx, timeSeconds, reach, bloomed = false) {
  const footX = KEEPER_FOOT.x;
  const footY = KEEPER_FOOT.y;
  const bob = Math.sin(timeSeconds * 1.2) * 1.6;
  const top = footY - KEEPER_HEIGHT + bob;
  const s = KEEPER_HEIGHT / 224; // scale, 1 at the tuned height

  // Her soft shadow, cast to the lower left, away from the moon at the
  // upper right — drawn first, so the mat and her boots sit on top of it.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(footX - 70, footY - 4, 82, 8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The woven mat she stands on, under her boots — drawn first, so her
  // feet and the mat ground her on the floor instead of a shadow floating
  // somewhere below her.
  ctx.save();
  ctx.fillStyle = '#5a4a2e';
  ctx.beginPath();
  ctx.ellipse(footX, footY - 6, 80, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Woven texture: two faint inner ovals and cross fibres, muted —
  // the mat is a mat, not a bright gold ring on the floor.
  ctx.strokeStyle = 'rgba(138,122,84,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(footX, footY - 6, 52, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(footX, footY - 6, 34, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(footX, top);
  ctx.scale(s, s);

  // ---- Boots: wide, flat-soled work boots, one per foot. ----
  // Each boot is 24 wide and 16 tall with a rounded toe and a sole
  // line — proportional to the legs, not a small dark nub.
  const drawBoot = (x0) => {
    ctx.fillStyle = '#2e2114';
    ctx.beginPath();
    ctx.roundRect(x0, 204, 24, 16, [6, 6, 3, 3]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,230,200,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 2, 216);
    ctx.lineTo(x0 + 22, 216);
    ctx.stroke();
    // Toe cap highlight.
    ctx.fillStyle = 'rgba(243,230,200,0.12)';
    ctx.beginPath();
    ctx.roundRect(x0 + 12, 206, 10, 6, 3);
    ctx.fill();
  };
  drawBoot(-26);
  drawBoot(2);

  // ---- Trousers: each leg has real volume. ----
  // Legs run 124–204 (80 tall, ~36% of her height). Each leg is 21
  // wide at the thigh, tapering to an 18-wide cuff over the boot,
  // with a shaded inner seam between the legs.
  ctx.fillStyle = '#3a3f35';
  ctx.beginPath();
  ctx.moveTo(-25, 124);
  ctx.lineTo(-2, 124);
  ctx.lineTo(-4, 204);
  ctx.lineTo(-24, 204);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 124);
  ctx.lineTo(25, 124);
  ctx.lineTo(24, 204);
  ctx.lineTo(4, 204);
  ctx.closePath();
  ctx.fill();
  // Inner shadow between the legs, and cuff bands over the boots.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-3, 140, 6, 62);
  ctx.strokeStyle = 'rgba(243,230,200,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 196);
  ctx.lineTo(-4, 196);
  ctx.moveTo(4, 196);
  ctx.lineTo(24, 196);
  ctx.stroke();
  // Moonlit edge on the outer right thigh.
  ctx.strokeStyle = 'rgba(244,232,194,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(23, 128);
  ctx.lineTo(22, 200);
  ctx.stroke();

  // ---- Torso: sloped shoulders, a waist, a curved hem — not a box. ----
  // Cream shirt: shoulders slope down from the neck (±12 at y 48) to
  // (±30 at y 58), sides taper in to the waist (±26 at y 118).
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(-12, 46);
  ctx.quadraticCurveTo(-24, 48, -30, 58);
  ctx.lineTo(-27, 118);
  ctx.quadraticCurveTo(0, 124, 31, 118);
  ctx.lineTo(34, 58);
  ctx.quadraticCurveTo(26, 48, 12, 46);
  ctx.closePath();
  ctx.fill();
  // Apron: leaf green, bib from the chest to a curved hem at y 128,
  // narrower at the waist than at the chest so the torso has a shape.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-24, 58);
  ctx.lineTo(28, 58);
  ctx.lineTo(25, 126);
  ctx.quadraticCurveTo(0, 132, -21, 126);
  ctx.closePath();
  ctx.fill();
  // Apron shading: a soft fold down each side, so the apron has volume.
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.moveTo(-24, 58);
  ctx.lineTo(-18, 58);
  ctx.lineTo(-17, 126);
  ctx.lineTo(-21, 126);
  ctx.closePath();
  ctx.fill();
  // Apron pocket with a seed packet peeking out.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(-15, 90, 30, 26);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(-11, 86, 22, 12);
  ctx.fillStyle = '#4a7d5a';
  ctx.beginPath();
  ctx.ellipse(0, 92, 5, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Apron ties at the waist.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 66);
  ctx.lineTo(-33, 74);
  ctx.moveTo(22, 66);
  ctx.lineTo(33, 74);
  ctx.stroke();

  // ---- Arms: filled sleeve shapes, bent at the elbow. ----
  // Each arm is a tapered sleeve (18 wide at the shoulder, 14 at the
  // wrist), shoulder → elbow out → hand drifting back in — never a
  // straight vertical plank, never a thin line. Both arms match.
  const drawArm = (side, handX, handY) => {
    const sx = side * 28; // shoulder
    const ex = side * 42; // elbow, out to the side
    const ey = 88;
    const wx = handX; // wrist
    const wy = handY;
    // Sleeve as a filled tapered path: outer edge shoulder→elbow→wrist,
    // inner edge wrist→elbow→shoulder.
    ctx.fillStyle = '#f3e6c8';
    ctx.strokeStyle = '#7d5a3a';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - side * 9, 56);
    ctx.lineTo(ex - side * 8, ey - 4);
    ctx.lineTo(wx - side * 7, wy - 4);
    ctx.lineTo(wx + side * 7, wy + 2);
    ctx.lineTo(ex + side * 8, ey + 6);
    ctx.lineTo(sx + side * 9, 64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  // Left arm hangs at her side; right arm already reaches toward
  // the orchid at rest, and raises further when an item is used.
  const raise = reach * 55;
  drawArm(-1, -38, 120);
  drawArm(1, 58 + raise * 0.3, 100 - raise);

  // ---- Gloved hands: proportionate work gloves, not oversized mitts. ----
  // Each glove is 14 wide × 17 tall at the wrist — about the width of
  // the forearm — with a thumb on the inner side, two finger seams and
  // a pale cuff. A hand shape, not a red blob.
  const drawGlove = (gx, gy, side) => {
    ctx.fillStyle = '#b03a1a';
    ctx.strokeStyle = '#5e1f0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(gx - 7, gy - 8, 14, 17, 6);
    ctx.fill();
    ctx.stroke();
    // Thumb on the inner side of the hand.
    ctx.beginPath();
    ctx.arc(gx - side * 8, gy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Two finger seams.
    ctx.strokeStyle = 'rgba(94,31,14,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx - 2, gy + 8);
    ctx.lineTo(gx - 2, gy - 2);
    ctx.moveTo(gx + 3, gy + 8);
    ctx.lineTo(gx + 3, gy - 2);
    ctx.stroke();
    // Pale cuff where the glove meets the sleeve.
    ctx.strokeStyle = 'rgba(243,230,200,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx - 7, gy - 8);
    ctx.lineTo(gx + 7, gy - 8);
    ctx.stroke();
  };
  drawGlove(-38, 122, -1);
  drawGlove(58 + raise * 0.3, 102 - raise, 1);

  // ---- Neck: short and normal — 10 long, 12 wide. ----
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.fillRect(-6, 36, 12, 10);
  // Soft shadow under the chin.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-6, 36, 12, 4);

  // ---- Head: a round head, turned toward the orchid. ----
  // The whole head group shifts +4 toward the flower, so she looks at
  // the orchid, not at the camera — a three-quarter turn, not an A-pose.
  ctx.save();
  ctx.translate(4, 0);
  // Head centre (0, 20), radius 16. Ears sit at (±16, 22), drawn
  // before the hair so the hair covers their tops.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(-16, 22, 3.5, 0, Math.PI * 2);
  ctx.arc(16, 22, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 20, 16, 0, Math.PI * 2);
  ctx.fill();

  // Hair: dark, covering the top of the head down to the ears on both
  // sides, symmetric around x=0. The bun sits dead centre on top of
  // the head (0, 2) with a HORIZONTAL wooden pin — never tilted, so
  // it cannot read as a lopsided lump.
  ctx.fillStyle = '#2e1e12';
  ctx.beginPath();
  ctx.arc(0, 20, 16, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  // Side sweeps down to the ears, same length on both sides.
  ctx.beginPath();
  ctx.moveTo(-16, 12);
  ctx.quadraticCurveTo(-18, 22, -15, 28);
  ctx.lineTo(-12, 28);
  ctx.quadraticCurveTo(-14, 20, -13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, 12);
  ctx.quadraticCurveTo(18, 22, 15, 28);
  ctx.lineTo(12, 28);
  ctx.quadraticCurveTo(14, 20, 13, 12);
  ctx.closePath();
  ctx.fill();
  // Bun, centred.
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0, Math.PI * 2);
  ctx.fill();
  // Wooden pin, horizontal through the bun.
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(11, 2);
  ctx.stroke();

  // Face, all mirrored around x=0: brows at y 13, eyes at y 18,
  // nose at y 22–26, mouth at y 29. Looking up toward the orchid.
  // Brows.
  ctx.strokeStyle = '#2e1e12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, 13);
  ctx.quadraticCurveTo(-6, 11, -3, 13);
  ctx.moveTo(3, 13);
  ctx.quadraticCurveTo(6, 11, 9, 13);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(-6, 18, 2.2, 0, Math.PI * 2);
  ctx.arc(6, 18, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Nose: one short centred line.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(0, 26);
  ctx.stroke();
  // Soft smile, centred.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 27, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Cheek shadow on the side turned away from the orchid.
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath();
  ctx.ellipse(-11, 24, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // A small leaf pin on her apron strap.
  ctx.fillStyle = PALETTE.leafLight;
  ctx.beginPath();
  ctx.ellipse(-20, 52, 5, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Moonlit rim light on the MOON side only (moon is up on the
  // right): a short pale edge along the RIGHT side of the HAIR and
  // the right shoulder — it never crosses the face, so it can never
  // read as a headphone or a white ear.
  ctx.strokeStyle = 'rgba(244,232,194,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(4, 20, 16, -Math.PI * 0.45, -Math.PI * 0.05);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 58);
  ctx.quadraticCurveTo(34, 80, 30, 108);
  ctx.stroke();
  // Soft moonlight pooled on the shoulder itself.
  ctx.fillStyle = 'rgba(244,232,194,0.2)';
  ctx.beginPath();
  ctx.ellipse(30, 58, 7, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Once the orchid blooms, its magenta glow kisses her orchid side.
  if (bloomed) {
    ctx.strokeStyle = 'rgba(232,168,240,0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-30, 58);
    ctx.quadraticCurveTo(-34, 80, -30, 108);
    ctx.stroke();
  }

  ctx.restore();
}
