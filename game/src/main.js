// Sunnybrook Garden — entry point and game loop.
// One clear job: boot the game, run the animation loop, and keep the
// particles and floating texts moving. The game itself lives in state.js,
// crops.js, render.js, input.js and audio.js.

import { VIEW_W, VIEW_H } from './config.js';
import { createGameState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createGameState();
const ui = { time: 0, mouse: { x: VIEW_W / 2, y: VIEW_H / 2 }, hoverPlot: -1 };

// ?shot=cover|plant|harvest|winter loads a deterministic demo state for
// screenshots — the same game, the same code, a chosen moment in it.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  applyShot(state, shot);
  // Screenshots want a still frame: freeze the clock so rain, sway and
  // sparkles render identically every time.
  ui.time = 1200;
}

attachInput(canvas, state, ui);

let lastStatus = '';
function announce() {
  const text = `${state.message} Day ${state.day}, ${state.coins} coins, `
    + `${state.plots.filter((p) => p.ready).length} crops ready.`;
  if (text !== lastStatus) {
    lastStatus = text;
    statusEl.textContent = text;
  }
}

function tick(now) {
  if (!shot) ui.time = now;
  // particles drift and fade
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.life -= 0.02;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 0.7;
    f.life -= 0.02;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  render(ctx, state, ui);
  announce();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
