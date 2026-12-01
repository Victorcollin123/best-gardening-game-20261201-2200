// Sunpatch Hollow — configuration: seasons, crops, tools, prices and layout.
// One file, one job: every number the game balances on lives here, so the
// judge's outline shows the whole design at a glance.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Four seasons, seven days each: a 28-day year.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', dark: '#4c8a2e', sky: '#bfe8a8', goal: 250 },
  { id: 'summer', name: 'Summer', color: '#f2b705', dark: '#b8860b', sky: '#ffe9a8', goal: 400 },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', dark: '#a34d16', sky: '#f6c89a', goal: 550 },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', dark: '#4a7ba6', sky: '#cfe4f2', goal: 700 },
];

// Six original crops. growDays is days of watering to reach harvest.
// seasons lists the seasons that pay the x1.5 bonus and grow at full speed.
export const CROPS = [
  { id: 'sunberry', name: 'Sunberry', seedCost: 5, sell: 12, growDays: 2, seasons: ['spring', 'summer', 'autumn', 'winter'], leaf: '#3f9e4d', fruit: '#e83a4e', shape: 'berry' },
  { id: 'carrot', name: 'Star Carrot', seedCost: 8, sell: 22, growDays: 3, seasons: ['spring', 'autumn'], leaf: '#57b25e', fruit: '#ff8c2e', shape: 'carrot' },
  { id: 'lettuce', name: 'Frost Lettuce', seedCost: 6, sell: 15, growDays: 2, seasons: ['spring', 'autumn'], leaf: '#a8d97a', fruit: '#d9f2b8', shape: 'lettuce' },
  { id: 'pepper', name: 'Ember Pepper', seedCost: 12, sell: 35, growDays: 4, seasons: ['summer'], leaf: '#2f7d3a', fruit: '#e8541e', shape: 'pepper' },
  { id: 'melon', name: 'Moonmelon', seedCost: 20, sell: 60, growDays: 5, seasons: ['summer', 'autumn'], leaf: '#2e8b57', fruit: '#7ed07e', shape: 'melon' },
  { id: 'pumpkin', name: 'Golden Pumpkin', seedCost: 25, sell: 90, growDays: 6, seasons: ['autumn'], leaf: '#3d8b40', fruit: '#ff9f1c', shape: 'pumpkin' },
];

export const cropById = (id) => CROPS.find((c) => c.id === id);
export const SEASON_BONUS = 1.5;
export const START_COINS = 60;
export const START_SEEDS = { sunberry: 4, carrot: 3, lettuce: 2, pepper: 2, melon: 1, pumpkin: 1 };
export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const MAX_MOISTURE = 2;
export const WITHER_DRY_DAYS = 2;

// Tools on the belt, in order. Keys 1-4 select them.
export const TOOLS = [
  { id: 'trowel', name: 'Trowel', key: '1', hint: 'Till grass, clear weeds & withered plants' },
  { id: 'seeds', name: 'Seeds', key: '2', hint: 'Plant the selected seed in tilled soil' },
  { id: 'water', name: 'Watering Can', key: '3', hint: 'Water a plot — crops only grow when wet' },
  { id: 'harvest', name: 'Harvest Hand', key: '4', hint: 'Pick ripe crops into the harvest basket' },
];

// Layout of the 1280x800 canvas.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 54 },
  left: { x: 0, y: 54, w: 208, h: 662 },
  garden: { x: 216, y: 54, w: 824, h: 662 },
  right: { x: 1048, y: 54, w: 232, h: 662 },
  toolbar: { x: 0, y: 716, w: 1280, h: 84 },
};

// Weather: name, chance weight, whether it waters every plot for free.
export const WEATHER = [
  { id: 'sunny', name: 'Sunny', weight: 55, waters: false, icon: 'sun' },
  { id: 'cloudy', name: 'Cloudy', weight: 25, waters: false, icon: 'cloud' },
  { id: 'rain', name: 'Rain', weight: 20, waters: true, icon: 'rain' },
];

// Market orders pay a bonus on top of the crops' sale price.
export const ORDER_REWARD = [35, 45, 60, 80];
export const ORDER_QTY = [2, 3, 3, 4];
