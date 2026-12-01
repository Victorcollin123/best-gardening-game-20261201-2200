// Sunpatch Hollow — geometry: every clickable rectangle on the 1280x800
// canvas, computed from the layout in config.js. Input hit-tests against
// these and render draws inside them, so the two can never drift apart.

import { LAYOUT, PLOT_COLS, PLOT_ROWS } from './config.js';

export function plotRect(i) {
  const g = LAYOUT.garden;
  const bedGap = 16;
  const bedW = (g.w - bedGap) / 2;
  const bedH = (g.h - bedGap) / 2;
  const col = i % PLOT_COLS;
  const row = Math.floor(i / PLOT_COLS);
  const bedCol = Math.floor(col / 3);
  const bedRow = Math.floor(row / 2);
  const colInBed = col % 3;
  const rowInBed = row % 2;
  const pad = 10;
  const gap = 8;
  const pw = Math.floor((bedW - pad * 2 - gap * 2) / 3);
  const ph = Math.floor((bedH - pad * 2 - gap) / 2);
  const bedX = g.x + bedCol * (bedW + bedGap);
  const bedY = g.y + bedRow * (bedH + bedGap);
  return {
    x: bedX + pad + colInBed * (pw + gap),
    y: bedY + pad + rowInBed * (ph + gap),
    w: pw,
    h: ph,
    bedX,
    bedY,
    bedW,
    bedH,
  };
}

export function bedRect(bedCol, bedRow) {
  const g = LAYOUT.garden;
  const bedGap = 16;
  const bedW = (g.w - bedGap) / 2;
  const bedH = (g.h - bedGap) / 2;
  return {
    x: g.x + bedCol * (bedW + bedGap),
    y: g.y + bedRow * (bedH + bedGap),
    w: bedW,
    h: bedH,
  };
}

export function toolRect(i) {
  return { x: 24 + i * 162, y: 726, w: 150, h: 56 };
}

export function endDayRect() {
  return { x: 1140, y: 9, w: 128, h: 36 };
}

export function helpRect() {
  return { x: 1024, y: 9, w: 104, h: 36 };
}

export function sellRect() {
  const r = LAYOUT.right;
  return { x: r.x + 12, y: r.y + r.h - 96, w: r.w - 24, h: 40 };
}

export function seedRowRect(i) {
  const r = LAYOUT.right;
  return { x: r.x + 8, y: r.y + 84 + i * 40, w: r.w - 16, h: 36 };
}

export function harvestRowRect(i) {
  const r = LAYOUT.right;
  return { x: r.x + 8, y: r.y + 350 + i * 30, w: r.w - 16, h: 28 };
}

export function calendarCellRect(seasonIdx, dayIdx) {
  const l = LAYOUT.left;
  const x0 = l.x + 36;
  const y0 = l.y + 66;
  const cw = 22;
  const ch = 24;
  return { x: x0 + dayIdx * cw, y: y0 + seasonIdx * ch, w: cw - 3, h: ch - 3 };
}

export function titleStartRect() {
  return { x: 490, y: 560, w: 300, h: 64 };
}

export function summaryContinueRect() {
  return { x: 490, y: 600, w: 300, h: 56 };
}

export function yearRestartRect() {
  return { x: 490, y: 620, w: 300, h: 56 };
}

export function helpCloseRect() {
  return { x: 880, y: 150, w: 120, h: 40 };
}

export function pointIn(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
