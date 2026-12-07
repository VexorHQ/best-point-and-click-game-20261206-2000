// inventory-items.js — the two objects in the inventory strip. The botanist
// starts with her empty watering can; the liquid fertilizer waits on the
// seed rack. Each item knows how to draw its own small icon, so the strip,
// the dialogue and the puzzle all show the same object.

export const ITEM_ORDER = ['wateringcan', 'fertilizer'];

export const ITEMS = {
  wateringcan: {
    id: 'wateringcan',
    name: 'Kaleng siram',
    emptyLabel: 'Kaleng siram (kosong)',
    fullLabel: 'Kaleng siram (penuh)',
    hint: 'Kaleng siram, masih kosong',
    key: '4',
  },
  fertilizer: {
    id: 'fertilizer',
    name: 'Pupuk cair',
    emptyLabel: 'Pupuk cair',
    fullLabel: 'Pupuk cair',
    hint: 'Belum diambil dari rak',
    key: '5',
  },
};

// A watering-can icon: a squat wide can with a handle and a long rose
// spout, blue when full, dull grey-green when empty — plus a water droplet
// badge, so it never reads as the fertilizer bottle at a glance.
export function drawWateringCanIcon(ctx, x, y, w, h, full) {
  const body = full ? '#3d7ea6' : '#7d8a7a';
  const dark = full ? '#245a7d' : '#55604f';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = body;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  // Body, wider than the bottle so the silhouette differs.
  ctx.beginPath();
  ctx.roundRect(2, 12, w - 8, h - 18, 5);
  ctx.fill();
  ctx.stroke();
  // Handle across the top.
  ctx.beginPath();
  ctx.roundRect(8, 4, w - 18, 10, 4);
  ctx.fill();
  ctx.stroke();
  // Long spout with a rose head, reaching past the body's right edge.
  ctx.beginPath();
  ctx.moveTo(w - 10, 16);
  ctx.lineTo(w + 2, 4);
  ctx.lineTo(w + 2, 18);
  ctx.lineTo(w - 10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(w + 1, 11, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Water droplet badge on the body.
  ctx.fillStyle = full ? '#a8d8f0' : '#aab5a2';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 4, 26);
  ctx.quadraticCurveTo(w / 2 - 9, 34, w / 2 - 4, 38);
  ctx.quadraticCurveTo(w / 2 + 1, 34, w / 2 - 4, 26);
  ctx.fill();
  // Fill line when full.
  if (full) {
    ctx.fillStyle = '#a8d8f0';
    ctx.beginPath();
    ctx.roundRect(8, 42, w - 16, 4, 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = dark;
    ctx.beginPath();
    ctx.moveTo(8, 42);
    ctx.lineTo(w - 8, 42);
    ctx.stroke();
  }
  ctx.restore();
}

// A fertilizer-bottle icon: a tall narrow bottle with an amber cap and a
// cream label marked with a droplet — a different silhouette from the wide
// watering can, so the two are never confused at a glance.
export function drawFertilizerIcon(ctx, x, y, w, h, owned) {
  ctx.save();
  ctx.translate(x, y);
  const glass = owned ? '#4a7d3a' : '#8a8578';
  const label = owned ? '#f3e6c8' : '#6b6558';
  // Amber cap.
  ctx.fillStyle = owned ? '#c98a2e' : '#5a554a';
  ctx.fillRect(w / 2 - 5, 2, 10, 8);
  // Tall narrow bottle body.
  ctx.fillStyle = glass;
  ctx.strokeStyle = owned ? '#2c5a44' : '#5a554a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 9, 10, 18, h - 14, 5);
  ctx.fill();
  ctx.stroke();
  // Neck.
  ctx.fillRect(w / 2 - 4, 8, 8, 5);
  // Label with a droplet mark.
  ctx.fillStyle = label;
  ctx.fillRect(w / 2 - 7, h / 2 - 2, 14, 13);
  ctx.fillStyle = owned ? '#2c5a44' : '#5a554a';
  ctx.beginPath();
  ctx.moveTo(w / 2, h / 2 + 1);
  ctx.quadraticCurveTo(w / 2 - 3.5, h / 2 + 6, w / 2, h / 2 + 9);
  ctx.quadraticCurveTo(w / 2 + 3.5, h / 2 + 6, w / 2, h / 2 + 1);
  ctx.fill();
  ctx.restore();
}

// Draw one inventory icon onto a small canvas, for the strip.
export function drawItemIcon(canvas, itemId, state) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (itemId === 'wateringcan') {
    drawWateringCanIcon(ctx, 0, 0, canvas.width, canvas.height, state.canFull);
  } else {
    // Once applied, the bottle is empty: the strip must not still show
    // a full bottle after the fertilizer is gone.
    drawFertilizerIcon(ctx, 0, 0, canvas.width, canvas.height,
      state.hasFertilizer && !state.fertilizerApplied);
  }
}
