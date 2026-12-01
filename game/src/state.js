// Sunpatch Hollow — game state: the garden, the day/season clock, money,
// inventories, orders and the weather. Pure data plus small helpers; the
// rules that change it live in crops.js, the drawing in render.js.

import {
  CROPS, DAYS_PER_SEASON, ORDER_QTY, ORDER_REWARD, PLOT_COUNT,
  SEASONS, START_COINS, START_SEEDS, WEATHER,
} from './config.js';

export function createPlot() {
  return {
    tilled: false, crop: null, progress: 0, moisture: 0,
    dryDays: 0, weed: false, withered: false, pest: false, justWatered: 0,
  };
}

export function createState() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(createPlot());
  return {
    screen: 'title', // title | play | daySummary | seasonSummary | yearComplete
    helpOpen: false,
    day: 1, // 1..28 across the year
    coins: START_COINS,
    coinsEarned: 0,
    seasonEarned: 0,
    stars: 0,
    harvests: 0,
    plantings: 0,
    waterings: 0,
    plots,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    selectedTool: 'water',
    selectedSeed: 'sunberry',
    weather: WEATHER[0],
    orders: [],
    dayReport: null,
    seasonReport: null,
    message: 'Welcome to Sunpatch Hollow!',
    messageT: 0,
    mouse: { x: -1, y: -1, inside: false },
    hoverPlot: -1,
    pestEaten: 0,
    weedsCleared: 0,
    best: 0,
  };
}

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function pickWeather(rng) {
  let roll = rng() * 100;
  for (const w of WEATHER) {
    if (roll < w.weight) return w;
    roll -= w.weight;
  }
  return WEATHER[0];
}

export function makeOrder(day, rng) {
  const crop = CROPS[Math.floor(rng() * CROPS.length)];
  const tier = Math.floor(rng() * ORDER_QTY.length);
  return {
    id: `d${day}-${Math.floor(rng() * 1e6)}`,
    crop: crop.id,
    qty: ORDER_QTY[tier],
    reward: ORDER_REWARD[tier],
    done: false,
  };
}

export function refreshOrders(state, rng) {
  state.orders = state.orders.filter((o) => !o.done);
  while (state.orders.length < 2) state.orders.push(makeOrder(state.day, rng));
}

export function totalHarvestValue(state) {
  let total = 0;
  for (const crop of CROPS) total += state.harvest[crop.id] * sellPrice(state, crop);
  return total;
}

export function sellPrice(state, crop) {
  const season = seasonOf(state.day);
  return crop.seasons.includes(season.id) ? Math.round(crop.sell * 1.5) : crop.sell;
}

export function scoreOf(state) {
  return state.coinsEarned + state.harvests * 10 + state.stars * 150;
}

export function loadBest() {
  try {
    return Number(window.localStorage.getItem('sunpatch-best') || 0) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const prev = loadBest();
    if (score > prev) window.localStorage.setItem('sunpatch-best', String(score));
  } catch {
    // Storage unavailable: the score still shows this session.
  }
}
