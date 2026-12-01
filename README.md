# SUNPATCH HOLLOW — Till · Plant · Water · Harvest

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Victorcollin123/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Victorcollin123/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original gardening game for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200): run a four-bed garden through a 28-day year — till the soil, plant six original crops, water them with the watering can in hand, harvest into the basket, fill market orders, and beat each season's coin goal before the year ends. All from static files, no network, no build step, no sound.

## The game

You are the gardener of **Sunpatch Hollow**. Four beds, six crops, four seasons — and the calendar is always watching.

- **Six crops on six schedules** — Sunberry (2 days), Frost Lettuce (2), Star Carrot (3), Ember Pepper (4), Moonmelon (5), Golden Pumpkin (6). Fast crops pay quick; slow crops pay big.
- **Seasons matter** — every crop has seasons where it grows at full speed and sells for ×1.5. The season calendar on screen shows all 28 days, with today ringed. Planting out of season still works, at half speed.
- **Water carries between days** — a watered plot grows overnight and dries out; a dry crop stalls, and two dry days wither it. Rain waters every bed for free.
- **Market orders** — two orders a day (e.g. 3 × Sunberry) pay a bonus on top of the sale when the basket covers them at selling time.
- **Weeds and crows** — weeds sprout in empty beds and block planting until cleared with the trowel; crows land on grown crops and eat them overnight unless you click to shoo them.
- **A day that ends cleanly** — End Day brings a morning report (growth, ripe crops, weeds, withering, crows, rain), then the next day. Each season ends with a goal check and a star; the year ends with a final score and a restart.

## Controls

| Key | Action |
| --- | --- |
| 1 / 2 / 3 / 4 | Trowel / Seeds / Watering Can / Harvest Hand |
| 5 / 6 / 7 / 8 / 9 / 0 | Select seed (Sunberry, Carrot, Lettuce, Pepper, Melon, Pumpkin) |
| Mouse | Click a plot to use the tool; click a seed row to select it, + to buy one |
| N / Enter | End the day |
| S | Sell the harvest basket |
| H | Help |
| R | Play another year (on the year-complete screen) |

Hover any plot for a tooltip: crop, growth stage, water level, and what to do next.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```sh
node serve.ts   # http://localhost:8080
```

Screenshots are staged deterministically with `?shot=cover|plant|harvest|season` (see `shots.json`); each is a real render of the game's own code.

## Files

- `game/index.html` — the page; `game/src/` — one job per file: `config.js` (seasons, crops, prices), `state.js` (garden state, calendar, orders), `crops.js` (plant/water/harvest rules, the overnight step, selling), `geometry.js` (every clickable rectangle), `input.js` (mouse + keyboard), `render.js` (all drawing), `shots.js` (deterministic screenshot scenes), `main.js` (boot + loop).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — 4 real renders: the lush summer garden (cover), spring planting, the autumn harvest, and the season-complete report.
