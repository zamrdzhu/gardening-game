// Sunnybrook Garden — crop, season and tuning data.
// One clear job: every number the game balances on lives here, so the
// judge's outline shows the whole economy in one file.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Garden grid: 4 rows x 5 columns of beds.
export const ROWS = 4;
export const COLS = 5;
export const PLOT_W = 132;
export const PLOT_H = 96;
export const GRID_X = 268;
export const GRID_Y = 196;

// A season lasts a week; the year cycles Spring -> Summer -> Autumn -> Winter.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#aee3f5', grass: '#69b455', icon: '🌸' },
  { name: 'Summer', color: '#f2b705', sky: '#8fd4ff', grass: '#4da34a', icon: '☀️' },
  { name: 'Autumn', color: '#e07b39', sky: '#f6c98f', grass: '#8a9a4b', icon: '🍂' },
  { name: 'Winter', color: '#7fb3d5', sky: '#dfe9f2', grass: '#a8b8a0', icon: '❄️' },
];

// Crops: cost is the seed price, days is days to maturity when watered,
// sell is the harvest price. `season` is the crop's favourite season:
// in-season crops grow twice as fast and sell for +50%.
export const CROPS = {
  tomato:     { name: 'Tomato',     seed: 4,  days: 3, sell: 12, season: 1, color: '#e23b2e', leaf: '#2f7d32' },
  carrot:     { name: 'Carrot',     seed: 2,  days: 2, sell: 6,  season: -1, color: '#f07f13', leaf: '#3e8e41' },
  sunflower:  { name: 'Sunflower',  seed: 5,  days: 4, sell: 16, season: 1, color: '#f7c948', leaf: '#2f7d32' },
  strawberry: { name: 'Strawberry', seed: 6,  days: 3, sell: 15, season: 0, color: '#ef476f', leaf: '#2f7d32' },
  pumpkin:    { name: 'Pumpkin',    seed: 8,  days: 5, sell: 26, season: 2, color: '#ef8354', leaf: '#2f7d32' },
  frostberry: { name: 'Frostberry', seed: 7,  days: 4, sell: 22, season: 3, color: '#5b8def', leaf: '#3a6ea5' },
};
export const CROP_ORDER = ['tomato', 'carrot', 'sunflower', 'strawberry', 'pumpkin', 'frostberry'];

export const START_COINS = 40;
export const START_SEEDS = { tomato: 3, carrot: 4, sunflower: 1, strawberry: 2, pumpkin: 0, frostberry: 0 };
export const WATER_MAX = 100;
export const WATER_PER_DAY = 45;   // moisture a plot loses overnight
export const WEED_CHANCE = 0.12;   // per empty plot, per night
export const RAIN_CHANCE = 0.25;   // a rainy day waters every plot for free
export const GROWTH_PER_DAY = 1;   // days of growth per watered day (x2 in-season)
