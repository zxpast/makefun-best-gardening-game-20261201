// Screenshot staging (?shot=start|play|harvest|end) and a hands-free
// autopilot (?demo=1) that plays the year through on its own.
import { cropById, isRipe } from './crops.js';
import { seasonOfDay } from './seasons.js';

export function makeGardenAutopilot(game, input) {
  let timer = null;
  function step() {
    if (game.state.screen === 'title') { input.handleClick(640, 400); return; }
    if (game.state.over) { stop(); return; }
    for (const plot of game.soil.plots) {
      if (plot.crop && isRipe(plot.crop, plot.progress)) { input.applyToPlot(plot.col, plot.row); return; }
    }
    for (const plot of game.soil.plots) {
      if (plot.pest || plot.weed) { input.applyToPlot(plot.col, plot.row); return; }
    }
    for (const plot of game.soil.plots) {
      if (!plot.crop && !plot.wilted) {
        const affordable = game.crops.filter((c) => (game.money.seeds[c.id] || 0) > 0);
        if (affordable.length === 0) {
          const cheapest = [...game.crops].sort((a, b) => a.cost - b.cost).find((c) => game.money.coins >= c.cost);
          if (cheapest) { game.money.buySeed(cheapest); continue; }
          break;
        }
        game.state.selectedSeed = affordable[0].id;
        game.state.tool = 'seed';
        input.applyToPlot(plot.col, plot.row);
        return;
      }
    }
    for (const plot of game.soil.plots) {
      if (plot.crop && plot.moisture === 0) {
        if (game.money.canWater <= 0) { input.pressButton('pond'); return; }
        game.state.tool = 'water';
        input.applyToPlot(plot.col, plot.row);
        return;
      }
    }
    input.pressButton('end-day');
  }
  function start() {
    if (timer) return;
    timer = setInterval(step, 650);
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }
  return { start, stop, step };
}

// Deterministic garden states for the four screenshots, built from the
// real crop objects and the real plot fields the renderer reads.
export function setupShotState(game, shot) {
  const plots = game.soil.plots;
  function stagePlot(index, cropId, progress, moisture) {
    const plot = plots[index];
    plot.crop = cropById(cropId);
    plot.progress = progress;
    plot.moisture = moisture;
    plot.dryDays = 0;
    plot.wilted = false;
    plot.weed = false;
    plot.pest = false;
  }
  if (shot === 'start') {
    game.state.screen = 'title';
    return;
  }
  if (shot === 'play') {
    game.state.screen = 'play';
    game.state.day = 5;
    game.state.weather = 'sunny';
    game.money.coins = 127;
    game.money.earned = 96;
    game.money.harvested = 6;
    game.money.spent = 41;
    game.money.canWater = 7;
    game.money.seeds = { bean: 2, petal: 3, berry: 1, pepper: 1, melon: 0, root: 0 };
    stagePlot(0, 'bean', 1, 2);
    stagePlot(1, 'petal', 1, 2);
    stagePlot(2, 'petal', 2, 1);
    stagePlot(3, 'berry', 1, 2);
    stagePlot(4, 'melon', 2, 0);
    stagePlot(5, 'pepper', 1, 2);
    stagePlot(6, 'bean', 0, 2);
    stagePlot(7, 'berry', 2, 1);
    stagePlot(8, 'root', 2, 2);
    stagePlot(9, 'melon', 1, 0);
    stagePlot(10, 'pepper', 3, 2);
    stagePlot(12, 'petal', 0, 1);
    stagePlot(13, 'bean', 1, 2);
    plots[11].weed = true;
    plots[14].pest = true;
    game.state.tool = 'water';
    game.say('Day 5 — Summer. Sunpetals pay double today; keep every bed watered!');
    return;
  }
  if (shot === 'harvest') {
    game.state.screen = 'play';
    game.state.day = 8;
    game.state.weather = 'cloudy';
    game.money.coins = 243;
    game.money.earned = 261;
    game.money.harvested = 14;
    game.money.spent = 98;
    game.money.canWater = 4;
    game.money.hasTrowel = true;
    game.money.seeds = { bean: 4, petal: 2, berry: 2, pepper: 0, melon: 1, root: 1 };
    stagePlot(0, 'petal', 2, 1);
    stagePlot(1, 'petal', 2, 2);
    stagePlot(2, 'berry', 2, 1);
    stagePlot(3, 'berry', 2, 2);
    stagePlot(4, 'pepper', 3, 0);
    stagePlot(5, 'pepper', 3, 1);
    stagePlot(6, 'melon', 3, 2);
    stagePlot(7, 'bean', 1, 2);
    stagePlot(8, 'root', 3, 1);
    stagePlot(9, 'petal', 2, 2);
    stagePlot(10, 'berry', 2, 0);
    stagePlot(12, 'melon', 2, 2);
    stagePlot(13, 'bean', 1, 1);
    stagePlot(14, 'pepper', 2, 2);
    game.state.tool = 'seed';
    game.state.selectedSeed = 'berry';
    game.say('Day 8 — Autumn. Moonberries pay double today — harvest them while they shine!');
    return;
  }
  if (shot === 'end') {
    game.state.screen = 'results';
    game.state.day = 12;
    game.state.over = true;
    game.money.coins = 342;
    game.money.earned = 380;
    game.money.harvested = 21;
    game.money.spent = 118;
    game.state.grade = game.gradeFor(342);
    game.say('The year is over! Final purse: 342 coins — grade A.');
    return;
  }
}
