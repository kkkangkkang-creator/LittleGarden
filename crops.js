// Durations in seconds, prices in coins. Crop IDs and route IDs are part of the save format.
export const crops = {
  carrot: { name: '당근', sec: 60, price: 3, sell: 6, fill: 10 },
  berry: { name: '딸기', sec: 120, price: 5, sell: 10, fill: 12 },
  corn: { name: '옥수수', sec: 180, price: 8, sell: 15, fill: 18 },
};
export const meals = {
  pies: { name: '사과 파이', icon: 'pie', ingredient: 'apples', fill: 35, sell: 15 },
  stew: { name: '당근 수프', icon: 'food', ingredient: 'carrot', fill: 28, sell: 16 },
  jam: { name: '딸기잼', icon: 'jam', ingredient: 'berry', fill: 32, sell: 26 },
  bread: { name: '옥수수빵', icon: 'bread', ingredient: 'corn', fill: 45, sell: 38 },
};
export const routes = {
  forest: { name: '숲길', sec: 120, coins: 25, item: 'apples', count: 2 },
  pond: { name: '연못', sec: 240, coins: 45, item: 'berry', count: 3 },
  peak: { name: '별빛 봉우리', sec: 360, coins: 70, item: 'fertilizer', count: 2 },
};
export const goods = {
  apples: { name: '사과', icon: 'apple', fill: 15, price: 10 },
  ...crops,
  ...meals,
  fertilizer: { name: '비료', price: 4 },
};
export const names = Object.keys(crops);
export function farmDefaults() {
  return {
    plots: Array(9).fill(null),
    seeds: { carrot: 3, berry: 3, corn: 3 },
    fertilizer: 3,
    carrot: 0,
    berry: 0,
    corn: 0,
    stew: 0,
    jam: 0,
    bread: 0,
    route: 'forest',
  };
}
export function grade(roll) {
  return roll < 0.05 ? 'giant' : roll < 0.15 ? 'rare' : 'regular';
}
export const yieldSize = { giant: 3, rare: 2, regular: 1 };
export const quality = { giant: '대왕 ', rare: '황금 ', regular: '' };
export function phase(plot, now = Date.now()) {
  if (!plot) return -1;
  const left = plot.end - now;
  if (left <= 0) return 3;
  if (left > plot.ms * 0.75) return 0;
  return left > (plot.ms * 35) / 100 ? 1 : 2;
}
export function nextStage(plot, now) {
  return [plot.end - plot.ms * 0.75, plot.end - (plot.ms * 35) / 100, plot.end, Infinity][
    phase(plot, now)
  ];
}
export const priceOfRow = (s) => (s.plots.length === 9 ? 60 : s.plots.length === 12 ? 120 : Infinity);
export function tend(s, action, { index, crop } = {}, now, ms) {
  if (!Number.isInteger(index) || index < 0 || index >= s.plots.length) return;
  const p = s.plots[index];
  if (action === 'sow') {
    if (p || !names.includes(crop) || !s.seeds[crop]) return;
    s.seeds = { ...s.seeds, [crop]: s.seeds[crop] - 1 };
    s.plots[index] = { crop, end: now + ms, ms, grade: grade(Math.random()) };
  } else if (action === 'pick') {
    if (!p || now < p.end) return;
    s[p.crop] += yieldSize[p.grade];
    s.plots[index] = null;
  } else {
    if (!p || now >= p.end || p[action]) return;
    if (action === 'fertilize') {
      if (!s.fertilizer) return;
      s.fertilizer--;
    }
    const saved = p.ms * (action === 'water' ? 0.15 : 0.3);
    s.plots[index] = { ...p, [action]: true, end: Math.max(now, p.end - saved) };
  }
  return s;
}
