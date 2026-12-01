// Verdant Acres — main loop and game state.
// Plant seeds, water the beds, pull weeds, harvest at the right moment, and
// beat the 28-day spring. Water and soil carry between days; each week the
// town pays double for one crop, so what you plant is a real choice.
import { CROPS, CROP_ORDER, dailyGrowth, stageOf } from './crops.js';
import { newBeds, overnightSoil, plantSeed, waterPlot, clearWeed, digUp } from './soil.js';
import { newSeasonState, advanceSeason, SEASON } from './seasons.js';
import { newInventory, buySeed, takeSeed, sellHarvest } from './inventory.js';
import { render, W, H } from './render.js';
import { hitTest, moveCursor } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// Seeded random: ?seed=1 replays the same garden; no seed means a fresh one.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? Date.now() % 2147483647);
const rng = mulberry32(seed);

const s = {
  beds: newBeds(),
  season: newSeasonState(rng),
  inv: newInventory(),
  tool: 'can',
  selectedSeed: 'tomato',
  cursorIndex: 0,
  hover: null,
  mouse: null,
  message: 'Welcome to Verdant Acres! Pick the watering can, then click a bed.',
};

function setMessage(msg) {
  s.message = msg;
  statusEl.textContent = msg;
}

function useToolOnPlot(index) {
  const plot = s.beds[index];
  if (s.tool === 'can') {
    if (!plot.crop) { setMessage('Nothing to water here — plant a seed first!'); sfx.error(); return; }
    if (plot.water >= 95) { setMessage('This bed is already soaked.'); sfx.error(); return; }
    waterPlot(plot);
    setMessage(`Watered the ${CROPS[plot.crop].name}. Nice and damp now.`);
    sfx.water();
  } else if (s.tool === 'seed') {
    if (plot.crop) { setMessage('Something already grows here — pick another bed.'); sfx.error(); return; }
    if (!takeSeed(s.inv, s.selectedSeed)) {
      setMessage(`Out of ${CROPS[s.selectedSeed].name} seeds — press B to buy one (${CROPS[s.selectedSeed].price}c).`);
      sfx.error();
      return;
    }
    plantSeed(plot, s.selectedSeed);
    setMessage(`Planted ${CROPS[s.selectedSeed].name} — it needs ${CROPS[s.selectedSeed].days} day(s) and steady water.`);
    sfx.plant();
  } else if (s.tool === 'harvest') {
    if (!plot.crop || stageOf(plot) < 4) { setMessage('Nothing ripe here yet — wait for the golden READY ring.'); sfx.error(); return; }
    const cropId = plot.crop;
    const value = sellHarvest(s.inv, cropId, s.season.demand);
    const bonus = cropId === s.season.demand ? ' — DOUBLE, the town wanted it this week!' : '.';
    setMessage(`Harvested ${CROPS[cropId].name} for ${value} coins${bonus}`);
    sfx.harvest();
    setTimeout(() => sfx.coin(), 120);
    if (CROPS[cropId].regrows) {
      plot.growth = 0.55; // strawberries regrow: back to budding, pick again.
    } else {
      plot.crop = null;
      plot.growth = 0;
    }
  } else if (s.tool === 'shovel') {
    if (plot.weed) {
      clearWeed(plot);
      setMessage('Weeds pulled — the crop can breathe again.');
      sfx.weed();
    } else if (plot.crop) {
      digUp(plot);
      setMessage('Dug up the bed. Fresh soil, ready for a new seed.');
      sfx.weed();
    } else {
      setMessage('An empty bed — nothing to dig up.');
      sfx.error();
    }
  }
}

function endDay() {
  if (s.season.seasonOver) return;
  for (const plot of s.beds) {
    if (plot.crop) plot.growth = Math.min(1, plot.growth + dailyGrowth(plot));
  }
  overnightSoil(s.beds, s.season.weather, rng);
  advanceSeason(s.season, rng);
  if (s.season.seasonOver) {
    setMessage(`Season over! You earned ${s.inv.earned} coins and picked ${s.inv.harvested} crops. Press R to play again.`);
  } else {
    const weatherMsg = s.season.weather === 'rain' ? 'Rain overnight — every bed is soaked!' : s.season.weather === 'cloudy' ? 'A cloudy morning.' : 'A sunny morning in the garden.';
    setMessage(`Day ${s.season.day} of ${SEASON.days}. ${weatherMsg}`);
  }
  sfx.daybreak();
}

function resetGame() {
  s.beds = newBeds();
  s.season = newSeasonState(rng);
  s.inv = newInventory();
  s.tool = 'can';
  s.selectedSeed = 'tomato';
  s.cursorIndex = 0;
  setMessage('A fresh spring! Plant seeds, keep the beds watered, harvest at READY.');
}

// ---- Pointer ----
function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener('pointermove', (e) => {
  const p = canvasPos(e);
  s.mouse = p;
  s.hover = hitTest(s, p.x, p.y);
});
canvas.addEventListener('pointerleave', () => { s.mouse = null; s.hover = null; });
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  s.mouse = p;
  const hit = hitTest(s, p.x, p.y);
  if (!hit) return;
  if (hit.kind === 'plot') {
    s.cursorIndex = hit.index;
    useToolOnPlot(hit.index);
  } else if (hit.kind === 'tool') {
    s.tool = hit.tool;
    setMessage(`Tool: ${hit.tool === 'can' ? 'Watering Can' : hit.tool === 'seed' ? 'Plant Seeds' : hit.tool === 'harvest' ? 'Harvest' : 'Shovel'} — click a bed to use it.`);
    sfx.click();
  } else if (hit.kind === 'seed') {
    s.selectedSeed = hit.crop;
    s.tool = 'seed';
    setMessage(`${CROPS[hit.crop].name} selected. ${CROPS[hit.crop].blurb}`);
    sfx.click();
  } else if (hit.kind === 'endday') {
    endDay();
  }
});

// ---- Keyboard ----
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === '1') { s.tool = 'can'; setMessage('Tool: Watering Can.'); }
  else if (k === '2') { s.tool = 'seed'; setMessage('Tool: Plant Seeds — click a seed packet first, then a bed.'); }
  else if (k === '3') { s.tool = 'harvest'; setMessage('Tool: Harvest — click a READY crop.'); }
  else if (k === '4') { s.tool = 'shovel'; setMessage('Tool: Shovel — pull weeds or dig a bed up.'); }
  else if (k === 'b') {
    if (buySeed(s.inv, s.selectedSeed)) {
      setMessage(`Bought a ${CROPS[s.selectedSeed].name} seed for ${CROPS[s.selectedSeed].price} coins.`);
      sfx.coin();
    } else {
      setMessage(`Not enough coins for a ${CROPS[s.selectedSeed].name} seed (${CROPS[s.selectedSeed].price}c).`);
      sfx.error();
    }
  } else if (k === 'n') endDay();
  else if (k === 'r' && s.season.seasonOver) resetGame();
  else if (k === 'm') { const m = toggleMute(); setMessage(m ? 'Sound off.' : 'Sound on.'); }
  else if (k === 'arrowleft' || k === 'a') moveCursor(s, -1, 0);
  else if (k === 'arrowright' || k === 'd') moveCursor(s, 1, 0);
  else if (k === 'arrowup' || k === 'w') moveCursor(s, 0, -1);
  else if (k === 'arrowdown' || k === 's') moveCursor(s, 0, 1);
  else if (k === ' ' || k === 'enter') { e.preventDefault(); useToolOnPlot(s.cursorIndex); }
  else if (k >= '1' && k <= '6' && e.shiftKey) {
    const id = CROP_ORDER[Number(k) - 1];
    s.selectedSeed = id;
    s.tool = 'seed';
    setMessage(`${CROPS[id].name} selected.`);
  }
});

// ---- Staging (?shot=...) and loop ----
const shot = params.get('shot');
if (shot) applyShot(s, shot);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function frame(t) {
  render(ctx, s, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setMessage(s.message);
