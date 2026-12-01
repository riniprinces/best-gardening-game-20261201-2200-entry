// Crops of Verdant Acres: what each plant is, how long it takes, what it pays,
// and how it looks at every stage. Original plants, drawn procedurally — no images.
export const CROPS = {
  lettuce: {
    name: 'Lettuce', short: 'Lettuce', days: 1, price: 3, sell: 4,
    seedCost: 1, color: '#7ed957', fruit: '#a8e063', blurb: 'Fast and cheap. Ready tomorrow.',
  },
  carrot: {
    name: 'Carrot', short: 'Carrot', days: 2, price: 2, sell: 6,
    seedCost: 2, color: '#ff8c42', fruit: '#ff7b24', blurb: 'Two days underground, then a crisp pull.',
  },
  tomato: {
    name: 'Tomato', short: 'Tomato', days: 3, price: 3, sell: 9,
    seedCost: 3, color: '#e63946', fruit: '#ff4d4d', blurb: 'The reliable earner. Three days to red.',
  },
  strawberry: {
    name: 'Strawberry', short: 'Strawb.', days: 3, price: 4, sell: 12,
    seedCost: 4, color: '#ff5d8f', fruit: '#ff2e63', blurb: 'Regrows after harvest — pick it twice.',
    regrows: true,
  },
  sunflower: {
    name: 'Sunflower', short: 'Sunflwr', days: 4, price: 4, sell: 14,
    seedCost: 4, color: '#ffd23f', fruit: '#ffbf00', blurb: 'Tall, golden, and worth the wait.',
  },
  pumpkin: {
    name: 'Pumpkin', short: 'Pumpkin', days: 5, price: 5, sell: 20,
    seedCost: 5, color: '#ff7b00', fruit: '#ff8c1a', blurb: 'Five slow days for the biggest payday.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];

// Growth stage of a plot: 0 sprout, 1 leaves, 2 buds, 3 fruiting, 4 ready.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 4;
  return Math.min(3, Math.floor(plot.growth * 4));
}

// Daily growth: a watered, weed-free bed grows; a dry or weedy bed stalls.
export function dailyGrowth(plot) {
  if (!plot.crop) return 0;
  if (plot.weed) return 0;
  if (plot.water < 25) return 0;
  const crop = CROPS[plot.crop];
  let step = 1 / crop.days;
  if (plot.water >= 60) step *= 1.25; // well-watered beds grow a little faster
  return step;
}

// Coins a harvest pays, before the week's market demand doubles it.
export function harvestValue(cropId, demandCrop) {
  const base = CROPS[cropId].sell;
  return cropId === demandCrop ? base * 2 : base;
}
