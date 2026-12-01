// Sunpatch Hollow — boot and the one loop: input is read every frame, the
// garden is painted every frame, and days advance only when the player ends
// one. The game moves between title, play, day summary, season summary and
// year complete.
//
// ?shot=cover|plant|harvest|season stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.

import { SEASONS } from './config.js';
import { endDay } from './crops.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';
import { createState, dayInSeason, loadBest, refreshOrders, saveBest, scoreOf, seasonOf } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed') || 1);
const rng = mulberry32(Number.isFinite(seedParam) ? seedParam : 1);

const shotName = shotFromUrl();
const shotMode = shotName !== null && shotName !== '';
let state = shotMode ? applyShot(shotName) : createState();
if (shotMode && !state) state = createState();
if (!shotMode) state.best = loadBest();

let started = false;

const hooks = {
  startGame() {
    if (state.screen !== 'title') return;
    state.screen = 'play';
    if (!started) {
      started = true;
      refreshOrders(state, rng);
      state.message = 'Till a bed, plant a seed, water it — and watch it grow.';
      state.messageT = 5;
    }
  },
  endDay() {
    if (state.screen !== 'play' || state.helpOpen) return;
    const endingSeason = seasonOf(state.day);
    const wasLastDayOfSeason = dayInSeason(state.day) === 7;
    const wasLastDayOfYear = state.day === SEASONS.length * 7;
    const report = endDay(state, rng);
    if (report.yearDone || wasLastDayOfYear) {
      if (state.seasonEarned >= endingSeason.goal) state.stars += 1;
      state.screen = 'yearComplete';
      saveBest(scoreOf(state));
      return;
    }
    if (wasLastDayOfSeason) {
      state.seasonReport = {
        season: endingSeason,
        earned: state.seasonEarned,
        goal: endingSeason.goal,
        met: state.seasonEarned >= endingSeason.goal,
      };
      if (state.seasonReport.met) state.stars += 1;
      state.seasonEarned = 0;
      state.screen = 'seasonSummary';
      return;
    }
    state.dayReport = report;
    state.screen = 'daySummary';
  },
  continueDay() {
    if (state.screen === 'daySummary' || state.screen === 'seasonSummary') state.screen = 'play';
  },
  restartYear() {
    // Reset in place: input.js closed over this exact state object.
    const best = loadBest();
    const fresh = createState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    state.best = best;
    state.screen = 'play';
    started = true;
    refreshOrders(state, rng);
  },
};

createInput(canvas, state, hooks);

function announce() {
  const season = seasonOf(state.day);
  statusEl.textContent = `${season.name} day ${dayInSeason(state.day)}: ${state.coins} coins, score ${scoreOf(state)}.`;
}

let last = performance.now();
let painted = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    if (state.messageT > 0) state.messageT -= dt;
    if (state.screen === 'play') announce();
  }
  const time = shotMode ? 1.2 : now / 1000;
  render(ctx, state, time);
  painted += 1;
  if (shotMode) {
    if (painted >= 2) {
      window.__shotReady = true;
      return;
    }
    requestAnimationFrame(frame);
    return;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
