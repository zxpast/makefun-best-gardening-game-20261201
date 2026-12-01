// Eighteen beds: soil moisture carries between days, and a thirsty
// crop wilts after two dry mornings in a row.
export function makeGardenSoil(cols, rows) {
  const plots = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      plots.push({
        col, row, crop: null, progress: 0, moisture: 0,
        dryDays: 0, wilted: false, weed: false, pest: false, fed: false,
      });
    }
  }
  return {
    plots,
    plotAt(col, row) {
      return plots.find((p) => p.col === col && p.row === row) || null;
    },
    emptyCount() {
      return plots.filter((p) => !p.crop && !p.wilted).length;
    },
    plantedCount() {
      return plots.filter((p) => p.crop).length;
    },
    // Rain soaks every bed at once.
    soakAll() {
      for (const p of plots) p.moisture = 2;
    },
    // One morning passes: watered crops grow, dry ones count toward wilting.
    restOvernight() {
      for (const p of plots) {
        if (p.wilted) continue;
        if (!p.crop) { p.moisture = Math.max(0, p.moisture - 1); continue; }
        if (p.weed) { p.dryDays = 0; p.moisture = Math.max(0, p.moisture - 1); continue; }
        if (p.moisture > 0) {
          p.progress += p.fed ? 2 : 1;
          if (p.pest) p.progress = Math.max(0, p.progress - 1);
          p.moisture -= 1;
          p.dryDays = 0;
        } else {
          p.dryDays += 1;
          if (p.dryDays >= 2) { p.wilted = true; p.crop = null; p.progress = 0; }
        }
        p.fed = false;
      }
    },
  };
}
