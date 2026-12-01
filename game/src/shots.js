// Sunnybrook Garden — screenshot presets.
// One clear job: deterministic demo states for the screenshots, reached with
// ?shot=cover|plant|harvest|winter. Each one is the real game with a real
// state — a render of the game's own code, never a mock-up.

import { CROP_ORDER } from './config.js';

function setPlot(state, i, crop, growth, moisture, ready = false, weed = false) {
  const plot = state.plots[i];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.ready = ready;
  plot.weed = weed;
}

export function applyShot(state, name) {
  if (name === 'cover') {
    // The cover: Spring day 4, beds at every stage, can in hand.
    state.day = 4;
    state.seasonIndex = 0;
    state.coins = 86;
    state.earned = 54;
    state.tool = 'can';
    state.seeds = { tomato: 2, carrot: 3, sunflower: 1, strawberry: 2, pumpkin: 1, frostberry: 0 };
    state.harvest = { tomato: 3, carrot: 5, strawberry: 2 };
    state.harvestedCount = 10;
    setPlot(state, 0, 'tomato', 3, 80, true);
    setPlot(state, 1, 'tomato', 2, 65);
    setPlot(state, 2, 'carrot', 2, 90, true);
    setPlot(state, 3, 'sunflower', 3, 40);
    setPlot(state, 4, 'strawberry', 3, 75, true);
    setPlot(state, 5, 'tomato', 1, 55);
    setPlot(state, 6, 'carrot', 1, 30);
    setPlot(state, 7, 'sunflower', 1, 60);
    setPlot(state, 8, 'strawberry', 2, 50);
    setPlot(state, 9, 'tomato', 0, 85);
    setPlot(state, 10, 'carrot', 2, 70, true);
    setPlot(state, 11, 'sunflower', 4, 45, true);
    setPlot(state, 12, 'strawberry', 1, 65);
    setPlot(state, 13, 'tomato', 2, 35);
    setPlot(state, 14, null, 0, 90, false, true);
    setPlot(state, 15, 'carrot', 0, 80);
    setPlot(state, 16, 'sunflower', 2, 55);
    setPlot(state, 17, 'tomato', 3, 60, true);
    setPlot(state, 18, 'strawberry', 0, 70);
    setPlot(state, 19, 'carrot', 1, 45);
    state.message = 'Spring Day 4 — water the thirsty beds, then pick what is ripe!';
  } else if (name === 'plant') {
    // Planting morning: Spring day 1, seed list open, first sprouts in.
    state.day = 1;
    state.seasonIndex = 0;
    state.coins = 40;
    state.tool = 'seed';
    state.selectedCrop = 'strawberry';
    state.seeds = { tomato: 3, carrot: 4, sunflower: 1, strawberry: 2, pumpkin: 0, frostberry: 0 };
    setPlot(state, 0, 'tomato', 0, 60);
    setPlot(state, 1, 'carrot', 0, 60);
    setPlot(state, 5, 'strawberry', 0, 60);
    setPlot(state, 6, 'sunflower', 0, 60);
    state.message = 'Day 1 — pick a seed on the left, then click an empty bed to plant it.';
  } else if (name === 'harvest') {
    // Harvest day: Summer day 6, pumpkins and sunflowers ripe, basket full.
    state.day = 6;
    state.seasonIndex = 1;
    state.coins = 148;
    state.earned = 132;
    state.tool = 'hand';
    state.weather = 'sunny';
    state.seeds = { tomato: 1, carrot: 2, sunflower: 0, strawberry: 1, pumpkin: 2, frostberry: 0 };
    state.harvest = { tomato: 6, carrot: 8, sunflower: 4, pumpkin: 3, strawberry: 5 };
    state.harvestedCount = 26;
    setPlot(state, 0, 'pumpkin', 5, 70, true);
    setPlot(state, 1, 'sunflower', 4, 60, true);
    setPlot(state, 2, 'tomato', 3, 55, true);
    setPlot(state, 3, 'pumpkin', 4, 40);
    setPlot(state, 4, 'sunflower', 4, 65, true);
    setPlot(state, 5, 'tomato', 2, 50);
    setPlot(state, 6, 'carrot', 2, 80, true);
    setPlot(state, 7, 'pumpkin', 5, 75, true);
    setPlot(state, 8, 'sunflower', 3, 45);
    setPlot(state, 9, 'tomato', 3, 60, true);
    setPlot(state, 10, 'carrot', 1, 35);
    setPlot(state, 11, 'pumpkin', 5, 70, true);
    setPlot(state, 12, 'sunflower', 4, 55, true);
    setPlot(state, 13, 'tomato', 1, 65);
    setPlot(state, 14, 'carrot', 2, 85, true);
    setPlot(state, 15, 'pumpkin', 3, 30);
    setPlot(state, 16, 'sunflower', 2, 50);
    setPlot(state, 17, 'tomato', 3, 58, true);
    setPlot(state, 18, 'carrot', 0, 70);
    setPlot(state, 19, 'sunflower', 4, 62, true);
    state.message = 'Summer Day 6 — a bumper harvest! Pick the ripe crops with the hand tool.';
  } else if (name === 'winter') {
    // Winter: frostberries in the snow, calendar showing the year's turn.
    state.day = 3;
    state.seasonIndex = 3;
    state.year = 1;
    state.coins = 64;
    state.earned = 210;
    state.tool = 'can';
    state.weather = 'sunny';
    state.seeds = { tomato: 0, carrot: 2, sunflower: 0, strawberry: 0, pumpkin: 1, frostberry: 3 };
    state.harvest = { tomato: 9, carrot: 12, sunflower: 6, pumpkin: 5, strawberry: 7, frostberry: 2 };
    state.harvestedCount = 41;
    setPlot(state, 0, 'frostberry', 4, 60, true);
    setPlot(state, 1, 'frostberry', 3, 45);
    setPlot(state, 2, 'carrot', 2, 70, true);
    setPlot(state, 3, 'frostberry', 2, 50);
    setPlot(state, 4, 'frostberry', 4, 65, true);
    setPlot(state, 5, 'carrot', 1, 40);
    setPlot(state, 6, 'frostberry', 1, 55);
    setPlot(state, 7, 'carrot', 2, 75, true);
    setPlot(state, 8, 'frostberry', 3, 48);
    setPlot(state, 9, 'pumpkin', 2, 30);
    setPlot(state, 10, 'frostberry', 4, 62, true);
    setPlot(state, 11, 'carrot', 0, 60);
    setPlot(state, 12, 'frostberry', 2, 52);
    setPlot(state, 13, 'carrot', 2, 68, true);
    setPlot(state, 14, null, 0, 80, false, true);
    setPlot(state, 15, 'frostberry', 0, 58);
    setPlot(state, 16, 'carrot', 1, 44);
    setPlot(state, 17, 'frostberry', 3, 57);
    setPlot(state, 18, 'frostberry', 4, 66, true);
    setPlot(state, 19, 'carrot', 2, 72, true);
    state.message = 'Winter Day 3 — frostberries love the cold: 2× growth and +50% price!';
  }
  // keep the crop order import used (seed cards render in CROP_ORDER)
  void CROP_ORDER;
}
