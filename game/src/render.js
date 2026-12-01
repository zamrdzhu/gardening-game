// Sunnybrook Garden — all canvas drawing.
// One clear job: turn the state into a picture. Nothing here changes the
// game; every rule lives in crops.js and state.js.

import {
  COLS, CROP_ORDER, CROPS, DAYS_PER_SEASON, GRID_X, GRID_Y,
  PLOT_H, PLOT_W, ROWS, SEASONS, VIEW_H, VIEW_W,
} from './config.js';
import { growthStage, seasonBonus, sellPrice } from './crops.js';
import { basketTotal, readyCount } from './state.js';

// ---- layout (shared with input.js) ----
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: VIEW_W, h: 64 },
  calendar: { x: 268, y: 72, w: 692, h: 52 },
  tools: { x: 12, y: 132, w: 240, h: 108 },
  seeds: { x: 12, y: 252, w: 240, h: 330 },
  shop: { x: 12, y: 594, w: 240, h: 110 },
  gardenLabel: { x: GRID_X, y: 132, w: 692, h: 52 },
  basket: { x: 976, y: 132, w: 292, h: 250 },
  tips: { x: 976, y: 394, w: 292, h: 150 },
  endDay: { x: 976, y: 556, w: 292, h: 64 },
  pond: { x: 560, y: 636, w: 220, h: 120 },
  gardener: { x: 300, y: 620, w: 220, h: 150 },
  message: { x: 268, y: 764, w: 692, h: 28 },
};

export function plotRect(i) {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  return { x: GRID_X + c * (PLOT_W + 8), y: GRID_Y + r * (PLOT_H + 8), w: PLOT_W, h: PLOT_H };
}

export function plotAt(x, y) {
  for (let i = 0; i < ROWS * COLS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function seedCardRect(i) {
  return { x: LAYOUT.seeds.x + 8, y: LAYOUT.seeds.y + 30 + i * 50, w: LAYOUT.seeds.w - 16, h: 46 };
}

export function seedCardAt(x, y) {
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const r = seedCardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function toolRect(name) {
  const order = ['seed', 'can', 'hand'];
  const i = order.indexOf(name);
  return { x: LAYOUT.tools.x + 8 + i * 76, y: LAYOUT.tools.y + 30, w: 70, h: 66 };
}

export function toolAt(x, y) {
  for (const name of ['seed', 'can', 'hand']) {
    const r = toolRect(name);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return name;
  }
  return null;
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
export function hitButton(x, y, name) { return inRect(x, y, LAYOUT[name]); }

// ---- small helpers ----
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, r, fill = 'rgba(255,250,235,0.94)') {
  ctx.fillStyle = fill;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ---- plant drawing: every crop recognisable at every stage ----
function drawLeaves(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, rot] of [[-1, 0, -0.6], [1, 0, 0.6], [0, -1, 0]]) {
    ctx.save();
    ctx.translate(x + dx * size * 0.4, y + dy * size * 0.3);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.55, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCropPlant(ctx, cropId, stage, cx, cy, s) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // sprout: two tiny leaves
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10 * s); ctx.stroke();
    drawLeaves(ctx, 0, -10 * s, 9 * s, crop.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18 * s); ctx.stroke();
    drawLeaves(ctx, 0, -14 * s, 15 * s, crop.leaf);
    drawLeaves(ctx, -8 * s, -6 * s, 11 * s, crop.leaf);
    drawLeaves(ctx, 8 * s, -6 * s, 11 * s, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s); ctx.stroke();
    drawLeaves(ctx, 0, -20 * s, 19 * s, crop.leaf);
    drawLeaves(ctx, -12 * s, -10 * s, 14 * s, crop.leaf);
    drawLeaves(ctx, 12 * s, -10 * s, 14 * s, crop.leaf);
    // buds: pale dots of the coming fruit
    ctx.fillStyle = '#fff8d6';
    for (const [bx, by] of [[-10, -22], [10, -24], [0, -30]]) {
      ctx.beginPath(); ctx.arc(bx * s, by * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    drawRipeCrop(ctx, cropId, s);
  }
  ctx.restore();
}

function drawRipeCrop(ctx, cropId, s) {
  const crop = CROPS[cropId];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s); ctx.stroke();
  drawLeaves(ctx, 0, -18 * s, 18 * s, crop.leaf);
  drawLeaves(ctx, -12 * s, -8 * s, 13 * s, crop.leaf);
  drawLeaves(ctx, 12 * s, -8 * s, 13 * s, crop.leaf);
  ctx.fillStyle = crop.color;
  if (cropId === 'tomato') {
    for (const [fx, fy] of [[-11, -20], [11, -22], [0, -14]]) {
      ctx.beginPath(); ctx.arc(fx * s, fy * s, 8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc((fx - 2.5) * s, (fy - 2.5) * s, 2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
    }
  } else if (cropId === 'carrot') {
    for (const [fx, fy] of [[-9, -2], [9, -2], [0, -4]]) {
      ctx.beginPath();
      ctx.moveTo(fx * s, (fy - 8) * s);
      ctx.lineTo((fx - 5) * s, (fy + 10) * s);
      ctx.lineTo((fx + 5) * s, (fy + 10) * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(0, -6 * s, 17 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85a17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -6 * s, 9 * s, 13 * s, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (cropId === 'sunflower') {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -38 * s); ctx.stroke();
    ctx.fillStyle = '#f7c948';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 12 * s, -38 * s + Math.sin(a) * 12 * s, 6 * s, 3.5 * s, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.arc(0, -38 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
  } else if (cropId === 'strawberry') {
    for (const [fx, fy] of [[-11, -16], [11, -18], [0, -10], [-4, -24]]) {
      ctx.beginPath(); ctx.arc(fx * s, fy * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else { // frostberry
    for (const [fx, fy] of [[-11, -18], [11, -20], [0, -12]]) {
      ctx.beginPath(); ctx.arc(fx * s, fy * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfe6ff';
      ctx.beginPath(); ctx.arc((fx - 2) * s, (fy - 2) * s, 2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
    }
  }
}

// ---- the watering can, drawn in the gardener's hand and at the cursor ----
export function drawWateringCan(ctx, x, y, scale, tilt = -0.3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8def';
  roundRect(ctx, -16, -12, 34, 22, 6); ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(30, -14); ctx.lineTo(30, -2); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath(); ctx.arc(33, -14, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath(); ctx.arc(-20, -4, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a6ea5'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-4, -12, 10, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

// ---- main render ----
export function render(ctx, state, ui) {
  const season = SEASONS[state.seasonIndex];
  const t = ui.time;

  // sky + sun + clouds
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.6, '#eaf6e3');
  sky.addColorStop(1, season.grass);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1215, 102, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 84, 1], [520, 60, 0.8], [880, 96, 1.1]]) {
    const drift = Math.sin(t / 3000 + cx) * 8;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift + 26 * s, cy + 4, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // fence + grass
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 128, VIEW_W, 8);
  ctx.fillStyle = '#a9743f';
  for (let x = 20; x < VIEW_W; x += 90) ctx.fillRect(x, 96, 14, 40);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 136, VIEW_W, VIEW_H - 136);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % VIEW_W;
    const gy = 150 + ((i * 97) % 620);
    ctx.beginPath(); ctx.ellipse(gx, gy, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120,160,220,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 137 + (t / 8) % 137) % VIEW_W;
      const ry = (i * 211 + (t / 2) % 800) % 800;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
  if (state.seasonIndex === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(0, 136, VIEW_W, VIEW_H - 136);
  }

  drawTopBar(ctx, state, season);
  drawCalendar(ctx, state, season);
  drawTools(ctx, state);
  drawSeedPanel(ctx, state);
  drawShop(ctx, state);
  drawGardenLabel(ctx, state);
  drawGarden(ctx, state, t);
  drawBasket(ctx, state);
  drawTips(ctx, state, season);
  drawEndDay(ctx, state);
  drawPond(ctx, state, t);
  drawGardener(ctx, state, t);
  drawMessage(ctx, state);
  drawFloaters(ctx, state);
  drawParticles(ctx, state);
  if (state.daySummary) drawDaySummary(ctx, state);
  if (ui.hoverPlot >= 0) drawPlotHover(ctx, state, ui.hoverPlot);
  if (state.tool === 'can') drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 6, 1.1);
  else if (state.tool === 'hand') {
    ctx.font = '30px sans-serif';
    ctx.fillText('✋', ui.mouse.x - 15, ui.mouse.y + 10);
  }
}

function drawTopBar(ctx, state, season) {
  const r = LAYOUT.topBar;
  ctx.fillStyle = 'rgba(30,50,25,0.85)';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#fff8e1';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('🌻 Sunnybrook Garden', 16, 42);
  ctx.font = '20px sans-serif';
  ctx.fillText(`🪙 ${state.coins} coins`, 330, 41);
  ctx.fillText(`💰 earned ${state.earned}`, 490, 41);
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${season.icon} ${season.name} · Year ${state.year} · Day ${state.day}`, VIEW_W - 16, 30);
  ctx.font = '18px sans-serif';
  ctx.fillText(state.weather === 'rainy' ? '🌧 Rainy — beds watered free!' : '☀️ Sunny day', VIEW_W - 16, 54);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, state, season) {
  const r = LAYOUT.calendar;
  panel(ctx, r);
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${season.name} week`, r.x + 10, r.y + 21);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#7a5a30';
  ctx.fillText('7 days a season', r.x + 10, r.y + 40);
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = r.x + 210 + (d - 1) * 66;
    const cy = r.y + 8;
    const current = d === state.day;
    ctx.fillStyle = current ? season.color : '#e8dcc0';
    roundRect(ctx, cx, cy, 56, 36, 8);
    ctx.fill();
    if (current) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = current ? '#fff' : '#5a3c14';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${d}`, cx + 28, cy + 24);
    ctx.textAlign = 'left';
  }
}

function drawTools(ctx, state) {
  const r = LAYOUT.tools;
  panel(ctx, r);
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Tools — keys 1 / 2 / 3', r.x + 10, r.y + 20);
  const tools = [
    ['seed', '🌱 Plant', 'plant seeds'],
    ['can', '💧 Water', `can ${state.canLevel}%`],
    ['hand', '✋ Harvest', 'pick ripe'],
  ];
  for (const [name, label, sub] of tools) {
    const tr = toolRect(name);
    const active = state.tool === name;
    ctx.fillStyle = active ? '#7ec850' : '#efe6c8';
    roundRect(ctx, tr.x, tr.y, tr.w, tr.h, 10);
    ctx.fill();
    if (active) { ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = active ? '#fff' : '#4a3410';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, tr.x + tr.w / 2, tr.y + 26);
    ctx.font = '12px sans-serif';
    ctx.fillText(sub, tr.x + tr.w / 2, tr.y + 48);
    ctx.textAlign = 'left';
  }
}

function drawSeedPanel(ctx, state) {
  const r = LAYOUT.seeds;
  panel(ctx, r);
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🌱 Seeds — click, then plant', r.x + 10, r.y + 20);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const cr = seedCardRect(i);
    const selected = state.tool === 'seed' && state.selectedCrop === id;
    const inSeason = crop.season === state.seasonIndex;
    const owned = state.seeds[id] || 0;
    ctx.fillStyle = selected ? '#c8e6a0' : owned > 0 ? '#fffdf2' : '#e8e0cc';
    roundRect(ctx, cr.x, cr.y, cr.w, cr.h, 9);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 3; ctx.stroke(); }
    drawCropPlant(ctx, id, 3, cr.x + 26, cr.y + 40, 0.55);
    ctx.fillStyle = '#3a2a10';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(crop.name + (inSeason ? ' ★' : ''), cr.x + 52, cr.y + 19);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#7a5a30';
    ctx.fillText(`${crop.days}d · sells ${sellPrice(state, id)} 🪙 · seed ${crop.seed}`, cr.x + 52, cr.y + 37);
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = owned > 0 ? '#2f7d32' : '#b00';
    ctx.fillText(`×${owned}`, cr.x + cr.w - 8, cr.y + 20);
    ctx.textAlign = 'left';
  });
}

function drawShop(ctx, state) {
  const r = LAYOUT.shop;
  panel(ctx, r, 'rgba(255,244,200,0.95)');
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🛒 Seed shop', r.x + 10, r.y + 20);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#7a5a30';
  ctx.fillText('Click a seed card to buy 1;', r.x + 10, r.y + 42);
  ctx.fillText('Shift-click buys 3. Selling', r.x + 10, r.y + 62);
  ctx.fillText('harvests earns the coins.', r.x + 10, r.y + 84);
}

function drawGardenLabel(ctx, state) {
  const r = LAYOUT.gardenLabel;
  const dark = state.seasonIndex === 3; // snow washes white text out
  ctx.fillStyle = dark ? '#2f4a1e' : '#fff8e1';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('🌿 Your garden beds', r.x, r.y + 22);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = dark ? '#4a5a35' : '#e8f5d8';
  const planted = state.plots.filter((p) => p.crop).length;
  ctx.fillText(`${planted}/20 beds planted · ${readyCount(state)} ready to pick · click a bed to ${state.tool === 'can' ? 'water it' : state.tool === 'hand' ? 'harvest it' : 'plant the chosen seed'}`, r.x, r.y + 44);
}

function drawGarden(ctx, state, t) {
  for (let i = 0; i < ROWS * COLS; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    // soil bed
    ctx.fillStyle = plot.moisture > 40 ? '#5a3a1e' : '#7a5230';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#4a2f16';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h - 14;
    if (plot.weed) {
      ctx.font = '26px sans-serif';
      ctx.fillText('🌿', cx - 26, cy - 8);
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText('WEED — click ✋', cx - 44, r.y + 16);
    } else if (plot.crop) {
      const sway = Math.sin(t / 700 + i) * 2;
      drawCropPlant(ctx, plot.crop, growthStage(plot), cx + sway, cy, 1);
      if (plot.ready) {
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#2f7d32';
        ctx.lineWidth = 3;
        ctx.strokeText('✓ READY', cx - 30, r.y + 16);
        ctx.fillText('✓ READY', cx - 30, r.y + 16);
        // sparkle
        ctx.fillStyle = 'rgba(255,240,120,0.9)';
        for (const [sx, sy] of [[-30, -30], [28, -44], [34, -12]]) {
          const tw = 2 + Math.sin(t / 200 + sx) * 1.5;
          ctx.beginPath(); ctx.arc(cx + sx, cy + sy, Math.max(1, tw), 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#ffe9b0';
        const left = Math.max(0, CROPS[plot.crop].days - Math.floor(plot.growth));
        ctx.fillText(`${CROPS[plot.crop].name} · ${left}d left`, cx - 38, r.y + 15);
      }
    } else {
      ctx.font = '13px sans-serif';
      ctx.fillStyle = 'rgba(255,248,225,0.75)';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', cx, cy - 26);
      ctx.textAlign = 'left';
    }
    // moisture bar
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 8, r.y + r.h - 12, r.w - 16, 7, 3);
    ctx.fill();
    ctx.fillStyle = plot.moisture > 40 ? '#4da6ff' : plot.moisture > 0 ? '#9ecfff' : '#c9b18a';
    roundRect(ctx, r.x + 8, r.y + r.h - 12, (r.w - 16) * (plot.moisture / 100), 7, 3);
    ctx.fill();
  }
}

function drawBasket(ctx, state) {
  const r = LAYOUT.basket;
  panel(ctx, r);
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧺 Harvest basket', r.x + 12, r.y + 24);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#7a5a30';
  ctx.fillText('Ripe crops sell the moment you pick them.', r.x + 12, r.y + 44);
  let y = r.y + 62;
  let any = false;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (!n) continue;
    any = true;
    drawCropPlant(ctx, id, 3, r.x + 26, y + 8, 0.5);
    ctx.fillStyle = '#3a2a10';
    ctx.font = '15px sans-serif';
    ctx.fillText(`${CROPS[id].name} ×${n}`, r.x + 50, y + 14);
    y += 26;
  }
  if (!any) {
    ctx.fillStyle = '#9a8a68';
    ctx.font = '14px sans-serif';
    ctx.fillText('Nothing harvested yet —', r.x + 12, y + 6);
    ctx.fillText('water a bed and wait a day!', r.x + 12, y + 26);
  }
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Total picked: ${state.harvestedCount}  ·  basket ${basketTotal(state)}`, r.x + 12, r.y + r.h - 14);
}

function drawTips(ctx, state, season) {
  const r = LAYOUT.tips;
  panel(ctx, r, 'rgba(230,245,220,0.95)');
  ctx.fillStyle = '#2f4a1e';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`📅 ${season.name} tips`, r.x + 12, r.y + 22);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#4a5a35';
  const tips = [
    `In ${season.name}, ${CROP_ORDER.filter((id) => CROPS[id].season === state.seasonIndex).map((id) => CROPS[id].name).join(' & ') || 'carrots'} grow 2× faster.`,
    'Wet soil carries to tomorrow.',
    'Rain waters every bed for free.',
    'Space ends the day · M mutes.',
  ];
  tips.forEach((tip, i) => ctx.fillText(`• ${tip}`, r.x + 12, r.y + 46 + i * 26));
}

function drawEndDay(ctx, state) {
  const r = LAYOUT.endDay;
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#1b4d1e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day — sleep & grow', r.x + r.w / 2, r.y + 28);
  ctx.font = '14px sans-serif';
  ctx.fillText('crops grow overnight if their soil is wet', r.x + r.w / 2, r.y + 50);
  ctx.textAlign = 'left';
}

function drawPond(ctx, state, t) {
  const r = LAYOUT.pond;
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a6ea5';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2 - 20 + Math.sin(t / 900) * 6, r.y + r.h / 2 - 8, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3a5a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 Pond — click to refill can', r.x + r.w / 2, r.y + r.h / 2 + 4);
  ctx.font = '13px sans-serif';
  ctx.fillText(`can ${state.canLevel}%`, r.x + r.w / 2, r.y + r.h / 2 + 24);
  ctx.textAlign = 'left';
}

function drawGardener(ctx, state, t) {
  const r = LAYOUT.gardener;
  const bob = Math.sin(t / 500) * 2;
  const gx = r.x + 60;
  const gy = r.y + 118 + bob;
  // gardener: straw hat, smiling face, apron, watering can in hand
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.ellipse(gx, gy - 78, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath(); ctx.arc(gx, gy - 82, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath(); ctx.arc(gx, gy - 58, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(gx - 7, gy - 60, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gx + 7, gy - 60, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(gx, gy - 52, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#4a7c59';
  roundRect(ctx, gx - 22, gy - 38, 44, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, gx - 16, gy - 30, 32, 30, 6); ctx.fill();
  drawWateringCan(ctx, gx + 34, gy - 18, 1.15, -0.25 + Math.sin(t / 600) * 0.06);
  ctx.fillStyle = '#5a3c14';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('You, the gardener —', r.x + 118, r.y + 44);
  ctx.fillText('watering can in hand!', r.x + 118, r.y + 64);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#4a5a35';
  ctx.fillText('Click a bed to water,', r.x + 112, r.y + 88);
  ctx.fillText('pond refills the can.', r.x + 112, r.y + 108);
}

function drawMessage(ctx, state) {
  const r = LAYOUT.message;
  ctx.fillStyle = 'rgba(30,50,25,0.8)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e1';
  ctx.font = '15px sans-serif';
  ctx.fillText(state.message, r.x + 12, r.y + 19);
}

function drawFloaters(ctx, state) {
  ctx.font = 'bold 18px sans-serif';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = '#ffd94d';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlotHover(ctx, state, i) {
  const r = plotRect(i);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
  ctx.stroke();
  const plot = state.plots[i];
  ctx.fillStyle = 'rgba(30,50,25,0.85)';
  const tip = plot.weed ? 'Weed — click with ✋ to pull it'
    : plot.crop ? `${CROPS[plot.crop].name} · stage ${growthStage(plot) + 1}/4 · soil ${Math.round(plot.moisture)}% wet${plot.ready ? ' · READY!' : ''}`
    : 'Empty bed — plant a seed here';
  ctx.font = '14px sans-serif';
  const w = ctx.measureText(tip).width + 20;
  roundRect(ctx, Math.min(r.x, VIEW_W - w - 8), r.y - 30, w, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e1';
  ctx.fillText(tip, Math.min(r.x, VIEW_W - w - 8) + 10, r.y - 13);
}

function drawDaySummary(ctx, state) {
  const s = state.daySummary;
  ctx.fillStyle = 'rgba(20,30,15,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 460; const h = 300;
  const x = (VIEW_W - w) / 2; const y = (VIEW_H - h) / 2;
  panel(ctx, { x, y, w, h });
  ctx.fillStyle = '#3a2a10';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 Night falls over Sunnybrook', x + w / 2, y + 44);
  ctx.font = '17px sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    `🌱 ${s.grown} crop${s.grown === 1 ? '' : 's'} grew a stage`,
    `🍅 ${s.ripened} crop${s.ripened === 1 ? '' : 's'} ripened — ready to pick!`,
    s.rain ? '🌧 It rained — every bed is soaked.' : '☀️ A dry night — check the soil in the morning.',
    s.weeds ? `🌿 ${s.weeds} weed${s.weeds === 1 ? '' : 's'} sprouted in empty beds.` : '🌿 No weeds sprouted.',
  ];
  if (s.seasonChanged !== null) lines.push(`📅 A new season begins: ${SEASONS[s.seasonChanged].name}!`);
  lines.forEach((line, i) => ctx.fillText(line, x + 30, y + 90 + i * 32));
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click anywhere to start the new day', x + w / 2, y + h - 24);
  ctx.textAlign = 'left';
}
