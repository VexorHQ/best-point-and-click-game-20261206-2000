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

// A watering-can icon: a squat can with a handle and a long rose spout,
// blue when full, dull grey-green when empty.
export function drawWateringCanIcon(ctx, x, y, w, h, full) {
  const body = full ? '#3d7ea6' : '#7d8a7a';
  const dark = full ? '#245a7d' : '#55604f';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = body;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  // Body.
  ctx.beginPath();
  ctx.roundRect(6, 12, w - 12, h - 18, 5);
  ctx.fill();
  ctx.stroke();
  // Handle across the top.
  ctx.beginPath();
  ctx.roundRect(10, 4, w - 20, 10, 4);
  ctx.fill();
  ctx.stroke();
  // Long spout with a rose head.
  ctx.beginPath();
  ctx.moveTo(w - 12, 16);
  ctx.lineTo(w - 2, 6);
  ctx.lineTo(w - 2, 18);
  ctx.lineTo(w - 12, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(w - 2, 12, 4, 0, Math.PI * 2);
  ctx.fill();
  // Fill line when full.
  if (full) {
    ctx.fillStyle = '#a8d8f0';
    ctx.beginPath();
    ctx.roundRect(10, 20, w - 20, 6, 3);
    ctx.fill();
  } else {
    ctx.strokeStyle = dark;
    ctx.beginPath();
    ctx.moveTo(10, 26);
    ctx.lineTo(w - 10, 26);
    ctx.stroke();
  }
  ctx.restore();
}

// A fertilizer-bottle icon: a small green bottle with a cap and a label.
export function drawFertilizerIcon(ctx, x, y, w, h, owned) {
  ctx.save();
  ctx.translate(x, y);
  const glass = owned ? '#4a7d3a' : '#8a8578';
  const label = owned ? '#f3e6c8' : '#6b6558';
  // Cap.
  ctx.fillStyle = owned ? '#2c5a44' : '#5a554a';
  ctx.fillRect(w / 2 - 6, 2, 12, 8);
  // Bottle body.
  ctx.fillStyle = glass;
  ctx.strokeStyle = owned ? '#2c5a44' : '#5a554a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 12, 10, 24, h - 14, 5);
  ctx.fill();
  ctx.stroke();
  // Neck.
  ctx.fillRect(w / 2 - 5, 8, 10, 5);
  // Label with a tiny leaf.
  ctx.fillStyle = label;
  ctx.fillRect(w / 2 - 9, h / 2 - 2, 18, 12);
  ctx.fillStyle = owned ? '#4a7d3a' : '#5a554a';
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2 + 4, 4, 6, 0.5, 0, Math.PI * 2);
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
    drawFertilizerIcon(ctx, 0, 0, canvas.width, canvas.height, state.hasFertilizer);
  }
}
