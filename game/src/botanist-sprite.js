// botanist-sprite.js — Laras, the young botanist, drawn in code. She reads
// by silhouette: a green apron over a cream shirt, soil gloves, a hair bun
// with a wooden pin. She breathes, and she reaches toward the orchid when
// the player uses an item on it.
//
// Proportions: her torso is a slim adult's, not a box — narrow shoulders
// and apron against trousers with real volume in each leg, arms as thick as
// the legs' line weight, so no limb reads as a stick next to a slab.
// Light: the moon stands at the upper right of the window, so her rim
// light falls on her RIGHT side — hair, shoulder, arm, apron edge — and
// her soft shadow is cast to the lower left, away from the moon. When the
// orchid blooms, its magenta glow kisses her orchid side instead.

import { KEEPER_FOOT, KEEPER_HEIGHT, PALETTE } from './game-config.js';

// reach: 0 at rest, 1 with her arm raised toward the orchid. bob: idle breath.
// bloomed: the orchid is open, and its glow touches her.
export function drawKeeper(ctx, timeSeconds, reach, bloomed = false) {
  const footX = KEEPER_FOOT.x;
  const footY = KEEPER_FOOT.y;
  const bob = Math.sin(timeSeconds * 1.2) * 1.6;
  const top = footY - KEEPER_HEIGHT + bob;
  const s = KEEPER_HEIGHT / 208; // scale, 1 at the tuned height

  // Her soft shadow, cast to the lower left, away from the moon at the
  // upper right — drawn first, so the mat and her boots sit on top of it.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(footX - 48, footY - 4, 62, 7, -0.08, 0, Math.PI * 2);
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
  ctx.strokeStyle = '#8a7a54';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(footX, footY - 6, 66, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(footX, top);
  ctx.scale(s, s);

  // Boots.
  ctx.fillStyle = '#2e2114';
  ctx.beginPath();
  ctx.roundRect(-26, 186, 22, 16, 4);
  ctx.roundRect(4, 186, 22, 16, 4);
  ctx.fill();
  // Trousers, with volume in each leg: wide at the thigh, tapering to a
  // cuffed boot, a shaded inner seam between the legs, and a pale edge on
  // the moonlit side — legs, not sticks.
  ctx.fillStyle = '#3a3f35';
  ctx.beginPath();
  ctx.moveTo(-26, 128);
  ctx.lineTo(26, 128);
  ctx.lineTo(22, 188);
  ctx.lineTo(6, 188);
  ctx.lineTo(3, 150);
  ctx.lineTo(-3, 150);
  ctx.lineTo(-6, 188);
  ctx.lineTo(-22, 188);
  ctx.closePath();
  ctx.fill();
  // Inner shadow between the legs, and cuff bands over the boots.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-4, 150, 8, 36);
  ctx.strokeStyle = 'rgba(243,230,200,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, 180);
  ctx.lineTo(-6, 180);
  ctx.moveTo(6, 180);
  ctx.lineTo(22, 180);
  ctx.stroke();
  // Moonlit edge on the outer right thigh.
  ctx.strokeStyle = 'rgba(244,232,194,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 132);
  ctx.lineTo(20, 184);
  ctx.stroke();
  // Apron: leaf green, tied at the waist, over a cream shirt. Slimmer
  // than before — narrow shoulders, narrow apron — so the torso no longer
  // dwarfs the legs.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(-36, 66);
  ctx.quadraticCurveTo(-40, 40, -26, 34);
  ctx.lineTo(26, 34);
  ctx.quadraticCurveTo(40, 40, 36, 66);
  ctx.lineTo(30, 128);
  ctx.lineTo(-30, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-30, 66);
  ctx.lineTo(30, 66);
  ctx.lineTo(27, 128);
  ctx.lineTo(-27, 128);
  ctx.closePath();
  ctx.fill();
  // Apron shading: a soft fold down each side, so the apron has volume.
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.moveTo(-30, 66);
  ctx.lineTo(-24, 66);
  ctx.lineTo(-22, 128);
  ctx.lineTo(-27, 128);
  ctx.closePath();
  ctx.fill();
  // Apron pocket with a seed packet peeking out.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(-16, 92, 32, 26);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(-12, 88, 24, 12);
  ctx.fillStyle = '#4a7d5a';
  ctx.beginPath();
  ctx.ellipse(0, 94, 5, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Apron ties.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 66);
  ctx.lineTo(-40, 74);
  ctx.moveTo(28, 66);
  ctx.lineTo(40, 74);
  ctx.stroke();
  // Arms: bent at the elbow, hanging naturally at her sides — shoulder,
  // elbow out, hand drifting back in — never straight vertical planks.
  // Thicker now (17/13 instead of 15/11), the same weight on both arms,
  // so the arms match the legs' volume.
  const armPath = (sx, ex, hx, hy) => {
    ctx.beginPath();
    ctx.moveTo(sx, 48);
    ctx.lineTo(ex, 78);
    ctx.lineTo(hx, hy);
  };
  // Left arm, hanging at her side, soil glove.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 17;
  armPath(-34, -45, -39, 110);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 13;
  armPath(-34, -45, -39, 110);
  ctx.stroke();
  // Right arm: at her side at rest, raised toward the orchid when reaching.
  const raise = reach * 52;
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 17;
  armPath(34, 45 - raise * 0.15, 39 - raise * 0.3, 110 - raise);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 13;
  armPath(34, 45 - raise * 0.15, 39 - raise * 0.3, 110 - raise);
  ctx.stroke();
  // Gloved hands: brick-red work mitts with a thumb, a finger seam and a
  // pale cuff — a hand shape, not a red dot.
  const drawGlove = (gx, gy) => {
    ctx.fillStyle = '#b03a1a';
    ctx.strokeStyle = '#5e1f0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx - 9, gy + 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(94,31,14,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx - 4, gy + 9);
    ctx.lineTo(gx - 4, gy - 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(243,230,200,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy - 10);
    ctx.lineTo(gx + 9, gy - 10);
    ctx.stroke();
  };
  drawGlove(-39, 112);
  drawGlove(39 - raise * 0.3, 112 - raise);
  // Neck and head: the head is smaller against the body now (14 against
  // a 224-tall figure), so she reads as an adult, not a doll.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.fillRect(-7, 16, 14, 16);
  ctx.beginPath();
  ctx.arc(0, 6, 14, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.arc(-14, 6, 3.5, 0, Math.PI * 2);
  ctx.arc(14, 6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Hair: dark bun with a wooden pin.
  ctx.fillStyle = '#2e1e12';
  ctx.beginPath();
  ctx.arc(0, -5, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -16, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -18);
  ctx.lineTo(9, -14);
  ctx.stroke();
  // Eyes, looking up toward the orchid.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(-5, 2, 1.8, 0, Math.PI * 2);
  ctx.arc(5, 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Soft smile.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 8, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A small leaf pin on her apron strap.
  ctx.fillStyle = PALETTE.leafLight;
  ctx.beginPath();
  ctx.ellipse(-22, 40, 5, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Moonlit rim light on the MOON side of her body (the moon is up on
  // the right): a pale edge on hair, shoulder and arm, so Laras never
  // sinks into the dark room. Strong enough to read at 720p: a bright
  // hair arc, a lit shoulder edge, and a soft glow down the arm.
  ctx.strokeStyle = 'rgba(244,232,194,0.85)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(5, -7, 14, -Math.PI * 0.35, Math.PI * 0.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(42, 44);
  ctx.quadraticCurveTo(51, 74, 45, 104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, 70);
  ctx.lineTo(32, 126);
  ctx.stroke();
  // Soft moonlight pooled on the shoulder itself.
  ctx.fillStyle = 'rgba(244,232,194,0.2)';
  ctx.beginPath();
  ctx.ellipse(34, 46, 8, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,232,194,0.4)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(42, 46);
  ctx.quadraticCurveTo(48, 72, 44, 100);
  ctx.stroke();
  // Once the orchid blooms, its magenta glow kisses her orchid side.
  if (bloomed) {
    ctx.strokeStyle = 'rgba(232,168,240,0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-42, 48);
    ctx.quadraticCurveTo(-49, 74, -44, 100);
    ctx.stroke();
  }

  ctx.restore();
}
