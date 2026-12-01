// Four seasons, three days each: one twelve-day year in the garden.
export const FOUR_SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fd694', sky: '#bfe3c0', days: 3 },
  { id: 'summer', name: 'Summer', color: '#ffd166', sky: '#ffe9a8', days: 3 },
  { id: 'autumn', name: 'Autumn', color: '#f4a261', sky: '#f7cfa3', days: 3 },
  { id: 'winter', name: 'Winter', color: '#a8d8ea', sky: '#d3e9f2', days: 3 },
];

export const TWELVE_DAYS = 12;
export const DAYS_PER_SEASON = 3;
export const GOAL_COINS = 400;

export function seasonOfDay(day) {
  const index = Math.min(3, Math.max(0, Math.floor((day - 1) / DAYS_PER_SEASON)));
  return FOUR_SEASONS[index];
}

export function seasonName(day) {
  return seasonOfDay(day).name;
}

// Calendar strip: twelve cells, each naming its day and season colour.
export function calendarDays() {
  const days = [];
  for (let day = 1; day <= TWELVE_DAYS; day++) {
    days.push({ day, season: seasonOfDay(day) });
  }
  return days;
}
