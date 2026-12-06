// keeper-sprite.js — Darma, the lighthouse keeper, drawn in code. He reads
// by silhouette: broad shoulders, a navy peacoat with brass buttons, a flat
// cap, a grey mustache. He breathes, and he reaches toward the lamp when the
// player uses an item on it.

import { KEEPER_FOOT, KEEPER_HEIGHT, PALETTE } from './game-config.js';

// reach: 0 at rest, 1 with his arm raised toward the lamp. bob: idle breath.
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
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.roundRect(-26, 186, 22, 16, 4);
  ctx.roundRect(4, 186, 22, 16, 4);
  ctx.fill();
  // Trousers.
  ctx.fillStyle = '#232c3a';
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
  // Peacoat: broad shoulders, tapering to the waist.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-40, 66);
  ctx.quadraticCurveTo(-44, 40, -28, 34);
  ctx.lineTo(28, 34);
  ctx.quadraticCurveTo(44, 40, 40, 66);
  ctx.lineTo(34, 128);
  ctx.lineTo(-34, 128);
  ctx.closePath();
  ctx.fill();
  // Coat collar and brass buttons.
  ctx.fillStyle = '#1d2a3c';
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(0, 48);
  ctx.lineTo(14, 34);
  ctx.lineTo(10, 28);
  ctx.lineTo(-10, 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (const y of [60, 80, 100, 118]) {
    ctx.beginPath();
    ctx.arc(-8, y, 3, 0, Math.PI * 2);
    ctx.arc(8, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(-34, 122, 68, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-5, 122, 10, 8);
  // Left arm, hanging at his side. A darker edge keeps the sleeve readable
  // against the coat; a brass cuff marks the wrist.
  ctx.strokeStyle = '#1d2a3c';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, 48);
  ctx.lineTo(-42, 108);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-36, 48);
  ctx.lineTo(-42, 106);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-47, 100);
  ctx.lineTo(-37, 100);
  ctx.stroke();
  // Right arm: at his side at rest, raised toward the lamp when reaching.
  const raise = reach * 52;
  ctx.strokeStyle = '#1d2a3c';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(44 - raise * 0.3, 108 - raise);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(44 - raise * 0.3, 106 - raise);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(39 - raise * 0.3, 100 - raise);
  ctx.lineTo(49 - raise * 0.3, 100 - raise);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(-42, 112, 7, 0, Math.PI * 2);
  ctx.arc(44 - raise * 0.3, 112 - raise, 7, 0, Math.PI * 2);
  ctx.fill();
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
  // Grey mustache and weathered lines.
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.ellipse(-5, 12, 7, 3, -0.2, 0, Math.PI * 2);
  ctx.ellipse(5, 12, 7, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(-6, -2);
  ctx.moveTo(6, -2);
  ctx.lineTo(12, -2);
  ctx.stroke();
  // Eyes, looking up toward the lamp.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(-6, 2, 2, 0, Math.PI * 2);
  ctx.arc(6, 2, 2, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap with a brass badge.
  ctx.fillStyle = PALETTE.keeperCap;
  ctx.beginPath();
  ctx.ellipse(0, -8, 19, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-19, -8);
  ctx.lineTo(19, -8);
  ctx.lineTo(14, -16);
  ctx.quadraticCurveTo(0, -20, -14, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -12, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
