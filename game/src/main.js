// Boot: build the garden, attach input, run the render loop.
// A ?demo=1..4 query stages a rich garden so screenshots show every
// growth stage, the watering can, the inventory and the season calendar.

import { newGarden } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = newGarden();

const demo = new URLSearchParams(location.search).get('demo');
if (demo) stageDemo(state, Number(demo));

attachInput(canvas, state, () => {});

let tick = 0;
function frame() {
  tick += 16;
  draw(ctx, state, tick);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function stageDemo(s, mode) {
  const plan = [
    ['tomato', 4.2], ['pumpkin', 3.1], ['sunflower', 2.2], ['berry', 1.1],
    ['sunflower', 5.0], ['tomato', 0.4], ['pumpkin', 6.0], ['berry', 3.4],
    ['tomato', 2.6], ['berry', 5.0], ['sunflower', 0.2], ['pumpkin', 1.8],
    ['berry', 2.0], ['tomato', 1.4], ['sunflower', 3.6], ['pumpkin', 0.6],
  ];
  plan.forEach(([crop, growth], i) => {
    s.plots[i].tilled = true;
    s.plots[i].crop = crop;
    s.plots[i].growth = growth;
    s.plots[i].watered = i % 3 === 0;
  });
  for (let i = 16; i < 24; i++) s.plots[i].tilled = i % 2 === 0;
  s.coins = 86;
  s.canWater = mode === 3 ? 2 : 5;
  s.seeds = { tomato: 4, pumpkin: 2, sunflower: 3, berry: 2 };
  s.harvest = { tomato: 3, pumpkin: 1, sunflower: 2, berry: 1 };
  s.harvestedTotal = 7;
  s.seasonIdx = mode - 1;
  s.dayInSeason = 3 + mode;
  s.totalDays = 10 + mode * 3;
  s.tool = mode === 2 ? 'water' : mode === 4 ? 'harvest' : 'seed';
  s.seedPick = 'sunflower';
  s.cursor = mode === 2 ? 4 : 0;
  const notes = {
    1: 'Spring: sunflowers race ahead. Water the sprouts before night.',
    2: 'Summer: tomatoes love the heat — the can is in hand.',
    3: 'Autumn: pumpkins ripen fast. Refill the can at the well.',
    4: 'Winter: moonberries thrive in the cold. Harvest the ripe beds.',
  };
  s.message = notes[mode] ?? notes[1];
}
