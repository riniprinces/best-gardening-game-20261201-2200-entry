// Seasons: one 28-day spring, a calendar on screen, weather, and the weekly
// market demand — the crop the town pays double for this week. The choice the
// game keeps asking: plant what is fast now, or what the season rewards?
import { CROP_ORDER } from './crops.js';

export const SEASON = { name: 'Spring', days: 28, weeks: 4 };
export const WEATHERS = ['sunny', 'sunny', 'sunny', 'cloudy', 'rain'];

export function newSeasonState(rng) {
  return {
    day: 1,
    weather: 'sunny',
    demand: CROP_ORDER[Math.floor(rng() * CROP_ORDER.length)],
    demandWeek: 1,
    seasonOver: false,
  };
}

export function weekOf(day) {
  return Math.floor((day - 1) / 7) + 1;
}

export function rollWeather(rng) {
  return WEATHERS[Math.floor(rng() * WEATHERS.length)];
}

// Advance one day: new weather, and a fresh market demand each Monday (day 1, 8, 15, 22).
export function advanceSeason(season, rng) {
  season.day += 1;
  if (season.day > SEASON.days) {
    season.seasonOver = true;
    return;
  }
  season.weather = rollWeather(rng);
  const week = weekOf(season.day);
  if (week !== season.demandWeek) {
    season.demandWeek = week;
    let next = CROP_ORDER[Math.floor(rng() * CROP_ORDER.length)];
    if (next === season.demand) next = CROP_ORDER[(CROP_ORDER.indexOf(next) + 1) % CROP_ORDER.length];
    season.demand = next;
  }
}

export function seasonProgress(day) {
  return Math.min(1, (day - 1) / SEASON.days);
}
