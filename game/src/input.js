// Sunnybrook Garden — mouse and keyboard input.
// One clear job: turn pointer and key events into game actions. It asks
// render.js where the clickable regions are and crops.js what each action
// does; it holds no rules of its own.

import { CROP_ORDER, CROPS, VIEW_W, VIEW_H } from './config.js';
import { buySeeds, endDay, harvestPlot, plantSeed, waterPlot } from './crops.js';
import { LAYOUT, hitButton, plotAt, seedCardAt, toolAt } from './render.js';
import { playSound, unlockAudio } from './audio.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (VIEW_W / rect.width),
    y: (clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function say(state, text) {
  state.message = text;
  state.messageUntil = Date.now() + 6000;
}

function burst(state, x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 3,
      vy: -Math.random() * 2.5 - 0.5,
      life: 1, size: 2 + Math.random() * 3, color,
    });
  }
}

export function attachInput(canvas, state, ui) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(canvas, e.clientX, e.clientY);
    ui.mouse = p;
    ui.hoverPlot = plotAt(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => { ui.hoverPlot = -1; });

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toLogical(canvas, e.clientX, e.clientY);
    ui.mouse = p;

    // The night summary dismisses on any click.
    if (state.daySummary) {
      state.daySummary = null;
      playSound('day', state.muted);
      return;
    }

    // Pond refills the can.
    if (hitButton(p.x, p.y, 'pond')) {
      state.canLevel = 100;
      say(state, 'Can refilled at the pond — 100% water.');
      playSound('water', state.muted);
      return;
    }

    // End Day.
    if (hitButton(p.x, p.y, 'endDay')) {
      const s = endDay(state);
      say(state, s.rain ? 'Rain fell overnight — every bed is soaked!' : 'A new day dawns over Sunnybrook.');
      playSound('day', state.muted);
      return;
    }

    // Tool buttons.
    const tool = toolAt(p.x, p.y);
    if (tool) {
      state.tool = tool;
      say(state, tool === 'seed' ? 'Planting tool — pick a seed, then click a bed.'
        : tool === 'can' ? 'Watering can — click a bed to water it.'
        : 'Harvest hand — click a ripe crop (or a weed) to pick it.');
      return;
    }

    // Seed cards: click buys one, shift-click buys three; plain click also selects.
    const seedIdx = seedCardAt(p.x, p.y);
    if (seedIdx >= 0) {
      const id = CROP_ORDER[seedIdx];
      state.selectedCrop = id;
      state.tool = 'seed';
      if (e.shiftKey) {
        const err = buySeeds(state, id, 3);
        if (err) { say(state, err); playSound('error', state.muted); }
        else { say(state, `Bought 3 ${CROPS[id].name} seeds.`); playSound('coin', state.muted); }
      } else if ((state.seeds[id] || 0) === 0) {
        const err = buySeeds(state, id, 1);
        if (err) { say(state, err); playSound('error', state.muted); }
        else { say(state, `Bought 1 ${CROPS[id].name} seed — now plant it!`); playSound('coin', state.muted); }
      }
      return;
    }

    // Garden beds.
    const plotIdx = plotAt(p.x, p.y);
    if (plotIdx >= 0) {
      const plot = state.plots[plotIdx];
      if (state.tool === 'seed') {
        const err = plantSeed(state, plotIdx);
        if (err) { say(state, err); playSound('error', state.muted); }
        else {
          say(state, `Planted ${CROPS[state.selectedCrop].name} — water it so it grows!`);
          playSound('plant', state.muted);
          burst(state, p.x, p.y, '#7ec850', 8);
        }
      } else if (state.tool === 'can') {
        const err = waterPlot(state, plotIdx);
        if (err) { say(state, err); playSound('error', state.muted); }
        else {
          playSound('water', state.muted);
          burst(state, p.x, p.y - 20, '#4da6ff', 14);
          if (!plot.crop) say(state, 'Soil dampened — ready for a seed.');
        }
      } else {
        const before = state.coins;
        const msg = harvestPlot(state, plotIdx);
        say(state, msg);
        if (state.coins > before) {
          playSound('harvest', state.muted);
          playSound('coin', state.muted);
          burst(state, p.x, p.y, '#ffd94d', 12);
          const f = state.floaters[state.floaters.length - 1];
          if (f) { f.x = p.x; f.y = p.y - 10; }
        } else if (msg.startsWith('Weed')) playSound('weed', state.muted);
        else playSound('error', state.muted);
      }
      return;
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '6') {
      state.selectedCrop = CROP_ORDER[Number(e.key) - 1];
      state.tool = 'seed';
      say(state, `${CROPS[state.selectedCrop].name} selected — click a bed to plant.`);
    } else if (e.key === 'w' || e.key === 'W') {
      state.tool = 'can';
    } else if (e.key === 'h' || e.key === 'H') {
      state.tool = 'hand';
    } else if (e.key === ' ') {
      e.preventDefault();
      if (state.daySummary) state.daySummary = null;
      else endDay(state);
      playSound('day', state.muted);
    } else if (e.key === 'm' || e.key === 'M') {
      state.muted = !state.muted;
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
    }
  });
}
