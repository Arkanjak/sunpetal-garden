// Garden state and rules: beds, water, coins, inventory and the day tick.

import { CROPS, SEASONS, cropById, dailyGrowth, isRipe } from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const CAN_MAX = 8;

export function newGarden() {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    plots.push({ crop: null, growth: 0, watered: false, tilled: false });
  }
  return {
    plots,
    seasonIdx: 0,
    dayInSeason: 1,
    totalDays: 1,
    coins: 30,
    canWater: CAN_MAX,
    seeds: { tomato: 3, pumpkin: 1, sunflower: 2, berry: 1 },
    harvest: { tomato: 0, pumpkin: 0, sunflower: 0, berry: 0 },
    tool: 'seed',
    seedPick: 'tomato',
    cursor: 0,
    message: 'Welcome to Sunpetal Garden. Plant a seed to begin.',
    harvestedTotal: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIdx];
}

export function applyTool(state, idx) {
  const plot = state.plots[idx];
  if (state.tool === 'seed') return plantSeed(state, plot);
  if (state.tool === 'water') return waterPlot(state, plot);
  if (state.tool === 'harvest') return harvestPlot(state, plot);
  if (state.tool === 'hoe') return hoePlot(state, plot);
  return state;
}

function plantSeed(state, plot) {
  const crop = cropById(state.seedPick);
  if (plot.crop) { state.message = 'That bed already holds a crop.'; return state; }
  if (!plot.tilled) { state.message = 'Hoe the bed first, then plant.'; return state; }
  if (state.seeds[crop.id] <= 0) {
    if (state.coins < crop.seedCost) {
      state.message = `No ${crop.name} seeds and not enough coins to buy one.`;
      return state;
    }
    state.coins -= crop.seedCost;
    state.seeds[crop.id] += 1;
    state.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  state.message = `Planted ${crop.name}. Water it so it grows.`;
  return state;
}

function waterPlot(state, plot) {
  if (state.canWater <= 0) {
    state.message = 'The watering can is empty — refill it at the well (W).';
    return state;
  }
  if (plot.watered) { state.message = 'That bed is already watered today.'; return state; }
  state.canWater -= 1;
  plot.watered = true;
  state.message = plot.crop ? 'Watered. It will grow tonight.' : 'Watered the empty bed.';
  return state;
}

function harvestPlot(state, plot) {
  if (!plot.crop) { state.message = 'Nothing planted there yet.'; return state; }
  if (!isRipe(plot)) { state.message = 'Not ripe yet — give it more watered days.'; return state; }
  const crop = cropById(plot.crop);
  state.harvest[crop.id] += 1;
  state.harvestedTotal += 1;
  state.coins += crop.sellPrice;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  state.message = `Harvested ${crop.name} and sold it for ${crop.sellPrice} coins.`;
  return state;
}

function hoePlot(state, plot) {
  if (plot.crop) { state.message = 'A crop is growing there; harvest it first.'; return state; }
  plot.tilled = true;
  state.message = 'Bed hoed and ready for a seed.';
  return state;
}

export function refillCan(state) {
  state.canWater = CAN_MAX;
  state.message = 'Watering can refilled at the well.';
  return state;
}

// Night falls: watered crops grow, soil dries, the calendar advances.
export function endDay(state) {
  const season = seasonOf(state);
  let grew = 0;
  for (const plot of state.plots) {
    if (plot.crop && plot.watered && !isRipe(plot)) {
      plot.growth += dailyGrowth(cropById(plot.crop), season.name);
      grew += 1;
    }
    plot.watered = false;
  }
  state.dayInSeason += 1;
  state.totalDays += 1;
  if (state.dayInSeason > season.days) {
    state.dayInSeason = 1;
    state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
    state.message = `${seasonOf(state).name} has arrived. ${grew} crop(s) grew overnight.`;
  } else {
    state.message = `Day ${state.dayInSeason} of ${season.name}. ${grew} crop(s) grew overnight.`;
  }
  return state;
}

export function ripeCount(state) {
  return state.plots.filter((p) => isRipe(p)).length;
}

export function seedTotal(state) {
  return CROPS.reduce((sum, c) => sum + state.seeds[c.id], 0);
}
