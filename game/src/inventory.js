// Inventory: seed packets, the harvest basket, and coins. Seeds cost coins;
// harvests sell for coins at once (the market stall buys on the spot).
import { CROPS, CROP_ORDER, harvestValue } from './crops.js';

export function newInventory() {
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = 0;
  seeds.lettuce = 4;
  seeds.carrot = 3;
  seeds.tomato = 3;
  seeds.strawberry = 1;
  seeds.sunflower = 1;
  seeds.pumpkin = 1;
  const harvest = {};
  for (const id of CROP_ORDER) harvest[id] = 0;
  return { seeds, harvest, coins: 24, earned: 0, harvested: 0 };
}

export function buySeed(inv, cropId) {
  const cost = CROPS[cropId].price;
  if (inv.coins < cost) return false;
  inv.coins -= cost;
  inv.seeds[cropId] += 1;
  return true;
}

export function takeSeed(inv, cropId) {
  if (inv.seeds[cropId] <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

export function sellHarvest(inv, cropId, demandCrop) {
  const value = harvestValue(cropId, demandCrop);
  inv.harvest[cropId] += 1;
  inv.harvested += 1;
  inv.coins += value;
  inv.earned += value;
  return value;
}

export function basketTotal(inv) {
  return CROP_ORDER.reduce((n, id) => n + inv.harvest[id], 0);
}
