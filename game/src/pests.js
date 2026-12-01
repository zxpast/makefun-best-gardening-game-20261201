// Aphids nibble growth and weeds block it: both are cleared with one click.
export function makePestSwarm(random) {
  return {
    // Each morning a few planted beds gain a pest or a weed; never the first day.
    infest(plots, day) {
      if (day <= 1) return [];
      const planted = plots.filter((p) => p.crop && !p.wilted && !p.pest && !p.weed);
      const hits = [];
      const count = 1 + Math.floor(random() * 2);
      for (let i = 0; i < count && planted.length > 0; i++) {
        const pick = planted.splice(Math.floor(random() * planted.length), 1)[0];
        if (random() < 0.5) { pick.pest = true; hits.push({ plot: pick, kind: 'aphid' }); }
        else { pick.weed = true; hits.push({ plot: pick, kind: 'weed' }); }
      }
      return hits;
    },
    clearPlot(plot) {
      const hadPest = plot.pest;
      const hadWeed = plot.weed;
      plot.pest = false;
      plot.weed = false;
      return hadPest || hadWeed;
    },
  };
}
