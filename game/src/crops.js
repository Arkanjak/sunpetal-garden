// Crop catalog and the season wheel for SUNPETAL GARDEN.
// Every crop grows through five visible stages and loves one season.

export const SEASONS = [
  { name: 'Spring', days: 7, sky: '#a8d8ea', grass: '#7ec850', accent: '#ffb7d5' },
  { name: 'Summer', days: 7, sky: '#7ec8f7', grass: '#5fb83e', accent: '#ffd93d' },
  { name: 'Autumn', days: 7, sky: '#f7c98b', grass: '#c98a3d', accent: '#e07a3f' },
  { name: 'Winter', days: 7, sky: '#cfe3f2', grass: '#9db8a4', accent: '#ffffff' },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];

export const CROPS = [
  {
    id: 'tomato', name: 'Tomato', seedCost: 4, sellPrice: 14, growDays: 4,
    loves: 'Summer', leaf: '#3e9b4f', fruit: '#e23b2e', fruitShape: 'round',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', seedCost: 7, sellPrice: 26, growDays: 6,
    loves: 'Autumn', leaf: '#4a7c2f', fruit: '#f08c1e', fruitShape: 'ribbed',
  },
  {
    id: 'sunflower', name: 'Sunflower', seedCost: 5, sellPrice: 18, growDays: 5,
    loves: 'Spring', leaf: '#57a047', fruit: '#ffcf3f', fruitShape: 'disc',
  },
  {
    id: 'berry', name: 'Moonberry', seedCost: 6, sellPrice: 22, growDays: 5,
    loves: 'Winter', leaf: '#2f6e5e', fruit: '#7a5fd0', fruitShape: 'cluster',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? CROPS[0];
}

// Growth points a watered crop earns in one day. Its favourite season
// doubles the pace; winter slows everything that does not love the cold.
export function dailyGrowth(crop, seasonName) {
  if (crop.loves === seasonName) return 2;
  if (seasonName === 'Winter') return 0.5;
  return 1;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const frac = Math.min(1, plot.growth / crop.growDays);
  return Math.min(4, Math.floor(frac * 5));
}

export function isRipe(plot) {
  if (!plot.crop) return false;
  return plot.growth >= cropById(plot.crop).growDays;
}
