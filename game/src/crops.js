// Six crops: each pays off on its own schedule and loves one season.
// days = mornings of watering needed to ripen; sell doubles in the bonus season.
export const SIX_CROPS = [
  { id: 'bean',   name: 'Sproutbean',   days: 1, cost: 3,  sell: 6,  bonus: 'spring', sprout: '#8ee06a', leaf: '#4da34a', fruit: '#b8f28a', blurb: 'Fast and forgiving' },
  { id: 'petal',  name: 'Sunpetal',     days: 2, cost: 6,  sell: 14, bonus: 'summer', sprout: '#a5dd6e', leaf: '#3f8f3a', fruit: '#ffd94d', blurb: 'A little sun on a stick' },
  { id: 'berry',  name: 'Moonberry',    days: 2, cost: 8,  sell: 18, bonus: 'autumn', sprout: '#9db8e8', leaf: '#4a6fa5', fruit: '#7d6ee8', blurb: 'Ripens under cold moons' },
  { id: 'pepper', name: 'Emberpepper',  days: 3, cost: 12, sell: 30, bonus: 'summer', sprout: '#7ec850', leaf: '#2f7d32', fruit: '#e8483f', blurb: 'Hot enough to argue' },
  { id: 'melon',  name: 'Cloudmelon',   days: 3, cost: 15, sell: 36, bonus: 'spring', sprout: '#8fd694', leaf: '#2e7d4f', fruit: '#d8f7c0', blurb: 'Soft, round, patient' },
  { id: 'root',   name: 'Goldenroot',   days: 4, cost: 20, sell: 55, bonus: 'winter', sprout: '#c9a86a', leaf: '#8a6d2f', fruit: '#ffcf3f', blurb: 'Slow gold underground' },
];

export function cropById(id) {
  return SIX_CROPS.find((c) => c.id === id) || null;
}

// Growth shown in four visible stages: 0 seed, 1 sprout, 2 growing, 3 ripe.
export function growthStage(crop, progress) {
  if (!crop) return 0;
  if (progress <= 0) return 0;
  if (progress >= crop.days) return 3;
  const ratio = progress / crop.days;
  return ratio < 0.5 ? 1 : 2;
}

export function isRipe(crop, progress) {
  return !!crop && progress >= crop.days;
}

// Coins a ripe crop pays: season bonus doubles, the golden trowel adds two.
export function harvestValue(crop, seasonId, hasTrowel) {
  let value = crop.sell;
  if (crop.bonus === seasonId) value *= 2;
  if (hasTrowel) value += 2;
  return value;
}
