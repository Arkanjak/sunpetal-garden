// Canvas rendering: sky, beds with crops at every growth stage, the well,
// the watering can gauge, seed and harvest inventory, and the season calendar.

import { CROPS, SEASONS, STAGE_NAMES, cropById, stageOf } from './crops.js';
import { COLS, ROWS, CAN_MAX, seasonOf, ripeCount } from './world.js';

export const W = 1120;
export const H = 680;
export const BED_X = 36;
export const BED_Y = 150;
export const BED_W = 96;
export const BED_H = 104;
export const BED_GAP = 12;

export function bedRect(idx) {
  const col = idx % COLS;
  const row = Math.floor(idx / COLS);
  return {
    x: BED_X + col * (BED_W + BED_GAP),
    y: BED_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function draw(ctx, state, tick) {
  const season = seasonOf(state);
  drawSky(ctx, season, tick);
  drawGround(ctx, season);
  drawBeds(ctx, state, tick);
  drawWell(ctx, state);
  drawTopBar(ctx, state, season);
  drawSidePanel(ctx, state, season);
  drawBottomBar(ctx, state);
}

function drawSky(ctx, season, tick) {
  const grad = ctx.createLinearGradient(0, 0, 0, 170);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, '#fdf6d8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 170);
  ctx.fillStyle = '#fff3a6';
  ctx.beginPath();
  ctx.arc(1010, 56, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 3; i++) {
    const cx = 140 + i * 300 + Math.sin(tick / 900 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(cx, 52 + i * 14, 52, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (season.name === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173 + tick / 6) % W;
      const sy = (i * 97 + tick / 3) % 170;
      ctx.fillRect(sx, sy, 3, 3);
    }
  }
}

function drawGround(ctx, season) {
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 170, W, H - 170);
  ctx.fillStyle = 'rgba(0,0,0,.08)';
  for (let i = 0; i < 26; i++) {
    ctx.fillRect((i * 211) % W, 190 + ((i * 131) % 420), 26, 5);
  }
}

function drawBeds(ctx, state, tick) {
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = bedRect(i);
    ctx.fillStyle = plot.watered ? '#5d3a1e' : plot.tilled ? '#7a4a24' : '#8a5a2e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    for (let s = 1; s <= 3; s++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + s * 26);
      ctx.lineTo(r.x + r.w - 8, r.y + s * 26);
      ctx.stroke();
    }
    if (plot.crop) drawCrop(ctx, plot, r, tick);
    else if (!plot.tilled) {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('hoe me', r.x + r.w / 2, r.y + r.h / 2 + 4);
    }
    if (plot.watered) {
      ctx.fillStyle = '#7ec8f7';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 14, r.y + 14, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (i === state.cursor) {
      ctx.strokeStyle = '#ffe45e';
      ctx.lineWidth = 4;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.stroke();
    }
  }
}

function drawCrop(ctx, plot, r, tick) {
  const crop = cropById(plot.crop);
  const stage = stageOf(plot);
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 16;
  const sway = Math.sin(tick / 500 + r.x) * 2;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  const stemH = [6, 18, 34, 48, 56][stage];
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - stemH / 2, cx + sway, base - stemH);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  if (stage >= 1) leaf(ctx, cx - 4, base - stemH * 0.45, -1);
  if (stage >= 2) leaf(ctx, cx + 4, base - stemH * 0.65, 1);
  if (stage >= 3) leaf(ctx, cx - 3, base - stemH * 0.85, -1);
  if (stage === 0) {
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath();
    ctx.ellipse(cx, base - 4, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx + sway, base - stemH - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (stage === 4) drawFruit(ctx, crop, cx + sway, base - stemH - 6);
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(crop.name, cx, r.y + 14);
  ctx.font = '9px sans-serif';
  ctx.fillText(STAGE_NAMES[stage], cx, r.y + 25);
}

function leaf(ctx, x, y, dir) {
  ctx.beginPath();
  ctx.ellipse(x + dir * 9, y, 11, 5, dir * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawFruit(ctx, crop, x, y) {
  ctx.fillStyle = crop.fruit;
  if (crop.fruitShape === 'round') {
    ctx.beginPath(); ctx.arc(x - 9, y + 4, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9, y + 4, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 4, 10, 0, Math.PI * 2); ctx.fill();
  } else if (crop.fruitShape === 'ribbed') {
    ctx.beginPath(); ctx.ellipse(x, y + 2, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 14); ctx.stroke();
  } else if (crop.fruitShape === 'disc') {
    ctx.fillStyle = '#ffdf5e';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 6, 3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a24';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    for (const [dx, dy] of [[-7, 2], [0, -3], [7, 2], [0, 6]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawWell(ctx, state) {
  const x = 706;
  const y = 536;
  ctx.fillStyle = '#9aa3ab';
  roundRect(ctx, x, y, 74, 54, 8);
  ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath();
  ctx.ellipse(x + 37, y + 12, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y - 34);
  ctx.moveTo(x + 66, y); ctx.lineTo(x + 66, y - 34);
  ctx.stroke();
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 34); ctx.lineTo(x + 37, y - 54); ctx.lineTo(x + 78, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL · W', x + 37, y + 72);
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = 'rgba(24,40,26,.88)';
  roundRect(ctx, 16, 12, 700, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUNPETAL GARDEN', 32, 44);
  ctx.font = '15px sans-serif';
  ctx.fillText(`Season calendar: ${season.name} · Day ${state.dayInSeason} of ${season.days} · Day ${state.totalDays} overall`, 32, 66);
  ctx.fillStyle = season.accent;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.coins} coins`, 700, 44);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${ripeCount(state)} ripe · ${state.harvestedTotal} harvested`, 700, 66);
}

function drawSidePanel(ctx, state, season) {
  const x = 796;
  ctx.fillStyle = 'rgba(24,40,26,.9)';
  roundRect(ctx, x, 12, 308, 560, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Season calendar', x + 16, 42);
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const yy = 56 + i * 30;
    ctx.fillStyle = i === state.seasonIdx ? s.accent : 'rgba(255,255,255,.14)';
    roundRect(ctx, x + 16, yy, 276, 24, 6);
    ctx.fill();
    ctx.fillStyle = i === state.seasonIdx ? '#22331f' : '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    const label = i === state.seasonIdx ? `${s.name} — day ${state.dayInSeason}/${s.days}` : s.name;
    ctx.fillText(label, x + 26, yy + 17);
    ctx.font = '11px sans-serif';
    const lovers = CROPS.filter((c) => c.loves === s.name).map((c) => c.name).join(', ');
    ctx.fillText(`loves: ${lovers}`, x + 150, yy + 17);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Watering can', x + 16, 216);
  drawCan(ctx, x + 30, 232, state.canWater / CAN_MAX);
  ctx.font = '13px sans-serif';
  ctx.fillText(`${state.canWater} / ${CAN_MAX} water — W refills`, x + 110, 258);

  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Seed & harvest inventory', x + 16, 316);
  ctx.font = '13px sans-serif';
  CROPS.forEach((crop, i) => {
    const yy = 330 + i * 44;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 28, yy + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    const picked = state.seedPick === crop.id ? ' ◀ planting' : '';
    ctx.fillText(`${crop.name}: ${state.seeds[crop.id]} seeds · ${state.harvest[crop.id]} harvested${picked}`, x + 46, yy + 10);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fillText(`seed ${crop.seedCost}c · sells ${crop.sellPrice}c · ${crop.growDays} days · ${crop.loves}`, x + 46, yy + 28);
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Tools', x + 16, 526);
  ctx.font = '13px sans-serif';
  const tools = [['1', 'seed', 'Plant'], ['2', 'water', 'Water'], ['3', 'harvest', 'Harvest'], ['4', 'hoe', 'Hoe']];
  tools.forEach(([key, id, label], i) => {
    const tx = x + 16 + i * 72;
    ctx.fillStyle = state.tool === id ? '#ffe45e' : 'rgba(255,255,255,.15)';
    roundRect(ctx, tx, 536, 66, 28, 6);
    ctx.fill();
    ctx.fillStyle = state.tool === id ? '#22331f' : '#ffffff';
    ctx.fillText(`${key} ${label}`, tx + 8, 555);
  });
}

function drawCan(ctx, x, y, frac) {
  ctx.fillStyle = '#4a90c4';
  roundRect(ctx, x, y + 8, 44, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#bfe3ff';
  ctx.fillRect(x + 4, y + 12 + 26 * (1 - frac), 36, 26 * frac);
  ctx.strokeStyle = '#4a90c4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 18);
  ctx.lineTo(x + 62, y + 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 22, y + 8, 13, Math.PI, 0);
  ctx.stroke();
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(24,40,26,.9)';
  roundRect(ctx, 16, 622, 1088, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 30, 642);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.fillText('Arrows or A/S/D move · Space use tool · 1–4 tools · Q/E pick seed · W refill can · N end day · Click a bed to use the tool', 30, 660);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
