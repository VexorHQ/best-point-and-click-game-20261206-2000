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
  // Left arm, hanging at her side, soil glove.
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, 48);
  ctx.lineTo(-42, 108);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-36, 48);
  ctx.lineTo(-42, 96);
  ctx.stroke();
  // Right arm: at her side at rest, raised toward the orchid when reaching.
  const raise = reach * 52;
  ctx.strokeStyle = '#7d5a3a';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(44 - raise * 0.3, 108 - raise);
  ctx.stroke();
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(44 - raise * 0.3, 96 - raise);
  ctx.stroke();
  // Gloved hands: brick-red work gloves with a dark outline, so the hands
  // read clearly against the green apron, the cream shirt and her skin.
  ctx.fillStyle = '#b03a1a';
  ctx.strokeStyle = '#5e1f0e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-42, 112, 7.5, 0, Math.PI * 2);
  ctx.arc(44 - raise * 0.3, 112 - raise, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // A pale cuff line where each glove meets the sleeve.
  ctx.strokeStyle = 'rgba(243,230,200,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-48, 106);
  ctx.lineTo(-36, 106);
  ctx.moveTo(38 - raise * 0.3, 106 - raise);
  ctx.lineTo(50 - raise * 0.3, 106 - raise);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.fillRect(-9, 18, 18, 18);
  ctx.beginPath();
  ctx.arc(0, 6, 17, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.arc(-17, 6, 4, 0, Math.PI * 2);
  ctx.arc(17, 6, 4, 0, Math.PI * 2);
  ctx.fill();
  // Hair: dark bun with a wooden pin.
  ctx.fillStyle = '#2e1e12';
  ctx.beginPath();
  ctx.arc(0, -6, 18, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8875a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -20);
  ctx.lineTo(10, -16);
  ctx.stroke();
  // Eyes, looking up toward the orchid.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(-6, 2, 2, 0, Math.PI * 2);
  ctx.arc(6, 2, 2, 0, Math.PI * 2);
  ctx.fill();
  // Soft smile.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 9, 5, 0.15 * Math.PI, 0.85 * Math.PI);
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
  ctx.arc(-6, -8, 17, Math.PI * 0.75, Math.PI * 1.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-42, 42);
  ctx.quadraticCurveTo(-46, 66, -40, 92);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-40, 70);
  ctx.lineTo(-34, 126);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244,232,194,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-38, 44);
  ctx.quadraticCurveTo(-42, 70, -38, 96);
  ctx.stroke();

  ctx.restore();
}
