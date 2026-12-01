// Sunnybrook Garden — game state.
// One clear job: the shape of a saved game and the functions that build,
// reset and summarise it. No drawing and no input handling live here.

import { COLS, ROWS, START_COINS, START_SEEDS, CROP_ORDER } from './config.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, weed: false, ready: false };
}

export function createGameState() {
  const plots = [];
  for (let i = 0; i < ROWS * COLS; i++) plots.push(emptyPlot());
  return {
    coins: START_COINS,
    day: 1,                 // day within the current season, 1..7
    seasonIndex: 0,         // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
    year: 1,
    weather: 'sunny',       // 'sunny' | 'rainy'
    seeds: { ...START_SEEDS },
    harvest: {},            // crop id -> count sold-ready in the basket
    earned: 0,              // coins earned from selling, all time
    harvestedCount: 0,
    plots,
    tool: 'seed',           // 'seed' | 'can' | 'hand'
    selectedCrop: 'tomato',
    message: 'Welcome to Sunnybrook Garden! Pick a seed, plant it, water it.',
    messageUntil: 0,
    daySummary: null,       // { grown, harvested, weeds, rain } shown after End Day
    canLevel: 100,          // watering-can water, refills at the pond
    muted: false,
    particles: [],
    floaters: [],           // floating "+12" coin texts
  };
}

export function seasonOf(state) {
  return state.seasonIndex;
}

export function totalDays(state) {
  return (state.year - 1) * 28 + state.seasonIndex * 7 + state.day;
}

export function cropCountPlanted(state) {
  return state.plots.filter((p) => p.crop).length;
}

export function readyCount(state) {
  return state.plots.filter((p) => p.ready).length;
}

export function basketTotal(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function seedTotal(state) {
  return CROP_ORDER.reduce((a, id) => a + (state.seeds[id] || 0), 0);
}
