// Mouse and keyboard: every click answers in the same frame.
import { cropById, isRipe } from './crops.js';

export function makeGardenInput(game, renderer, hud, audio, effects) {
  const input = {
    mouse: { x: -100, y: -100 },
    handleClick(x, y) {
      if (game.state.screen === 'title') {
        game.state.screen = 'play';
        audio.click();
        return;
      }
      if (game.state.screen === 'results') {
        game.reset(1);
        game.state.screen = 'play';
        audio.click();
        return;
      }
      const button = hud.buttonAt(x, y);
      if (button) return input.pressButton(button.id);
      const seedIndex = renderer.seedRowAt(x, y);
      if (seedIndex >= 0) {
        const crop = game.crops[seedIndex];
        game.state.selectedSeed = crop.id;
        game.state.tool = 'seed';
        audio.click();
        game.say(`Selected ${crop.name} seeds — click a bed to plant.`);
        return;
      }
      const cell = renderer.plotAt(x, y);
      if (cell) return input.applyToPlot(cell.col, cell.row);
    },
    applyToPlot(col, row) {
      const plot = game.soil.plotAt(col, row);
      if (!plot) return;
      const rect = renderer.plotRect(col, row);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      if (plot.pest || plot.weed) {
        if (game.pests.clearPlot(plot)) {
          effects.burst(cx, cy, '#8ee06a', 10);
          audio.click();
          game.say('Cleared! The bed can breathe again.');
        }
        return;
      }
      if (plot.crop && isRipe(plot.crop, plot.progress) && game.state.tool !== 'shovel') {
        const value = game.harvest(plot);
        if (value > 0) {
          effects.burst(cx, cy, '#ffd94d', 18);
          effects.floatText(cx, cy - 30, `+${value} coins`, '#ffd94d');
          effects.addShake(2);
          audio.harvest();
          audio.coin();
        }
        return;
      }
      if (game.state.tool === 'seed') {
        if (game.plant(plot)) {
          effects.burst(cx, cy + 20, '#8ee06a', 12);
          audio.plant();
        } else audio.error();
        return;
      }
      if (game.state.tool === 'water') {
        if (game.water(plot)) {
          effects.burst(cx, cy, '#7ec8e3', 12);
          audio.water();
        } else audio.error();
        return;
      }
      if (game.state.tool === 'shovel') {
        if (game.clearPlot(plot)) { effects.burst(cx, cy, '#b08954', 10); audio.click(); }
        return;
      }
      if (game.state.tool === 'feed') {
        if (game.feed(plot)) { effects.burst(cx, cy, '#e8a2f0', 12); audio.click(); }
        else audio.error();
      }
    },
    pressButton(id) {
      if (id === 'pond') {
        game.money.refillCan();
        audio.water();
        game.say('Can refilled at the pond — back to watering!');
        return;
      }
      if (id === 'end-day') {
        const wasDay = game.state.day;
        game.endDay();
        audio.newDay();
        if (!game.state.over) effects.showBanner(`Day ${game.state.day}`, game.state.weather === 'rainy' ? 'Rain soaked every bed' : 'A new morning in the garden', 1.6);
        return;
      }
      if (id === 'sound') {
        const muted = audio.toggleMute();
        game.say(muted ? 'Sound off.' : 'Sound on.');
        return;
      }
      if (id === 'restart') {
        game.reset(1);
        game.state.screen = 'play';
        game.say('A fresh year, a fresh garden. Plant something!');
        return;
      }
      if (id === 'help') {
        game.state.screen = 'title';
        return;
      }
      if (id.startsWith('tool-')) {
        game.state.tool = id.slice(5);
        audio.click();
        game.say(`Tool: ${hud.toolName()}.`);
        return;
      }
      if (id.startsWith('buy-')) {
        const crop = cropById(id.slice(4));
        if (crop && game.money.buySeed(crop)) {
          game.state.selectedSeed = crop.id;
          game.state.tool = 'seed';
          audio.coin();
          game.say(`Bought a ${crop.name} seed for ${crop.cost} coins.`);
        } else {
          audio.error();
          game.say(`Not enough coins for ${crop ? crop.name : 'that'} — harvest something ripe first.`);
        }
        return;
      }
      if (id.startsWith('up-')) {
        const kind = id.slice(3);
        if (game.money.buyUpgrade(kind)) {
          audio.coin();
          game.say(kind === 'can' ? 'Big Can! Twenty drinks per fill now.'
            : kind === 'trowel' ? 'Golden Trowel! Every harvest pays 2 more.'
            : 'Sprinkler! Three dry beds water themselves each morning.');
        } else {
          audio.error();
          game.say('Not enough coins for that upgrade yet — or you already own it.');
        }
      }
    },
    handleKey(key) {
      if (game.state.screen === 'title' || game.state.screen === 'results') {
        if (key === ' ' || key === 'Enter') input.handleClick(640, 400);
        return;
      }
      if (key >= '1' && key <= '6') {
        const crop = game.crops[Number(key) - 1];
        if (crop) {
          game.state.selectedSeed = crop.id;
          game.state.tool = 'seed';
          game.say(`Selected ${crop.name} seeds — click a bed to plant.`);
        }
        return;
      }
      if (key === 'w' || key === 'W') { game.state.tool = 'water'; game.say('Tool: Watering can.'); return; }
      if (key === 'x' || key === 'X') { game.state.tool = 'shovel'; game.say('Tool: Shovel.'); return; }
      if (key === 'f' || key === 'F') { game.state.tool = 'feed'; game.say('Tool: Fertiliser.'); return; }
      if (key === ' ') { input.pressButton('end-day'); return; }
      if (key === 'm' || key === 'M') { input.pressButton('sound'); }
    },
  };
  return input;
}
