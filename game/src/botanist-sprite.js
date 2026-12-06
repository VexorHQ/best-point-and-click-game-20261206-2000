// botanist-sprite.js — Laras, the young botanist, drawn in code. She reads
// by silhouette: a green apron over a cream shirt, soil gloves, a hair bun
// with a wooden pin. She breathes, and she reaches toward the orchid when
// the player uses an item on it.

import { KEEPER_FOOT, KEEPER_HEIGHT, PALETTE } from './game-config.js';

// reach: 0 at rest, 1 with her arm raised toward the orchid. bob: idle breath.
export function drawKeeper(ctx, timeSeconds, reach) {
  const footX = KEEPER_FOOT.x;
  const footY = KEEPER_FOOT.y;
  const bob = Math.sin(timeSeconds * 1.2) * 1.6;
  const top = footY - KEEPER_HEIGHT + bob;
  const s = KEEPER_HEIGHT / 208; // scale, 1 at the tuned height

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
  // Trousers.
  ctx.fillStyle = '#3a3f35';
  ctx.beginPath();
  ctx.moveTo(-22, 128);
  ctx.lineTo(22, 128);
  ctx.lineTo(16, 188);
  ctx.lineTo(2, 188);
  ctx.lineTo(0, 150);
  ctx.lineTo(-2, 188);
  ctx.lineTo(-16, 188);
  ctx.closePath();
  ctx.fill();
  // Apron: leaf green, tied at the waist, over a cream shirt.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.moveTo(-40, 66);
  ctx.quadraticCurveTo(-44, 40, -28, 34);
  ctx.lineTo(28, 34);
  ctx.quadraticCurveTo(44, 40, 40, 66);
  ctx.lineTo(34, 128);
  ctx.lineTo(-34, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-34, 66);
  ctx.lineTo(34, 66);
  ctx.lineTo(30, 128);
  ctx.lineTo(-30, 128);
  ctx.closePath();
  ctx.fill();
  // Apron pocket with a seed packet peeking out.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(-18, 92, 36, 26);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(-14, 88, 28, 12);
  ctx.fillStyle = '#4a7d5a';
  ctx.beginPath();
  ctx.ellipse(0, 94, 5, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Apron ties.
  ctx.strokeStyle = '#1d3a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 66);
  ctx.lineTo(-44, 74);
  ctx.moveTo(30, 66);
  ctx.lineTo(44, 74);
  ctx.stroke();
  // Arms: bent at the elbow, hanging naturally at her sides — shoulder,
  // elbow out, hand drifting back in — never straight vertical planks.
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
  ctx.lineWidth = 15;
  armPath(-36, -47, -41, 110);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 11;
  armPath(-36, -47, -41, 110);
  ctx.stroke();
  // Right arm: at her side at rest, raised toward the orchid when reaching.
  const raise = reach * 52;
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 15;
  armPath(36, 47 - raise * 0.15, 41 - raise * 0.3, 110 - raise);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 11;
  armPath(36, 47 - raise * 0.15, 41 - raise * 0.3, 110 - raise);
  ctx.stroke();
  // Gloved hands: brick-red work mitts with a thumb, a finger seam and a
  // pale cuff — a hand shape, not a red dot.
  const drawGlove = (gx, gy) => {
    ctx.fillStyle = '#b03a1a';
    ctx.strokeStyle = '#5e1f0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx - 8, gy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(94,31,14,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx - 4, gy + 8);
    ctx.lineTo(gx - 4, gy - 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(243,230,200,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy - 9);
    ctx.lineTo(gx + 8, gy - 9);
    ctx.stroke();
  };
  drawGlove(-41, 112);
  drawGlove(41 - raise * 0.3, 112 - raise);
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
  ctx.ellipse(-24, 40, 5, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Moonlit rim light on the window side of her body, so Laras never
  // sinks into the dark room: a pale edge on hair, shoulder and arm.
  ctx.strokeStyle = 'rgba(244,232,194,0.55)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-5, -7, 14, Math.PI * 0.75, Math.PI * 1.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-44, 44);
  ctx.quadraticCurveTo(-53, 74, -47, 104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-40, 70);
  ctx.lineTo(-34, 126);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244,232,194,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-44, 46);
  ctx.quadraticCurveTo(-50, 72, -46, 100);
  ctx.stroke();

  ctx.restore();
}
