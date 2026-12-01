// Staged states for screenshots (?shot=start|play|harvest|calendar). These are
// real renders of the game's own code: fixed seeds, fixed days, fixed beds —
// so the screenshots always show the same lively garden.
import { plantSeed, waterPlot } from './soil.js';
import { CROPS } from './crops.js';

function setPlot(s, index, cropId, growth, water, weed = false) {
  const plot = s.beds[index];
  plantSeed(plot, cropId);
  plot.growth = growth;
  plot.water = water;
  plot.weed = weed;
}

function clearBeds(s) {
  for (const plot of s.beds) {
    plot.crop = null; plot.growth = 0; plot.water = 40; plot.weed = false;
  }
}

export function applyShot(s, shot) {
  if (shot === 'start') {
    // Cover: day 3, beds at every stage, watering can in hand, calendar visible.
    s.season.day = 3;
    s.season.weather = 'sunny';
    s.season.demand = 'pumpkin';
    s.tool = 'can';
    s.selectedSeed = 'tomato';
    clearBeds(s);
    setPlot(s, 0, 'lettuce', 1, 70);
    setPlot(s, 1, 'carrot', 0.55, 85);
    setPlot(s, 2, 'tomato', 0.35, 60);
    setPlot(s, 3, 'sunflower', 0.75, 90);
    setPlot(s, 4, 'tomato', 0.9, 45);
    setPlot(s, 5, 'strawberry', 0.5, 75);
    setPlot(s, 6, 'carrot', 1, 55);
    setPlot(s, 7, 'pumpkin', 0.25, 80);
    setPlot(s, 8, 'lettuce', 0.4, 30, true);
    setPlot(s, 9, 'sunflower', 0.45, 65);
    setPlot(s, 10, 'tomato', 1, 70);
    // plot 11 stays empty: room to plant.
    s.inv.harvest.tomato = 2;
    s.inv.harvest.carrot = 1;
    s.inv.harvested = 3;
    s.inv.earned = 21;
    s.inv.coins = 31;
    s.message = 'Day 3 — your tomatoes are almost ready. Water the dry beds!';
    s.mouse = { x: 480, y: 300 };
  } else if (shot === 'play') {
    // Mid-game: day 6, rain watering everything, pumpkins coming along.
    s.season.day = 6;
    s.season.weather = 'rain';
    s.season.demand = 'tomato';
    s.tool = 'seed';
    s.selectedSeed = 'pumpkin';
    clearBeds(s);
    setPlot(s, 0, 'pumpkin', 0.6, 100);
    setPlot(s, 1, 'tomato', 1, 100);
    setPlot(s, 2, 'sunflower', 0.9, 100);
    setPlot(s, 3, 'strawberry', 0.7, 100);
    setPlot(s, 4, 'carrot', 1, 100);
    setPlot(s, 5, 'lettuce', 1, 100);
    setPlot(s, 6, 'tomato', 0.65, 100);
    setPlot(s, 7, 'pumpkin', 0.35, 100);
    setPlot(s, 8, 'carrot', 0.4, 100);
    setPlot(s, 9, 'sunflower', 0.5, 100);
    setPlot(s, 10, 'strawberry', 1, 100);
    s.inv.harvest.tomato = 3;
    s.inv.harvest.carrot = 2;
    s.inv.harvest.lettuce = 4;
    s.inv.harvested = 9;
    s.inv.earned = 58;
    s.inv.coins = 46;
    s.message = 'Rain today — every bed is soaked. A good day to plant pumpkins!';
    s.mouse = { x: 240, y: 560 };
  } else if (shot === 'harvest') {
    // Harvest time: day 9, most beds READY, basket full.
    s.season.day = 9;
    s.season.weather = 'sunny';
    s.season.demand = 'sunflower';
    s.tool = 'harvest';
    s.selectedSeed = 'tomato';
    clearBeds(s);
    setPlot(s, 0, 'tomato', 1, 60);
    setPlot(s, 1, 'carrot', 1, 55);
    setPlot(s, 2, 'sunflower', 1, 70);
    setPlot(s, 3, 'pumpkin', 0.85, 65);
    setPlot(s, 4, 'strawberry', 1, 75);
    setPlot(s, 5, 'lettuce', 1, 50);
    setPlot(s, 6, 'tomato', 1, 60);
    setPlot(s, 7, 'carrot', 1, 55);
    setPlot(s, 8, 'sunflower', 0.8, 70);
    setPlot(s, 9, 'pumpkin', 0.55, 65);
    setPlot(s, 10, 'strawberry', 1, 75);
    setPlot(s, 11, 'lettuce', 0.3, 45);
    s.inv.harvest.tomato = 4;
    s.inv.harvest.carrot = 3;
    s.inv.harvest.sunflower = 2;
    s.inv.harvest.lettuce = 5;
    s.inv.harvested = 14;
    s.inv.earned = 96;
    s.inv.coins = 88;
    s.message = 'Harvest day! Sunflowers pay DOUBLE this week — pick them first.';
    s.mouse = { x: 320, y: 250 };
  } else if (shot === 'calendar') {
    // Calendar focus: day 15, second week, demand switched to pumpkin.
    s.season.day = 15;
    s.season.weather = 'cloudy';
    s.season.demand = 'pumpkin';
    s.tool = 'can';
    s.selectedSeed = 'pumpkin';
    clearBeds(s);
    setPlot(s, 0, 'pumpkin', 0.7, 60);
    setPlot(s, 1, 'tomato', 0.5, 70);
    setPlot(s, 2, 'sunflower', 0.6, 55);
    setPlot(s, 3, 'strawberry', 1, 65);
    setPlot(s, 4, 'carrot', 1, 50);
    setPlot(s, 5, 'lettuce', 0.6, 45);
    setPlot(s, 6, 'pumpkin', 0.4, 80);
    setPlot(s, 7, 'tomato', 1, 60);
    setPlot(s, 8, 'carrot', 0.3, 70);
    setPlot(s, 9, 'sunflower', 0.9, 55);
    setPlot(s, 10, 'strawberry', 0.5, 65);
    s.inv.harvest.tomato = 5;
    s.inv.harvest.carrot = 4;
    s.inv.harvest.strawberry = 2;
    s.inv.harvested = 11;
    s.inv.earned = 74;
    s.inv.coins = 52;
    s.message = 'Week 3 — pumpkins pay double. Plant now, harvest before day 22!';
    s.mouse = { x: 960, y: 540 };
  }
  void CROPS;
  void waterPlot;
}
