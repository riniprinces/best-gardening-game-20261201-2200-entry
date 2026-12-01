// Render: every pixel of Verdant Acres on one canvas — the beds as the hero,
// the tool belt, seed shop, harvest basket and season calendar beside them,
// and the watering can (or other tool) drawn in the player's hand.
import { CROPS, CROP_ORDER, stageOf } from './crops.js';
import { COLS, ROWS } from './soil.js';
import { SEASON, weekOf } from './seasons.js';
import { basketTotal } from './inventory.js';

export const W = 1280;
export const H = 720;

// Geometry the input handler shares (hit-testing uses the same numbers).
export const GEO = {
  plotW: 150, plotH: 148, plotGapX: 14, plotGapY: 16,
  gardenX: 24, gardenY: 92,
  panelX: 692, panelW: 564,
  toolY: 92, toolH: 64,
  shopY: 172, shopH: 176,
  basketY: 364, basketH: 92,
  calY: 472, calH: 148,
  endDay: { x: 692, y: 636, w: 564, h: 52 },
};

export function plotRect(col, row) {
  return {
    x: GEO.gardenX + col * (GEO.plotW + GEO.plotGapX),
    y: GEO.gardenY + row * (GEO.plotH + GEO.plotGapY),
    w: GEO.plotW, h: GEO.plotH,
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 700, align = 'left', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn from its crop and stage — recognisable at every stage.
export function drawPlant(ctx, cropId, stage, cx, soilY, s, t) {
  const crop = CROPS[cropId];
  const sway = Math.sin(t / 700 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, soilY);
  ctx.scale(s, s);
  if (stage === 0) {
    leaf(ctx, -4, -4, 12, -0.7, '#6fbf4a');
    leaf(ctx, 4, -4, 12, 0.7, '#7ed957');
    ctx.strokeStyle = '#4e9a33';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
  } else if (stage === 1) {
    ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
    leaf(ctx, 0, -12, 18, -0.9, '#5cb531');
    leaf(ctx, 0, -16, 18, 0.9, '#6fbf4a');
    leaf(ctx, 0, -20, 14, -0.2, '#7ed957');
  } else if (stage === 2) {
    ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
    leaf(ctx, -6, -14, 22, -1.0, '#4e9a33');
    leaf(ctx, 6, -14, 22, 1.0, '#5cb531');
    leaf(ctx, 0, -24, 20, 0.1, '#6fbf4a');
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.arc(-8, -32, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -30, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -36, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    // Stages 3 (fruiting) and 4 (ready): each crop has its own silhouette.
    const ready = stage === 4;
    if (cropId === 'sunflower') {
      ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -30, 2, -52); ctx.stroke();
      leaf(ctx, -2, -24, 22, -1.1, '#4e9a33');
      leaf(ctx, 4, -32, 20, 0.9, '#5cb531');
      ctx.translate(2, -58);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 15, Math.sin(a) * 15, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-5 + i * 2.5, -4 + (i % 2) * 6, 1.4, 0, Math.PI * 2); ctx.fill(); }
    } else if (cropId === 'pumpkin') {
      ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -8, -24, -2); ctx.stroke();
      leaf(ctx, -12, -8, 20, -0.6, '#4e9a33');
      leaf(ctx, 8, -6, 18, 0.8, '#5cb531');
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(10, -12, ready ? 24 : 19, ready ? 18 : 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d35400'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(10, -12, 12, 14, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(6, -32, 5, 8);
    } else if (cropId === 'carrot') {
      for (let i = -2; i <= 2; i++) {
        leaf(ctx, i * 4, -18, 20 - Math.abs(i) * 2, i * 0.35, i % 2 ? '#5cb531' : '#4e9a33');
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(7, -4); ctx.lineTo(0, ready ? 12 : 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e56b1f';
      ctx.fillRect(-4, 0, 8, 2);
    } else if (cropId === 'lettuce') {
      ctx.fillStyle = '#8fd14f';
      ctx.beginPath(); ctx.arc(-8, -10, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -10, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a8e063';
      ctx.beginPath(); ctx.arc(0, -16, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.arc(-4, -20, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -18, 5, 0, Math.PI * 2); ctx.fill();
    } else if (cropId === 'strawberry') {
      ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -18); ctx.moveTo(0, 0); ctx.lineTo(8, -18); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
      leaf(ctx, -10, -12, 16, -0.9, '#4e9a33');
      leaf(ctx, 10, -12, 16, 0.9, '#5cb531');
      leaf(ctx, 0, -20, 16, 0, '#6fbf4a');
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-10, -26], [8, -28], [0, -32], [-2, -22]]) {
        ctx.beginPath(); ctx.arc(dx, dy, ready ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-11, -28, 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -30, 1.2, 0, Math.PI * 2); ctx.fill();
    } else { // tomato
      ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -20, 0, -38); ctx.stroke();
      leaf(ctx, -4, -16, 20, -1.0, '#4e9a33');
      leaf(ctx, 4, -22, 20, 1.0, '#5cb531');
      leaf(ctx, 0, -30, 16, 0.2, '#6fbf4a');
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-10, -30, 7], [10, -26, 7], [0, -40, ready ? 8 : 6]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    }
    if (ready) {
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(0, -24, 46, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawWeed(ctx, x, y) {
  ctx.strokeStyle = '#7a8c5a';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 5, y);
    ctx.quadraticCurveTo(x + i * 7, y - 14, x + i * 9, y - 22 - Math.abs(i));
    ctx.stroke();
  }
  ctx.fillStyle = '#5d6b45';
  ctx.beginPath(); ctx.arc(x, y - 4, 3, 0, Math.PI * 2); ctx.fill();
}

function drawWaterCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#3d8bfd';
  rr(ctx, -16, -12, 30, 22, 6); ctx.fill();
  ctx.fillStyle = '#2f6fd6';
  ctx.fillRect(-16, -12, 30, 6);
  ctx.strokeStyle = '#2f6fd6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(28, -10, 30, 2); ctx.stroke();
  ctx.fillStyle = '#7fb8ff';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(31 + i * 2, 6 + i * 4, 1.8, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#2f6fd6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-26, -14, -24, 2); ctx.stroke();
  ctx.restore();
}

function drawDrops(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(80,160,255,0.85)';
  for (let i = 0; i < 6; i++) {
    const dy = ((t / 14 + i * 17) % 60);
    const dx = Math.sin(i * 2.3) * 8;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 2.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function render(ctx, s, t) {
  // Sky-grass backdrop.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#5b9e46');
  g.addColorStop(1, '#3d7a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Grass texture dots.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % W;
    const y = 80 + ((i * 89) % 620);
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Top bar ----
  ctx.fillStyle = 'rgba(20,40,18,0.55)';
  ctx.fillRect(0, 0, W, 72);
  text(ctx, '🌻 VERDANT ACRES', 24, 38, 30, '#fff8e7', 800, 'left', 'Georgia, serif');
  text(ctx, 'a gardening game', 330, 40, 15, '#cfe8b8', 600);
  const dayLabel = s.season.seasonOver ? 'Season complete!' : `Day ${s.season.day} / ${SEASON.days} · ${SEASON.name}`;
  text(ctx, dayLabel, 640, 38, 20, '#ffffff', 800, 'center');
  const weatherIcon = s.season.weather === 'rain' ? '🌧 Rain' : s.season.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  text(ctx, weatherIcon, 800, 38, 18, '#eaf6ff', 700, 'center');
  text(ctx, `🪙 ${s.inv.coins} coins`, 1000, 38, 20, '#ffd23f', 800, 'center');
  text(ctx, `★ ${s.inv.earned} earned`, 1150, 38, 18, '#ffffff', 700, 'center');
  // Season progress bar.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, 640, 56, 300, 6, 3); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  rr(ctx, 640, 56, 300 * (s.season.seasonOver ? 1 : (s.season.day - 1) / SEASON.days), 6, 3); ctx.fill();

  // ---- Garden beds ----
  text(ctx, 'YOUR GARDEN', 24, 84, 13, '#eaf6d8', 800);
  text(ctx, 'click a bed to use the tool in hand', 140, 84, 12, '#cfe8b8', 500);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const plot = s.beds[row * COLS + col];
      const r = plotRect(col, row);
      const hovered = s.hover && s.hover.kind === 'plot' && s.hover.index === row * COLS + col;
      const cursor = s.cursorIndex === row * COLS + col;
      // Soil.
      ctx.fillStyle = hovered || cursor ? '#8a5a2b' : '#6b4423';
      rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
      ctx.fillStyle = '#7d4f27';
      rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 9); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(r.x + 14 + ((i * 53) % (r.w - 28)), r.y + 16 + ((i * 37) % (r.h - 40)), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const stage = stageOf(plot);
      if (plot.crop) {
        drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 34, 1.05, t);
        if (stage === 4) {
          ctx.fillStyle = '#ffd23f';
          rr(ctx, r.x + r.w / 2 - 34, r.y + 8, 68, 20, 10); ctx.fill();
          text(ctx, 'READY!', r.x + r.w / 2, r.y + 19, 12, '#5a3a00', 800, 'center');
        } else {
          text(ctx, CROPS[plot.crop].name, r.x + r.w / 2, r.y + 16, 12, '#fff8e7', 700, 'center');
          text(ctx, `Day ${Math.floor(plot.growth * CROPS[plot.crop].days) + 1}/${CROPS[plot.crop].days}`, r.x + r.w / 2, r.y + 32, 11, '#e8d9b8', 600, 'center');
        }
      } else {
        text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 8, 13, '#c9a06a', 600, 'center');
        text(ctx, 'plant a seed!', r.x + r.w / 2, r.y + r.h / 2 + 12, 11, '#b98d55', 500, 'center');
      }
      if (plot.weed) {
        drawWeed(ctx, r.x + 24, r.y + r.h - 30);
        drawWeed(ctx, r.x + r.w - 24, r.y + r.h - 26);
        ctx.fillStyle = '#ff9d9d';
        rr(ctx, r.x + r.w / 2 - 30, r.y + r.h - 24, 60, 18, 9); ctx.fill();
        text(ctx, 'WEEDS!', r.x + r.w / 2, r.y + r.h - 15, 11, '#6b1010', 800, 'center');
      }
      // Water meter.
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      rr(ctx, r.x + 10, r.y + r.h - 14, r.w - 20, 8, 4); ctx.fill();
      ctx.fillStyle = plot.water >= 60 ? '#4da6ff' : plot.water >= 25 ? '#7fb8ff' : '#c96a3b';
      rr(ctx, r.x + 10, r.y + r.h - 14, (r.w - 20) * (plot.water / 100), 8, 4); ctx.fill();
      if (plot.justWatered) drawDrops(ctx, r.x + r.w / 2, r.y + r.h - 60, t);
    }
  }

  // ---- Right panel ----
  const px = GEO.panelX;
  // Tool belt.
  text(ctx, 'TOOLS  (keys 1–4)', px, 84, 13, '#eaf6d8', 800);
  const tools = [
    { id: 'can', icon: '💧', label: 'Watering Can', key: '1' },
    { id: 'seed', icon: '🌱', label: 'Plant Seeds', key: '2' },
    { id: 'harvest', icon: '🧺', label: 'Harvest', key: '3' },
    { id: 'shovel', icon: '⛏️', label: 'Shovel / Weed', key: '4' },
  ];
  tools.forEach((tool, i) => {
    const x = px + i * 142;
    const active = s.tool === tool.id;
    ctx.fillStyle = active ? '#ffd23f' : '#fff8e7';
    rr(ctx, x, GEO.toolY, 132, GEO.toolH, 12); ctx.fill();
    if (active) { ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 3; rr(ctx, x, GEO.toolY, 132, GEO.toolH, 12); ctx.stroke(); }
    text(ctx, tool.icon, x + 66, GEO.toolY + 24, 24, '#222', 700, 'center');
    text(ctx, tool.label, x + 66, GEO.toolY + 50, 11, active ? '#5a3a00' : '#4a3b28', 700, 'center');
    text(ctx, tool.key, x + 120, GEO.toolY + 12, 10, '#999', 700, 'center');
  });
  // Seed shop.
  ctx.fillStyle = '#fff8e7';
  rr(ctx, px, GEO.shopY, GEO.panelW, GEO.shopH, 14); ctx.fill();
  text(ctx, 'SEED SHOP — click a packet, then a bed  (B to buy one more)', px + 16, GEO.shopY + 20, 13, '#4a3b28', 800);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = px + 16 + (i % 3) * 182;
    const y = GEO.shopY + 36 + Math.floor(i / 3) * 66;
    const selected = s.tool === 'seed' && s.selectedSeed === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3ead2';
    rr(ctx, x, y, 172, 58, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = '#d4880f'; ctx.lineWidth = 2.5; rr(ctx, x, y, 172, 58, 10); ctx.stroke(); }
    drawPlant(ctx, id, 2, x + 26, y + 48, 0.62, t);
    text(ctx, crop.name, x + 48, y + 14, 13, '#3a2f1e', 800);
    text(ctx, `${crop.days}d · sells ${crop.sell}c${id === s.season.demand ? ' ×2!' : ''}`, x + 48, y + 32, 11, '#6b5a3a', 600);
    text(ctx, `🌱 ×${s.inv.seeds[id]}   buy ${crop.price}c`, x + 48, y + 48, 11, '#3a2f1e', 700);
  });
  // Harvest basket.
  ctx.fillStyle = '#fff8e7';
  rr(ctx, px, GEO.basketY, GEO.panelW, GEO.basketH, 14); ctx.fill();
  text(ctx, '🧺 HARVEST BASKET', px + 16, GEO.basketY + 20, 13, '#4a3b28', 800);
  text(ctx, `${basketTotal(s.inv)} picked · ${s.inv.harvested} total this season`, px + 16, GEO.basketY + 44, 12, '#6b5a3a', 600);
  let bx = px + 16;
  for (const id of CROP_ORDER) {
    if (s.inv.harvest[id] > 0) {
      drawPlant(ctx, id, 4, bx + 14, GEO.basketY + 80, 0.42, t);
      text(ctx, `×${s.inv.harvest[id]}`, bx + 32, GEO.basketY + 76, 13, '#3a2f1e', 800);
      bx += 78;
    }
  }
  if (basketTotal(s.inv) === 0) text(ctx, 'Nothing picked yet — harvest a READY crop!', px + 16, GEO.basketY + 74, 12, '#a08a64', 600);

  // Season calendar.
  ctx.fillStyle = '#fff8e7';
  rr(ctx, px, GEO.calY, GEO.panelW, GEO.calH, 14); ctx.fill();
  text(ctx, `📅 ${SEASON.name.toUpperCase()} CALENDAR — 28 DAYS`, px + 16, GEO.calY + 20, 13, '#4a3b28', 800);
  const cw = 72, ch = 20, cx0 = px + 16, cy0 = GEO.calY + 36;
  for (let d = 1; d <= SEASON.days; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = cx0 + col * (cw + 4);
    const y = cy0 + row * (ch + 3);
    const isToday = d === s.season.day && !s.season.seasonOver;
    const isPast = d < s.season.day;
    ctx.fillStyle = isToday ? '#ffd23f' : isPast ? '#d8e8c8' : '#f3ead2';
    rr(ctx, x, y, cw, ch, 6); ctx.fill();
    if (isToday) { ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 2; rr(ctx, x, y, cw, ch, 6); ctx.stroke(); }
    text(ctx, isPast ? `✓ ${d}` : `${d}`, x + cw / 2, y + ch / 2 + 1, 12, isToday ? '#5a3a00' : '#4a3b28', isToday ? 800 : 600, 'center');
  }
  const demand = CROPS[s.season.demand];
  text(ctx, `⭐ Week ${weekOf(Math.min(s.season.day, SEASON.days))} market: ${demand.name} pays DOUBLE (${demand.sell * 2}c)!`, px + 16, GEO.calY + GEO.calH - 9, 13, '#b3541e', 800);

  // End Day button.
  const e = GEO.endDay;
  ctx.fillStyle = s.season.seasonOver ? '#9aa5b1' : '#2e7d32';
  rr(ctx, e.x, e.y, e.w, e.h, 12); ctx.fill();
  text(ctx, s.season.seasonOver ? '🏁 Season complete — press R to play again' : '🌙 END DAY  (N) — water carries over, crops grow', e.x + e.w / 2, e.y + e.h / 2 + 1, 16, '#ffffff', 800, 'center');

  // Message log.
  text(ctx, s.message, 24, 700, 14, '#fff8e7', 600);
  text(ctx, 'Mouse: use tool · Keys 1–4 tools · B buy seed · N end day · M mute', 24, 664, 12, '#cfe8b8', 500);

  // Season-over overlay.
  if (s.season.seasonOver) {
    ctx.fillStyle = 'rgba(20,40,18,0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e7';
    rr(ctx, 340, 200, 600, 320, 20); ctx.fill();
    text(ctx, '🌻 Season Complete!', 640, 260, 34, '#2e7d32', 800, 'center', 'Georgia, serif');
    text(ctx, `You earned ${s.inv.earned} coins and picked ${s.inv.harvested} crops`, 640, 310, 18, '#4a3b28', 700, 'center');
    text(ctx, `in ${SEASON.days} days of ${SEASON.name}.`, 640, 336, 18, '#4a3b28', 700, 'center');
    const best = CROP_ORDER.reduce((a, b) => (s.inv.harvest[a] >= s.inv.harvest[b] ? a : b));
    text(ctx, `Most-grown crop: ${CROPS[best].name} (×${s.inv.harvest[best]})`, 640, 380, 16, '#6b5a3a', 600, 'center');
    text(ctx, 'Press R to plant a new season', 640, 440, 16, '#b3541e', 800, 'center');
  }

  // Rain overlay.
  if (s.season.weather === 'rain' && !s.season.seasonOver) {
    ctx.strokeStyle = 'rgba(160,200,255,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = (i * 173 + t / 8) % W;
      const y = (i * 97 + t / 5) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
    }
  }

  // Cursor tool in hand.
  if (s.mouse) {
    const { x, y } = s.mouse;
    if (s.tool === 'can') drawWaterCan(ctx, x, y, 1.1);
    else if (s.tool === 'seed') { drawPlant(ctx, s.selectedSeed, 1, x, y + 8, 0.9, t); }
    else if (s.tool === 'harvest') {
      ctx.fillStyle = '#b5762a';
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(x - 13, y - 2, 26, 12);
    } else {
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 8, y + 10); ctx.lineTo(x + 8, y - 8); ctx.stroke();
      ctx.fillStyle = '#c0c0c0';
      ctx.beginPath(); ctx.moveTo(x + 6, y - 10); ctx.lineTo(x + 16, y - 2); ctx.lineTo(x + 8, y + 2); ctx.closePath(); ctx.fill();
    }
  }
}
