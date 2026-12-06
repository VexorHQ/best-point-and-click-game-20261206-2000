// inventory-items.js — the two objects in the inventory strip. The keeper
// starts with his empty jerrycan; the spare wick waits in the workbench
// drawer. Each item knows how to draw its own small icon, so the strip, the
// dialogue and the puzzle all show the same object.

export const ITEM_ORDER = ['jerrycan', 'wick'];

export const ITEMS = {
  jerrycan: {
    id: 'jerrycan',
    name: 'Jeriken',
    emptyLabel: 'Jeriken (kosong)',
    fullLabel: 'Jeriken (penuh)',
    hint: 'Jeriken minyak, masih kosong',
    key: '4',
  },
  wick: {
    id: 'wick',
    name: 'Sumbu cadangan',
    emptyLabel: 'Sumbu cadangan',
    fullLabel: 'Sumbu cadangan',
    hint: 'Belum diambil dari laci',
    key: '5',
  },
};

// A jerrycan icon: a squat can with a handle and a spout, amber when full,
// dull grey-green when empty.
export function drawJerrycanIcon(ctx, x, y, w, h, full) {
  const body = full ? '#c98a2e' : '#7d8a7a';
  const dark = full ? '#8a5c16' : '#55604f';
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
  // Spout.
  ctx.beginPath();
  ctx.moveTo(w - 12, 16);
  ctx.lineTo(w - 2, 8);
  ctx.lineTo(w - 2, 20);
  ctx.lineTo(w - 12, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Fill line when full.
  if (full) {
    ctx.fillStyle = '#ffd97a';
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

// A spare wick icon: a coil of pale cord with one loose end.
export function drawWickIcon(ctx, x, y, w, h, owned) {
  ctx.save();
  ctx.translate(x, y);
  const rope = owned ? '#e8d9b0' : '#8a8578';
  ctx.strokeStyle = rope;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  // Three loops of the coil.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 2, 12 - i * 3, 0.4, Math.PI * 2 - 0.4);
    ctx.stroke();
  }
  // Loose end curling up.
  ctx.beginPath();
  ctx.moveTo(w / 2 + 10, h / 2 - 6);
  ctx.quadraticCurveTo(w / 2 + 18, h / 2 - 16, w / 2 + 12, h / 2 - 22);
  ctx.stroke();
  ctx.restore();
}

// Draw one inventory icon onto a small canvas, for the strip.
export function drawItemIcon(canvas, itemId, state) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (itemId === 'jerrycan') {
    drawJerrycanIcon(ctx, 0, 0, canvas.width, canvas.height, state.canFull);
  } else {
    drawWickIcon(ctx, 0, 0, canvas.width, canvas.height, state.hasWick);
  }
}
