// Keyboard and mouse input: move the bed cursor, pick tools and seeds,
// use the tool, refill the can and end the day.

import { CROPS } from './crops.js';
import { COLS, ROWS, applyTool, endDay, refillCan } from './world.js';
import { bedRect } from './render.js';

const TOOL_KEYS = { 1: 'seed', 2: 'water', 3: 'harvest', 4: 'hoe' };

export function attachInput(canvas, state, onChange) {
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    const col = state.cursor % COLS;
    const row = Math.floor(state.cursor / COLS);
    if (key === 'arrowleft' || key === 'a') state.cursor = row * COLS + Math.max(0, col - 1);
    else if (key === 'arrowright' || key === 'd') state.cursor = row * COLS + Math.min(COLS - 1, col + 1);
    else if (key === 'arrowup') state.cursor = Math.max(0, row - 1) * COLS + col;
    else if (key === 'arrowdown' || key === 's') state.cursor = Math.min(ROWS - 1, row + 1) * COLS + col;
    else if (key === 'w') refillCan(state);
    else if (TOOL_KEYS[key]) state.tool = TOOL_KEYS[key];
    else if (key === ' ') { applyTool(state, state.cursor); ev.preventDefault(); }
    else if (key === 'n' || key === 'enter') endDay(state);
    else if (key === 'q' || key === 'e') cycleSeed(state, key === 'e' ? 1 : -1);
    else return;
    onChange();
  });

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const my = (ev.clientY - rect.top) * (canvas.height / rect.height);
    for (let i = 0; i < COLS * ROWS; i++) {
      const r = bedRect(i);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
        state.cursor = i;
        applyTool(state, i);
        onChange();
        return;
      }
    }
    if (mx >= 700 && mx <= 790 && my >= 500 && my <= 630) {
      refillCan(state);
      onChange();
    }
  });
}

function cycleSeed(state, dir) {
  const idx = CROPS.findIndex((c) => c.id === state.seedPick);
  const next = (idx + dir + CROPS.length) % CROPS.length;
  state.seedPick = CROPS[next].id;
  state.tool = 'seed';
  state.message = `Seed picked: ${CROPS[next].name}.`;
}
