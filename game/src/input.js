// Sunpatch Hollow — input: mouse and keyboard. Clicks apply the selected
// tool to a plot, pick seeds, press the top-bar and toolbar buttons; keys do
// the same without the mouse. All clicks go through geometry.js rectangles.

import { CROPS, TOOLS } from './config.js';
import { buySeed, harvestPlot, plantSeed, sellBasket, tillPlot, waterPlot } from './crops.js';
import {
  endDayRect, helpCloseRect, helpRect, plotRect, pointIn,
  seedRowRect, sellRect, summaryContinueRect, titleStartRect, toolRect,
  yearRestartRect,
} from './geometry.js';

export function createInput(canvas, state, hooks) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
  };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function applyToolToPlot(i) {
    const plot = state.plots[i];
    if (!plot) return;
    if (plot.pest) {
      plot.pest = false;
      state.message = 'Shooed the crow away!';
      state.messageT = 2;
      return;
    }
    const tool = state.selectedTool;
    if (tool === 'trowel') tillPlot(state, plot);
    else if (tool === 'seeds') plantSeed(state, plot);
    else if (tool === 'water') waterPlot(state, plot);
    else if (tool === 'harvest') harvestPlot(state, plot);
  }

  function clickAt(x, y) {
    if (state.screen === 'title') {
      if (pointIn(titleStartRect(), x, y)) hooks.startGame();
      return;
    }
    if (state.screen === 'daySummary' || state.screen === 'seasonSummary') {
      if (pointIn(summaryContinueRect(), x, y)) hooks.continueDay();
      return;
    }
    if (state.screen === 'yearComplete') {
      if (pointIn(yearRestartRect(), x, y)) hooks.restartYear();
      return;
    }
    if (state.helpOpen) {
      if (pointIn(helpCloseRect(), x, y)) state.helpOpen = false;
      return;
    }
    if (pointIn(helpRect(), x, y)) { state.helpOpen = true; return; }
    if (pointIn(endDayRect(), x, y)) { hooks.endDay(); return; }
    if (pointIn(sellRect(), x, y)) { sellBasket(state); return; }
    for (let i = 0; i < TOOLS.length; i++) {
      if (pointIn(toolRect(i), x, y)) {
        state.selectedTool = TOOLS[i].id;
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i++) {
      const row = seedRowRect(i);
      if (pointIn(row, x, y)) {
        // Clicking a seed row selects it; the + button buys one more.
        if (x > row.x + row.w - 44) buySeed(state, CROPS[i].id);
        else {
          state.selectedSeed = CROPS[i].id;
          state.selectedTool = 'seeds';
        }
        return;
      }
    }
    for (let i = 0; i < state.plots.length; i++) {
      if (pointIn(plotRect(i), x, y)) { applyToolToPlot(i); return; }
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    state.hoverPlot = -1;
    for (let i = 0; i < state.plots.length; i++) {
      if (pointIn(plotRect(i), p.x, p.y)) { state.hoverPlot = i; break; }
    }
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });
  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    clickAt(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) { hooks.startGame(); return; }
    if ((state.screen === 'daySummary' || state.screen === 'seasonSummary') && (key === 'enter' || key === ' ')) { hooks.continueDay(); return; }
    if (state.screen === 'yearComplete' && (key === 'enter' || key === 'r')) { hooks.restartYear(); return; }
    if (state.screen !== 'play') return;
    if (key === 'h') { state.helpOpen = !state.helpOpen; return; }
    if (state.helpOpen && (key === 'escape' || key === 'h')) { state.helpOpen = false; return; }
    if (key === 'n' || key === 'enter') { hooks.endDay(); return; }
    if (key === 'escape') { state.helpOpen = false; return; }
    if (key === 's') { sellBasket(state); return; }
    const toolIndex = ['1', '2', '3', '4'].indexOf(key);
    if (toolIndex >= 0) { state.selectedTool = TOOLS[toolIndex].id; return; }
    const seedKeys = ['5', '6', '7', '8', '9', '0'];
    const seedIndex = seedKeys.indexOf(key);
    if (seedIndex >= 0 && seedIndex < CROPS.length) {
      state.selectedSeed = CROPS[seedIndex].id;
      state.selectedTool = 'seeds';
    }
  });

  return input;
}
