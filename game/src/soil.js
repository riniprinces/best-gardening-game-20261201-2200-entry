// Soil: the twelve beds. Water and weeds carry between days — a bed you water
// today is still damp tomorrow, and a weed left alone stalls its crop.
export const COLS = 4;
export const ROWS = 3;
export const PLOT_COUNT = COLS * ROWS;

export function newPlot() {
  return { crop: null, growth: 0, water: 40, weed: false, justWatered: 0 };
}

export function newBeds() {
  return Array.from({ length: PLOT_COUNT }, () => newPlot());
}

// Overnight: water evaporates, rain soaks everything, weeds may sprout.
export function overnightSoil(beds, weather, rng) {
  for (const plot of beds) {
    if (weather === 'rain') {
      plot.water = 100;
    } else {
      plot.water = Math.max(0, plot.water - 25);
    }
    plot.justWatered = 0;
    if (plot.crop && !plot.weed && rng() < 0.14) plot.weed = true;
  }
}

export function plantSeed(plot, cropId) {
  plot.crop = cropId;
  plot.growth = 0;
  plot.weed = false;
}

export function waterPlot(plot) {
  plot.water = Math.min(100, plot.water + 55);
  plot.justWatered = 1;
}

export function clearWeed(plot) {
  plot.weed = false;
}

export function digUp(plot) {
  plot.crop = null;
  plot.growth = 0;
  plot.weed = false;
  plot.water = Math.max(plot.water, 30);
}
