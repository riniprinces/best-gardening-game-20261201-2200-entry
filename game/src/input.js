// Input: mouse + keyboard. Click a bed to use the tool in hand; click a seed
// packet to pick it; arrow keys move the bed cursor, Space/Enter uses the tool.
import { GEO, plotRect } from './render.js';
import { COLS, ROWS } from './soil.js';
import { CROP_ORDER } from './crops.js';

export function hitTest(s, x, y) {
  // Plots.
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = plotRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return { kind: 'plot', index: row * COLS + col };
      }
    }
  }
  // Tool belt.
  if (y >= GEO.toolY && y <= GEO.toolY + GEO.toolH) {
    const tools = ['can', 'seed', 'harvest', 'shovel'];
    const i = Math.floor((x - GEO.panelX) / 142);
    if (i >= 0 && i < 4) return { kind: 'tool', tool: tools[i] };
  }
  // Seed shop packets.
  if (y >= GEO.shopY + 36 && y <= GEO.shopY + 36 + 2 * 66) {
    const col = Math.floor((x - GEO.panelX - 16) / 182);
    const row = Math.floor((y - GEO.shopY - 36) / 66);
    if (col >= 0 && col < 3 && row >= 0 && row < 2) {
      const id = CROP_ORDER[row * 3 + col];
      if (id) return { kind: 'seed', crop: id };
    }
  }
  // End Day button.
  const e = GEO.endDay;
  if (x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h) return { kind: 'endday' };
  return null;
}

export function moveCursor(s, dx, dy) {
  let idx = s.cursorIndex ?? 0;
  const col = idx % COLS;
  const row = Math.floor(idx / COLS);
  const nc = Math.min(COLS - 1, Math.max(0, col + dx));
  const nr = Math.min(ROWS - 1, Math.max(0, row + dy));
  s.cursorIndex = nr * COLS + nc;
}
