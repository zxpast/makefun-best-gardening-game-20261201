// Toolbar state, the message line and the shop buttons the renderer draws.
import { cropById } from './crops.js';
import { calendarDays, GOAL_COINS } from './seasons.js';

export function makeGardenHud(game) {
  const hud = {
    hoverPlot: null,
    hoverButton: null,
    // Buttons are laid out by the renderer; input asks the hud where they are.
    buttons: [],
    registerButton(id, x, y, w, h, label) {
      const found = hud.buttons.find((b) => b.id === id);
      if (found) { found.x = x; found.y = y; found.w = w; found.h = h; found.label = label; return found; }
      const button = { id, x, y, w, h, label };
      hud.buttons.push(button);
      return button;
    },
    buttonAt(x, y) {
      return hud.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
    },
    toolName() {
      const tool = game.state.tool;
      if (tool === 'seed') {
        const crop = cropById(game.state.selectedSeed);
        return crop ? `Plant ${crop.name}` : 'Plant';
      }
      if (tool === 'water') return 'Watering can';
      if (tool === 'shovel') return 'Shovel';
      if (tool === 'feed') return 'Fertiliser';
      return tool;
    },
    goalText() {
      return `${game.money.coins} / ${GOAL_COINS} coins`;
    },
    goalRatio() {
      return Math.min(1, game.money.coins / GOAL_COINS);
    },
    calendar() {
      return calendarDays().map((d) => ({ ...d, current: d.day === game.state.day, past: d.day < game.state.day }));
    },
    seedSummary() {
      return game.crops.map((crop) => ({
        crop,
        owned: game.money.seeds[crop.id] || 0,
        selected: game.state.selectedSeed === crop.id,
      }));
    },
  };
  return hud;
}
