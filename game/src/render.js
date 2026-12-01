// Sunpatch Hollow — render: every pixel on the 1280x800 canvas. The top
// bar, the season calendar, the four beds, the seed pouch and harvest
// basket, the tool belt (with the watering can in hand), and the title,
// help, day, season and year screens. All art is drawn, nothing is loaded.

import {
  CANVAS_H, CANVAS_W, CROPS, DAYS_PER_SEASON, SEASONS, TOOLS, cropById,
} from './config.js';
import { isRipe, stageOf } from './crops.js';
import {
  bedRect, calendarCellRect, endDayRect, harvestRowRect, helpCloseRect,
  helpRect, plotRect, sellRect, seedRowRect, summaryContinueRect,
  titleStartRect, toolRect, yearRestartRect,
} from './geometry.js';
import {
  dayInSeason, loadBest, scoreOf, seasonOf, sellPrice,
  totalHarvestValue,
} from './state.js';

const INK = '#26331f';
const PANEL = '#fff8e7';
const PANEL_LINE = '#d9c9a3';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sectionHead(ctx, s, x, y) {
  text(ctx, s, x, y, 13, '#7a5c2e', 'bold');
  ctx.strokeStyle = '#e3d3ac';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 5);
  ctx.lineTo(x + 184, y + 5);
  ctx.stroke();
}

// ---- plants: one recognisable silhouette per crop, per growth stage ----
export function drawPlant(ctx, crop, stage, cx, cy, s, time) {
  const bob = stage === 4 ? Math.sin(time * 2 + cx) * 1.5 : 0;
  ctx.save();
  ctx.translate(cx, cy + bob);
  if (stage === 0) {
    ctx.fillStyle = '#5b4632';
    for (const [dx, dy] of [[-8, 2], [2, -3], [9, 3]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 6 * s);
    ctx.lineTo(0, -6 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 7 * s, -4 * s, 7 * s, 3.5 * s, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.quadraticCurveTo(2 * s, -6 * s, 0, -12 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-10, -2, -0.6], [10, -4, 0.6], [-8, -10, -0.3], [8, -11, 0.3]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 9 * s, 4 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawMaturePlant(ctx, crop, stage, s, time);
  }
  ctx.restore();
}

function drawMaturePlant(ctx, crop, stage, s, time) {
  const small = stage === 3 ? 0.62 : 1;
  if (crop.shape === 'berry') {
    ctx.fillStyle = '#2f7d3a';
    for (const [dx, dy, r] of [[-8, 0, 10], [8, -2, 10], [0, -8, 11]]) {
      ctx.beginPath(); ctx.arc(dx * s * small, dy * s * small, r * s * small, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-8, 4], [6, 6], [0, -6], [10, -4]]) {
      ctx.beginPath(); ctx.arc(dx * s * small, dy * s * small, 4 * s * small, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.shape === 'carrot') {
    ctx.fillStyle = crop.leaf;
    for (const dir of [-1, -0.4, 0.4, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 3 * s, -4 * s);
      ctx.quadraticCurveTo(dir * 8 * s, -16 * s, dir * 5 * s, -20 * s);
      ctx.quadraticCurveTo(dir * 2 * s, -12 * s, dir * 3 * s, -4 * s);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-6 * s * small, 2 * s);
    ctx.lineTo(6 * s * small, 2 * s);
    ctx.lineTo(0, 14 * s * small);
    ctx.closePath();
    ctx.fill();
  } else if (crop.shape === 'lettuce') {
    ctx.fillStyle = '#8fc25e';
    ctx.beginPath(); ctx.arc(0, 0, 13 * s * small, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(0, -1 * s, 9 * s * small, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c4e79a';
    ctx.beginPath(); ctx.arc(0, -2 * s, 5 * s * small, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'pepper') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(0, -2 * s, 12 * s * small, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, rot] of [[-6, 6, -0.4], [5, 7, 0.4], [0, 9, 0]]) {
      ctx.save();
      ctx.translate(dx * s * small, dy * s * small);
      ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 3.5 * s * small, 7 * s * small, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (crop.shape === 'melon') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(0, 2 * s, 12 * s * small, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e8b57';
    ctx.lineWidth = 2 * s;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath(); ctx.arc(dx * s * small, 2 * s, 8 * s * small, -Math.PI * 0.7, Math.PI * 0.7); ctx.stroke();
    }
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-8 * s, -10 * s, 7 * s, 3 * s, -0.5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(0, 4 * s, 13 * s * small, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d97b06';
    ctx.lineWidth = 2 * s;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.ellipse(dx * s * small, 4 * s, 5 * s * small, 12 * s * small, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#4c8a2e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.quadraticCurveTo(2 * s, -14 * s, 6 * s, -14 * s); ctx.stroke();
  }
  if (stage === 4) {
    // Ripe sparkle: the eye is drawn to what can be picked now.
    const tw = 0.5 + 0.5 * Math.sin(time * 3 + 1);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.5 + 0.4 * tw})`;
    for (const [dx, dy] of [[-14, -12], [14, -10]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, (dy - 4) * s);
      ctx.lineTo((dx + 2) * s, dy * s);
      ctx.lineTo(dx * s, (dy + 4) * s);
      ctx.lineTo((dx - 2) * s, dy * s);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawCrow(ctx, x, y, s) {
  ctx.fillStyle = '#232323';
  ctx.beginPath(); ctx.ellipse(x, y, 12 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10 * s, y - 6 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.moveTo(x + 14 * s, y - 7 * s); ctx.lineTo(x + 20 * s, y - 5 * s); ctx.lineTo(x + 14 * s, y - 3 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(x - 2 * s, y - 6 * s, 8 * s, 3.5 * s, -0.5, 0, Math.PI * 2); ctx.fill();
}

function drawWeed(ctx, x, y, s) {
  ctx.strokeStyle = '#5da244';
  ctx.lineWidth = 2.5 * s;
  for (const dir of [-1.2, -0.6, 0, 0.6, 1.2]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 8 * s);
    ctx.quadraticCurveTo(x + dir * 6 * s, y - 4 * s, x + dir * 10 * s, y - 12 * s);
    ctx.stroke();
  }
}

export function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -16 * s, -10 * s, 32 * s, 22 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#3a76a3';
  ctx.beginPath(); ctx.arc(14 * s, 1 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a90c2';
  ctx.beginPath(); ctx.arc(14 * s, 1 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a90c2';
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(-14 * s, -6 * s); ctx.lineTo(-30 * s, -16 * s); ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath(); ctx.arc(-32 * s, -17 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f5d80';
  ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(2 * s, 2 * s, 9 * s, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  ctx.restore();
}

// ---- the garden ----
function drawGarden(ctx, state, time) {
  const g = { x: 216, y: 54, w: 824, h: 662 };
  const season = seasonOf(state.day);
  const grad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, '#8fbf6a');
  ctx.fillStyle = grad;
  ctx.fillRect(g.x, g.y, g.w, g.h);
  // Garden path cross.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(g.x + g.w / 2 - 8, g.y, 16, g.h);
  ctx.fillRect(g.x, g.y + g.h / 2 - 8, g.w, 16);

  for (let b = 0; b < 4; b++) {
    const r = bedRect(b % 2, Math.floor(b / 2));
    ctx.fillStyle = '#6b4a2b';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.fill();
    text(ctx, ['North Bed', 'East Bed', 'West Bed', 'South Bed'][b], r.x + 12, r.y + 18, 11, '#e8d9b0', 'bold');
  }

  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    // Soil: darker and bluer when wet.
    const soil = plot.tilled ? (plot.moisture > 0 ? '#5d3d22' : '#7a5230') : '#69a84f';
    ctx.fillStyle = soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let k = 1; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, r.y + (r.h / 3) * k);
        ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * k);
        ctx.stroke();
      }
    } else {
      // Untilled grass tufts.
      ctx.strokeStyle = '#4c8a2e';
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-30, -20], [20, -28], [-10, 18], [30, 22]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + dy);
        ctx.lineTo(cx + dx, cy + dy - 10);
        ctx.stroke();
      }
    }
    if (plot.moisture > 0) {
      ctx.fillStyle = '#5aa9e6';
      for (let d = 0; d < plot.moisture; d++) {
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14 - d * 14, r.y + 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (plot.weed) drawWeed(ctx, cx, cy + 10, 1.6);
    if (plot.withered) {
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 12);
      ctx.quadraticCurveTo(cx - 6, cy - 8, cx - 14, cy - 14);
      ctx.stroke();
      text(ctx, 'withered', cx, cy + 34, 11, '#f2e3c2', 'bold', 'center');
    } else if (plot.crop) {
      const crop = cropById(plot.crop);
      const stage = stageOf(plot);
      drawPlant(ctx, crop, stage, cx, cy + 6, 1.5, time);
      if (isRipe(plot)) {
        ctx.fillStyle = '#ffe9a8';
        roundRect(ctx, cx - 30, r.y + r.h - 22, 60, 16, 8);
        ctx.fill();
        text(ctx, 'READY', cx, r.y + r.h - 10, 10, '#7a4d00', 'bold', 'center');
      }
    }
    if (plot.pest) {
      drawCrow(ctx, r.x + r.w - 22, r.y + 30, 1);
      text(ctx, 'crow! click to shoo', cx, r.y + r.h - 6, 10, '#fff', 'bold', 'center');
    }
    if (state.hoverPlot === i && state.screen === 'play' && !state.helpOpen) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9);
      ctx.stroke();
    }
  }

  // Message toast at the foot of the garden.
  if (state.messageT > 0 && state.message) {
    ctx.fillStyle = 'rgba(38,51,31,0.88)';
    roundRect(ctx, g.x + 12, g.y + g.h - 40, g.w - 24, 30, 8);
    ctx.fill();
    text(ctx, state.message, g.x + g.w / 2, g.y + g.h - 20, 14, '#fff8e7', 'normal', 'center');
  }
}

// ---- sidebars ----
function drawCalendar(ctx, state) {
  const l = { x: 0, y: 54 };
  sectionHead(ctx, 'SEASON CALENDAR', l.x + 12, l.y + 26);
  const today = state.day;
  for (let s = 0; s < SEASONS.length; s++) {
    const rowY = calendarCellRect(s, 0).y;
    text(ctx, SEASONS[s].name.slice(0, 3).toUpperCase(), l.x + 12, rowY + 16, 10, SEASONS[s].dark, 'bold');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const c = calendarCellRect(s, d);
      const isToday = dayNum === today;
      const isPast = dayNum < today;
      ctx.fillStyle = isToday ? SEASONS[s].color : isPast ? '#dfe8cf' : '#ffffff';
      roundRect(ctx, c.x, c.y, c.w, c.h, 4);
      ctx.fill();
      ctx.strokeStyle = isToday ? INK : '#c9d6b8';
      ctx.lineWidth = isToday ? 2 : 1;
      ctx.stroke();
      text(ctx, String(d + 1), c.x + c.w / 2, c.y + 15, 11, isToday ? '#fff' : INK, isToday ? 'bold' : 'normal', 'center');
    }
  }
  const season = seasonOf(state.day);
  text(ctx, `${season.name} · Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`, l.x + 12, l.y + 176, 12, INK, 'bold');
  text(ctx, `Season goal: earn ${season.goal} coins`, l.x + 12, l.y + 194, 11, '#5a6b4a');
}

function drawOrders(ctx, state) {
  const l = { x: 0, y: 54 };
  sectionHead(ctx, 'MARKET ORDERS', l.x + 12, l.y + 226);
  if (state.orders.length === 0) {
    text(ctx, 'No orders today.', l.x + 12, l.y + 252, 12, '#5a6b4a');
    return;
  }
  state.orders.forEach((order, i) => {
    const y = l.y + 240 + i * 62;
    const crop = cropById(order.crop);
    ctx.fillStyle = order.done ? '#e2f0d4' : '#fdf3d0';
    roundRect(ctx, l.x + 12, y, 184, 54, 8);
    ctx.fill();
    ctx.strokeStyle = order.done ? '#8fbf6a' : '#e3c878';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawPlant(ctx, crop, 4, l.x + 36, y + 30, 0.9, 0);
    text(ctx, `${order.qty} × ${crop.name}`, l.x + 56, y + 22, 13, INK, 'bold');
    text(ctx, order.done ? 'DONE ✓' : `+${order.reward} coins bonus`, l.x + 56, y + 40, 12, order.done ? '#4c8a2e' : '#7a5c2e', 'bold');
  });
}

function drawSeasonGoal(ctx, state) {
  const l = { x: 0, y: 54 };
  sectionHead(ctx, 'SEASON GOAL', l.x + 12, l.y + 392);
  const season = seasonOf(state.day);
  const frac = Math.min(1, state.seasonEarned / season.goal);
  ctx.fillStyle = '#e8e0c8';
  roundRect(ctx, l.x + 12, l.y + 406, 184, 16, 8);
  ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#4c8a2e' : season.color;
  if (frac > 0) {
    roundRect(ctx, l.x + 12, l.y + 406, 184 * frac, 16, 8);
    ctx.fill();
  }
  text(ctx, `${state.seasonEarned} / ${season.goal} coins`, l.x + 12, l.y + 440, 12, INK, 'bold');
  text(ctx, `Stars earned: ${'★'.repeat(state.stars)}${'☆'.repeat(Math.max(0, 4 - state.stars))}`, l.x + 12, l.y + 460, 12, '#b8860b', 'bold');
  sectionHead(ctx, "GARDENER'S NOTES", l.x + 12, l.y + 492);
  const tips = [
    'Rain waters every bed for free — plant before a rainy day.',
    'In-season crops sell for ×1.5. Check the calendar!',
    'A dry crop stops growing. Two dry days and it withers.',
    'Crows eat crops left overnight. Click them to shoo!',
    'Weeds block planting. Clear them with the trowel.',
  ];
  const tip = tips[(state.day - 1) % tips.length];
  wrapText(ctx, tip, l.x + 12, l.y + 512, 184, 15, 12, '#5a6b4a');
}

function wrapText(ctx, s, x, y, maxW, lineH, size, color) {
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    ctx.font = `${size}px system-ui, sans-serif`;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, cy, size, color);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) text(ctx, line, x, cy, size, color);
}

// ---- right sidebar: seeds + harvest ----
function drawSeedPouch(ctx, state) {
  const r = { x: 1048, y: 54 };
  sectionHead(ctx, 'SEED POUCH', r.x + 12, r.y + 26);
  text(ctx, 'click a seed to plant it · + buys one', r.x + 12, r.y + 44, 10, '#8a7a55');
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = state.selectedSeed === crop.id && state.selectedTool === 'seeds';
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : '#e3d3ac';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    drawPlant(ctx, crop, 4, row.x + 20, row.y + 20, 0.7, 0);
    text(ctx, crop.name, row.x + 38, row.y + 15, 12, INK, 'bold');
    const inSeason = crop.seasons.includes(seasonOf(state.day).id);
    text(ctx, `${crop.seedCost}c · ${crop.growDays}d${inSeason ? ' · ×1.5' : ''}`, row.x + 38, row.y + 30, 10, '#7a6a45');
    text(ctx, `×${state.seeds[crop.id] || 0}`, row.x + row.w - 46, row.y + 23, 13, INK, 'bold', 'right');
    ctx.fillStyle = state.coins >= crop.seedCost ? '#4c8a2e' : '#b0a88f';
    roundRect(ctx, row.x + row.w - 40, row.y + 6, 32, 24, 6);
    ctx.fill();
    text(ctx, '+ buy', row.x + row.w - 24, row.y + 22, 10, '#fff', 'bold', 'center');
  });
}

function drawHarvestBasket(ctx, state) {
  const r = { x: 1048, y: 54 };
  sectionHead(ctx, 'HARVEST BASKET', r.x + 12, r.y + 344);
  CROPS.forEach((crop, i) => {
    const row = harvestRowRect(i);
    const n = state.harvest[crop.id] || 0;
    ctx.fillStyle = n > 0 ? '#fdf3d0' : '#f4eedd';
    roundRect(ctx, row.x, row.y, row.w, row.h, 6);
    ctx.fill();
    drawPlant(ctx, crop, 4, row.x + 16, row.y + 15, 0.55, 0);
    text(ctx, crop.name, row.x + 32, row.y + 18, 12, n > 0 ? INK : '#9a8f74', n > 0 ? 'bold' : 'normal');
    text(ctx, `×${n} · ${sellPrice(state, crop)}c`, row.x + row.w - 8, row.y + 18, 11, '#7a6a45', 'normal', 'right');
  });
  text(ctx, `Basket value: ${totalHarvestValue(state)} coins`, r.x + 12, r.y + 546, 12, INK, 'bold');
  const sell = sellRect();
  ctx.fillStyle = totalHarvestValue(state) > 0 ? '#4c8a2e' : '#b0a88f';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10);
  ctx.fill();
  text(ctx, 'SELL HARVEST  (S)', sell.x + sell.w / 2, sell.y + 26, 15, '#fff', 'bold', 'center');
  text(ctx, 'Orders fill automatically at sale', r.x + 12, r.y + 636, 10, '#8a7a55');
}

// ---- top bar + toolbar ----
function drawTopBar(ctx, state) {
  ctx.fillStyle = '#26331f';
  ctx.fillRect(0, 0, CANVAS_W, 54);
  text(ctx, '🌻 SUNPATCH HOLLOW', 16, 35, 22, '#ffe9a8', 'bold');
  text(ctx, `🪙 ${state.coins} coins`, 300, 34, 16, '#fff', 'bold');
  const season = seasonOf(state.day);
  text(ctx, `${season.name} · Day ${state.day}/28`, 470, 34, 16, season.color, 'bold');
  const w = state.weather;
  text(ctx, w.id === 'rain' ? '🌧 Rain' : w.id === 'cloudy' ? '☁ Cloudy' : '☀ Sunny', 660, 34, 16, '#fff');
  text(ctx, `Score ${scoreOf(state)}`, 800, 34, 16, '#fff', 'bold');
  text(ctx, `Best ${Math.max(loadBest(), scoreOf(state))}`, 920, 34, 13, '#cfe4b8');
  const help = helpRect();
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, help.x, help.y, help.w, help.h, 8);
  ctx.fill();
  text(ctx, 'Help (H)', help.x + help.w / 2, help.y + 24, 13, INK, 'bold', 'center');
  const end = endDayRect();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, end.x, end.y, end.w, end.h, 8);
  ctx.fill();
  text(ctx, 'End Day (N)', end.x + end.w / 2, end.y + 24, 13, INK, 'bold', 'center');
}

function drawToolbar(ctx, state, time) {
  ctx.fillStyle = '#26331f';
  ctx.fillRect(0, 716, CANVAS_W, 84);
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const selected = state.selectedTool === tool.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#3d5238';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#5a6b4a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (tool.id === 'trowel') {
      ctx.strokeStyle = selected ? INK : '#dfe8cf';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x + 26, r.y + 40); ctx.lineTo(r.x + 40, r.y + 20); ctx.stroke();
      ctx.fillStyle = '#c9d6b8';
      ctx.beginPath(); ctx.ellipse(r.x + 44, r.y + 18, 10, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    } else if (tool.id === 'seeds') {
      ctx.fillStyle = '#c98f4a';
      roundRect(ctx, r.x + 24, r.y + 16, 22, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      text(ctx, '✿', r.x + 35, r.y + 35, 16, '#fff', 'bold', 'center');
    } else if (tool.id === 'water') {
      drawWateringCan(ctx, r.x + 38, r.y + 30, 0.9, selected ? -0.15 : 0);
    } else if (tool.id === 'harvest') {
      ctx.fillStyle = selected ? '#b8860b' : '#dfe8cf';
      ctx.beginPath(); ctx.arc(r.x + 36, r.y + 28, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = selected ? '#fff' : '#3d5238';
      text(ctx, '✋', r.x + 36, r.y + 33, 14, selected ? '#fff' : '#3d5238', 'bold', 'center');
    }
    // The tool's name on line one, its key (or "in hand") on line two —
    // both must fit inside the button.
    text(ctx, tool.name, r.x + 56, r.y + 26, 12, selected ? INK : '#dfe8cf', 'bold');
    text(ctx, selected ? 'in hand' : `key ${tool.key}`, r.x + 56, r.y + 44, 11, selected ? '#b8860b' : '#8fae7d', 'bold');
  });
  const hintTool = TOOLS.find((t) => t.id === state.selectedTool);
  const seedNote = state.selectedTool === 'seeds' ? ` — planting ${cropById(state.selectedSeed).name} (keys 5–0 switch seed)` : '';
  text(ctx, `${hintTool.hint}${seedNote}`, 700, 748, 13, '#cfe4b8');
  text(ctx, 'Click a plot to use the tool · N ends the day · H help', 700, 770, 12, '#8fae7d');
}

function drawTooltip(ctx, state) {
  if (state.hoverPlot < 0 || state.screen !== 'play' || state.helpOpen) return;
  const plot = state.plots[state.hoverPlot];
  const mx = state.mouse.x;
  const my = state.mouse.y;
  let lines = [];
  if (!plot.tilled) lines = ['Untilled grass', 'Use the trowel (1) to till it'];
  else if (plot.weed) lines = ['Weeds!', 'Use the trowel (1) to clear them'];
  else if (plot.withered) lines = ['Withered plant', 'Clear it with the trowel (1)'];
  else if (!plot.crop) lines = ['Tilled soil — empty', plot.moisture > 0 ? 'Moist ✓' : 'Dry — water after planting'];
  else {
    const crop = cropById(plot.crop);
    const stage = stageOf(plot);
    const names = ['Seed', 'Sprout', 'Growing', 'Budding', 'READY TO HARVEST'];
    lines = [
      `${crop.name} — ${names[stage]}`,
      `Water: ${'💧'.repeat(plot.moisture)}${'·'.repeat(2 - plot.moisture)}  ·  ${crop.growDays} days to grow`,
    ];
    if (isRipe(plot)) lines.push('Pick it with the Harvest Hand (4)');
  }
  const w = 250;
  const h = lines.length * 18 + 14;
  let x = Math.min(Math.max(8, mx + 16), CANVAS_W - w - 8);
  let y = Math.min(Math.max(60, my + 12), CANVAS_H - h - 8);
  ctx.fillStyle = 'rgba(38,51,31,0.94)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  lines.forEach((line, i) => text(ctx, line, x + 10, y + 20 + i * 18, 12, '#fff8e7', i === 0 ? 'bold' : 'normal'));
}

// ---- screens ----
function drawTitle(ctx, state, time) {
  const season = SEASONS[0];
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#bfe8a8');
  grad.addColorStop(1, '#5da244');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // A decorative garden strip across the middle.
  for (let i = 0; i < 8; i++) {
    const crop = CROPS[i % CROPS.length];
    const x = 120 + i * 150;
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, x - 55, 330, 110, 90, 10);
    ctx.fill();
    drawPlant(ctx, crop, 2 + (i % 3), x, 380, 1.6, time);
  }
  drawWateringCan(ctx, 1080, 300, 2.2, -0.2);
  ctx.fillStyle = 'rgba(38,51,31,0.85)';
  roundRect(ctx, 240, 90, 800, 190, 16);
  ctx.fill();
  text(ctx, '🌻 SUNPATCH HOLLOW', 640, 160, 52, '#ffe9a8', 'bold', 'center');
  text(ctx, 'A gardening game in four seasons', 640, 205, 22, '#fff8e7', 'normal', 'center');
  text(ctx, 'Till · Plant · Water · Harvest · Sell — and beat each season’s goal', 640, 240, 16, '#cfe4b8', 'normal', 'center');
  const btn = titleStartRect();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  text(ctx, 'START GARDENING', btn.x + btn.w / 2, btn.y + 41, 22, INK, 'bold', 'center');
  text(ctx, 'Mouse + keyboard · 1–4 tools · 5–0 seeds · N end day · H help', 640, 660, 15, '#fff', 'bold', 'center');
  text(ctx, 'An original game: no network, no sound, just soil and sun.', 640, 690, 13, '#e8f2dc', 'normal', 'center');
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,16,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 320, 130, 640, 480);
  text(ctx, 'HOW TO PLAY', 640, 170, 24, INK, 'bold', 'center');
  const lines = [
    ['1 · Trowel', 'till grass, clear weeds and withered plants.'],
    ['2 · Seeds', 'pick a seed in the pouch, click tilled soil to plant.'],
    ['3 · Watering Can', 'water a plot. Crops grow only on wet soil.'],
    ['4 · Harvest Hand', 'pick ripe crops into the basket.'],
    ['N / End Day', 'night falls: crops grow, soil dries, weeds sprout.'],
    ['S / Sell', 'sell the basket. Market orders pay a bonus.'],
    ['Seasons', '7 days each. In-season crops grow full speed'],
    ['', 'and sell for ×1.5 — check the calendar!'],
    ['Crows', 'shoo them by clicking, or they eat a crop overnight.'],
    ['Goal', 'earn the season goal for a ★. Four seasons = one year.'],
  ];
  lines.forEach(([a, b], i) => {
    text(ctx, a, 360, 205 + i * 32, 14, INK, 'bold');
    text(ctx, b, 520, 205 + i * 32, 14, '#5a6b4a');
  });
  const btn = helpCloseRect();
  ctx.fillStyle = '#4c8a2e';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  text(ctx, 'Close (H)', btn.x + btn.w / 2, btn.y + 26, 14, '#fff', 'bold', 'center');
}

function drawSummary(ctx, state, kind) {
  ctx.fillStyle = 'rgba(20,30,16,0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 150, 600, 420);
  if (kind === 'day') {
    const rep = state.dayReport || { grew: 0, ripe: 0, withered: 0, weeds: 0, pest: null, rained: false };
    text(ctx, `Morning — Day ${state.day} of 28`, 640, 195, 24, INK, 'bold', 'center');
    const lines = [
      rep.rained ? '🌧 Rain fell overnight — every bed is wet.' : `☀ ${state.weather.name} today.`,
      `${rep.grew} crop${rep.grew === 1 ? '' : 's'} grew overnight.`,
      rep.ripe > 0 ? `${rep.ripe} crop${rep.ripe === 1 ? ' is' : 's are'} ripe — harvest them!` : 'Nothing ripe yet — keep watering.',
      rep.weeds > 0 ? `${rep.weeds} weed${rep.weeds === 1 ? '' : 's'} sprouted in empty beds.` : 'No new weeds.',
      rep.withered > 0 ? `⚠ ${rep.withered} crop${rep.withered === 1 ? '' : 's'} withered from thirst.` : 'Nothing withered.',
      rep.pest ? `🐦 A crow ate your ${rep.pest} overnight!` : '',
    ].filter(Boolean);
    lines.forEach((line, i) => text(ctx, line, 640, 240 + i * 32, 16, '#3d5238', 'normal', 'center'));
    text(ctx, `${seasonOf(state.day).name} · Day ${dayInSeason(state.day)} of 7 · Coins ${state.coins}`, 640, 470, 15, '#7a5c2e', 'bold', 'center');
  } else {
    const rep = state.seasonReport || { season: SEASONS[0], earned: 0, goal: 0, met: false };
    text(ctx, `${rep.season.name} Complete!`, 640, 195, 26, INK, 'bold', 'center');
    text(ctx, `You earned ${rep.earned} coins against a goal of ${rep.goal}.`, 640, 240, 17, '#3d5238', 'normal', 'center');
    text(ctx, rep.met ? '★ Season goal met — a star is yours!' : 'Goal missed — the next season is a fresh chance.', 640, 280, 17, rep.met ? '#b8860b' : '#8a6d3b', 'bold', 'center');
    text(ctx, `Score so far: ${scoreOf(state)}  ·  Harvests: ${state.harvests}`, 640, 330, 16, INK, 'bold', 'center');
    text(ctx, `Next up: ${seasonOf(state.day).name} — new in-season crops pay ×1.5.`, 640, 380, 15, '#5a6b4a', 'normal', 'center');
  }
  const btn = summaryContinueRect();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  text(ctx, kind === 'day' ? 'BACK TO THE GARDEN' : 'START NEXT SEASON', btn.x + btn.w / 2, btn.y + 36, 17, INK, 'bold', 'center');
}

function drawYearComplete(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#ffe9a8');
  grad.addColorStop(1, '#8fbf6a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 130, 600, 460);
  text(ctx, '🌻 A YEAR IN THE GARDEN 🌻', 640, 180, 28, INK, 'bold', 'center');
  text(ctx, `Final score: ${scoreOf(state)}`, 640, 235, 24, '#7a5c2e', 'bold', 'center');
  text(ctx, `Coins earned: ${state.coinsEarned}  ·  Harvests: ${state.harvests}`, 640, 280, 17, INK, 'normal', 'center');
  text(ctx, `Seeds planted: ${state.plantings}  ·  Waterings: ${state.waterings}`, 640, 312, 17, INK, 'normal', 'center');
  text(ctx, `Season stars: ${'★'.repeat(state.stars)}${'☆'.repeat(Math.max(0, 4 - state.stars))}`, 640, 350, 20, '#b8860b', 'bold', 'center');
  const best = Math.max(loadBest(), scoreOf(state));
  text(ctx, `Best score: ${best}`, 640, 390, 16, '#5a6b4a', 'normal', 'center');
  text(ctx, state.stars >= 3 ? 'A master gardener! The hollow blooms all year.' : state.stars >= 1 ? 'A fine harvest. One more year and the hollow is yours.' : 'The soil remembers. Plant again, water sooner.', 640, 430, 15, '#3d5238', 'normal', 'center');
  const btn = yearRestartRect();
  ctx.fillStyle = '#4c8a2e';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  text(ctx, 'PLAY ANOTHER YEAR (R)', btn.x + btn.w / 2, btn.y + 36, 17, '#fff', 'bold', 'center');
}

// ---- the watering can in hand: the cursor's companion ----
function drawCanInHand(ctx, state, time) {
  if (state.selectedTool !== 'water' || state.screen !== 'play' || state.helpOpen) return;
  if (!state.mouse.inside) return;
  const mx = state.mouse.x;
  const my = state.mouse.y;
  const inGarden = mx >= 216 && mx < 1040 && my >= 54 && my < 716;
  drawWateringCan(ctx, mx + 26, my - 18, 1.1, -0.25);
  if (inGarden) {
    ctx.fillStyle = '#5aa9e6';
    for (let d = 0; d < 3; d++) {
      const dy = ((time * 60 + d * 14) % 42);
      ctx.beginPath();
      ctx.arc(mx - 8 + d * 8, my + 2 + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state, time);
    return;
  }
  // Sidebars sit on a warm paper background.
  ctx.fillStyle = '#f3ead0';
  ctx.fillRect(0, 54, 208, 662);
  ctx.fillRect(1048, 54, 232, 662);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawOrders(ctx, state);
  drawSeasonGoal(ctx, state);
  drawGarden(ctx, state, time);
  drawSeedPouch(ctx, state);
  drawHarvestBasket(ctx, state);
  drawToolbar(ctx, state, time);
  drawTooltip(ctx, state);
  drawCanInHand(ctx, state, time);
  if (state.helpOpen) drawHelp(ctx, state);
  else if (state.screen === 'daySummary') drawSummary(ctx, state, 'day');
  else if (state.screen === 'seasonSummary') drawSummary(ctx, state, 'season');
  else if (state.screen === 'yearComplete') drawYearComplete(ctx, state);
}
