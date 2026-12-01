// Sunpatch Hollow — screenshot staging: ?shot=cover|plant|harvest|season
// (with &seed=N accepted and ignored) paints a fixed, complete scene instead
// of running the loop, so the screenshots are real renders of the game's own
// code in a browser, identical every run. window.__shotReady is set once
// the scene has been painted.

import { CROPS, SEASONS } from './config.js';
import { plotRect } from './geometry.js';
import { createState } from './state.js';

function setPlot(state, i, cropId, progress, moisture) {
  const plot = state.plots[i];
  plot.tilled = true;
  plot.crop = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.dryDays = 0;
  return plot;
}

function stockSeeds(state, counts) {
  for (const crop of CROPS) state.seeds[crop.id] = counts[crop.id] || 0;
}

function stockHarvest(state, counts) {
  for (const crop of CROPS) state.harvest[crop.id] = counts[crop.id] || 0;
}

function twoOrders(state) {
  state.orders = [
    { id: 'shot-a', crop: 'sunberry', qty: 3, reward: 45, done: false },
    { id: 'shot-b', crop: 'carrot', qty: 2, reward: 35, done: true },
  ];
}

function cover(state) {
  state.day = 11; // Summer, day 4
  state.weather = { id: 'sunny', name: 'Sunny', weight: 55, waters: false, icon: 'sun' };
  state.coins = 245;
  state.coinsEarned = 480;
  state.seasonEarned = 310;
  state.stars = 1;
  state.harvests = 18;
  const plan = [
    ['sunberry', 1], ['carrot', 0.55], ['lettuce', 0.3], ['pepper', 1], ['melon', 0.7], ['pumpkin', 0.45],
    ['pepper', 0.8], ['sunberry', 1], ['carrot', 0.2], ['melon', 1], ['lettuce', 1], ['pumpkin', 0.9],
    ['carrot', 1], ['lettuce', 0.5], ['sunberry', 0.15], ['pepper', 0.35], ['melon', 0.55], ['pumpkin', 1],
    ['lettuce', 0.75], ['pumpkin', 0.25], ['pepper', 1], ['sunberry', 0.6], ['carrot', 0.85], ['melon', 0.4],
  ];
  plan.forEach(([crop, progress], i) => setPlot(state, i, crop, progress, i % 3 === 0 ? 2 : 1));
  stockSeeds(state, { sunberry: 6, carrot: 4, lettuce: 3, pepper: 5, melon: 2, pumpkin: 2 });
  stockHarvest(state, { sunberry: 5, carrot: 3, lettuce: 0, pepper: 2, melon: 1, pumpkin: 0 });
  twoOrders(state);
  state.selectedTool = 'water';
  state.selectedSeed = 'pepper';
  // The watering can in hand, hovering a thirsty mid-garden bed.
  const r = plotRect(9);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.hoverPlot = -1;
  state.message = 'Summer pays ×1.5 for Ember Peppers — water them well!';
  state.messageT = 99;
}

function plant(state) {
  state.day = 2; // Spring, day 2
  state.weather = { id: 'cloudy', name: 'Cloudy', weight: 25, waters: false, icon: 'cloud' };
  state.coins = 48;
  state.coinsEarned = 12;
  state.seasonEarned = 12;
  // Half the beds tilled; fresh seeds just gone in at stages 0-1.
  const plan = [
    ['sunberry', 0.05], ['carrot', 0], null, null, null, null,
    ['lettuce', 0.3], ['sunberry', 0.15], null, null, null, null,
    ['carrot', 0.1], null, null, null, null, null,
    null, null, null, null, null, null,
  ];
  plan.forEach((entry, i) => {
    if (entry) setPlot(state, i, entry[0], entry[1], 1);
    else if (i < 12) { state.plots[i].tilled = true; }
  });
  stockSeeds(state, { sunberry: 8, carrot: 6, lettuce: 5, pepper: 4, melon: 3, pumpkin: 2 });
  stockHarvest(state, {});
  twoOrders(state);
  state.selectedTool = 'seeds';
  state.selectedSeed = 'sunberry';
  const r = plotRect(3);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.hoverPlot = 3;
  state.message = 'Spring beds ready — plant Sunberries for a quick first harvest.';
  state.messageT = 99;
}

function harvest(state) {
  state.day = 20; // Autumn, day 6
  state.weather = { id: 'sunny', name: 'Sunny', weight: 55, waters: false, icon: 'sun' };
  state.coins = 512;
  state.coinsEarned = 1240;
  state.seasonEarned = 520;
  state.stars = 2;
  state.harvests = 41;
  const plan = [
    ['pumpkin', 1], ['melon', 1], ['carrot', 1], ['pepper', 0.8], ['sunberry', 1], ['lettuce', 1],
    ['melon', 0.9], ['pumpkin', 1], ['sunberry', 1], ['carrot', 1], ['lettuce', 0.7], ['pepper', 1],
    ['carrot', 1], ['pumpkin', 1], ['melon', 1], ['sunberry', 0.9], ['lettuce', 1], ['pepper', 1],
    ['sunberry', 1], ['lettuce', 1], ['pumpkin', 0.85], ['carrot', 1], ['melon', 1], ['pepper', 0.95],
  ];
  plan.forEach(([crop, progress], i) => setPlot(state, i, crop, progress, i % 2));
  stockSeeds(state, { sunberry: 2, carrot: 1, lettuce: 2, pepper: 1, melon: 0, pumpkin: 1 });
  stockHarvest(state, { sunberry: 8, carrot: 6, lettuce: 4, pepper: 3, melon: 2, pumpkin: 1 });
  twoOrders(state);
  state.selectedTool = 'harvest';
  state.selectedSeed = 'pumpkin';
  const r = plotRect(1);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.hoverPlot = 1;
  state.message = 'Autumn harvest! Golden Pumpkins are ripe — pick them before nightfall.';
  state.messageT = 99;
}

function season(state) {
  state.day = 8; // Summer, day 1 — Spring just ended.
  state.weather = { id: 'sunny', name: 'Sunny', weight: 55, waters: false, icon: 'sun' };
  state.coins = 301;
  state.coinsEarned = 312;
  state.stars = 1;
  const plan = [
    ['sunberry', 1], ['carrot', 0.6], ['lettuce', 0.4], null, null, null,
    ['pepper', 0.3], null, null, null, null, null,
    null, null, null, null, null, null,
    null, null, null, null, null, null,
  ];
  plan.forEach((entry, i) => {
    if (entry) setPlot(state, i, entry[0], entry[1], 1);
    else if (i < 6) { state.plots[i].tilled = true; }
  });
  stockSeeds(state, { sunberry: 3, carrot: 2, lettuce: 2, pepper: 4, melon: 2, pumpkin: 1 });
  stockHarvest(state, { sunberry: 2, carrot: 1, lettuce: 0, pepper: 0, melon: 0, pumpkin: 0 });
  twoOrders(state);
  state.selectedTool = 'water';
  state.screen = 'seasonSummary';
  state.seasonReport = { season: SEASONS[0], earned: 312, goal: 250, met: true };
  state.message = '';
  state.messageT = 0;
}

export const SHOTS = { cover, plant, harvest, season };

export function applyShot(name) {
  const state = createState();
  state.screen = 'play';
  const fn = SHOTS[name];
  if (!fn) return null;
  fn(state);
  return state;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}
