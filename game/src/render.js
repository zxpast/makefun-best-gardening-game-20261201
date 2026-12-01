// Every pixel of Sunpetal Acres: beds, crops at four stages, HUD, shop, calendar.
import { growthStage, isRipe } from './crops.js';
import { seasonOfDay } from './seasons.js';

export const LAYOUT = {
  gardenX: 32, gardenY: 92, plotW: 132, plotH: 156, gapX: 9, gapY: 12,
  panelX: 896, panelW: 352,
  pond: { x: 32, y: 604, w: 178, h: 64 },
  endDay: { x: 640, y: 604, w: 232, h: 64 },
  calendar: { x: 32, y: 676, w: 1216, h: 60 },
};

export function makeGardenRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function plotRect(col, row) {
    return {
      x: LAYOUT.gardenX + col * (LAYOUT.plotW + LAYOUT.gapX),
      y: LAYOUT.gardenY + row * (LAYOUT.plotH + LAYOUT.gapY),
      w: LAYOUT.plotW, h: LAYOUT.plotH,
    };
  }
  function plotAt(x, y) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const r = plotRect(col, row);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { col, row };
      }
    }
    return null;
  }
  function seedRowRect(i) {
    return { x: LAYOUT.panelX, y: 128 + i * 42, w: LAYOUT.panelW, h: 38 };
  }
  function seedRowAt(x, y) {
    for (let i = 0; i < 6; i++) {
      const r = seedRowRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCrop(x, y, crop, stage, wilted) {
    const cx = x + LAYOUT.plotW / 2;
    const base = y + LAYOUT.plotH - 26;
    if (wilted) {
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx - 14, base - 22, cx - 26, base - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + 12, base - 18, cx + 24, base - 4); ctx.stroke();
      return;
    }
    if (stage === 0) {
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath(); ctx.ellipse(cx, base - 4, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath(); ctx.arc(cx - 5, base - 6, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 6, base - 5, 3, 0, Math.PI * 2); ctx.fill();
      return;
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 34 - stage * 12); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 13, base - 22 - stage * 8, 12, 6, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 1) return;
    ctx.beginPath();
    ctx.ellipse(cx - 10, base - 44, 11, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, base - 44, 11, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 2) {
      ctx.fillStyle = crop.sprout;
      ctx.beginPath(); ctx.arc(cx, base - 52, 7, 0, Math.PI * 2); ctx.fill();
      return;
    }
    // Ripe: each crop wears its own fruit.
    const top = base - 52;
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'petal') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 13, top + Math.sin(a) * 13, 8, 5, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#8a5a1e';
      ctx.beginPath(); ctx.arc(cx, top, 9, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'berry') {
      for (const [dx, dy] of [[-10, -4], [10, -6], [0, 6], [-4, -12], [8, 8]]) {
        ctx.beginPath(); ctx.arc(cx + dx, top + dy, 6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'pepper') {
      for (const [dx, dy] of [[-11, 0], [11, -2], [0, 8]]) {
        ctx.beginPath(); ctx.ellipse(cx + dx, top + dy, 5, 9, dx * 0.03, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'melon') {
      ctx.beginPath(); ctx.arc(cx, top + 2, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, top + 2, 9, 0, Math.PI * 2); ctx.stroke();
    } else if (crop.id === 'root') {
      ctx.beginPath(); ctx.arc(cx, top, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(cx - 3, top - 3, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      for (const [dx, dy] of [[-12, -2], [12, -4], [0, 6]]) {
        ctx.beginPath(); ctx.ellipse(cx + dx, top + dy, 4, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawPlot(plot, game) {
    const r = plotRect(plot.col, plot.row);
    const wet = plot.moisture > 0;
    ctx.fillStyle = wet ? '#6b4a2b' : '#8a6238';
    roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = wet ? '#54371f' : '#754f2c';
    roundRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 14 + i * 34);
      ctx.lineTo(r.x + r.w - 10, r.y + 14 + i * 34);
      ctx.stroke();
    }
    if (plot.crop) drawCrop(r.x, r.y, plot.crop, growthStage(plot.crop, plot.progress), false);
    if (plot.wilted) drawCrop(r.x, r.y, null, 0, true);
    if (plot.weed) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 3;
      for (const dx of [-16, -6, 6, 16]) {
        ctx.beginPath();
        ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 22);
        ctx.lineTo(r.x + r.w / 2 + dx + 4, r.y + r.h - 52);
        ctx.stroke();
      }
    }
    if (plot.pest) {
      ctx.fillStyle = '#3a2a1a';
      for (const [dx, dy] of [[-14, -30], [8, -44], [18, -28]]) {
        ctx.beginPath(); ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 40 + dy * 0.4, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', r.x + r.w - 16, r.y + 26);
    }
    if (plot.moisture === 2) {
      ctx.fillStyle = 'rgba(120,180,255,.85)';
      for (const [dx, dy] of [[14, 18], [r.w - 22, 30], [r.w / 2, 14]]) {
        ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (plot.crop && isRipe(plot.crop, plot.progress)) {
      ctx.fillStyle = 'rgba(255,215,77,.25)';
      roundRect(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ RIPE — harvest!', r.x + r.w / 2, r.y + r.h - 8);
    } else if (plot.crop) {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      const left = Math.max(0, plot.crop.days - Math.floor(plot.progress));
      ctx.fillText(`${plot.crop.name} · ${left}d left`, r.x + r.w / 2, r.y + r.h - 8);
    }
  }

  function drawTopBar(game) {
    const season = seasonOfDay(game.state.day);
    ctx.fillStyle = '#2c4a26';
    ctx.fillRect(0, 0, 1280, 60);
    ctx.fillStyle = '#fff7cc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌻 Sunpetal Acres', 32, 40);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#e8f5d8';
    ctx.fillText(`🪙 ${game.money.coins} coins`, 330, 39);
    ctx.fillText(`Day ${game.state.day} / 12 · ${season.name}`, 520, 39);
    ctx.fillText(game.state.weather === 'rainy' ? '🌧 Rainy' : game.state.weather === 'cloudy' ? '⛅ Cloudy' : '☀️ Sunny', 730, 39);
    const gx = 900;
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    roundRect(gx, 20, 240, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    roundRect(gx, 20, Math.max(8, 240 * (game.money.coins / 400)), 20, 10); ctx.fill();
    ctx.fillStyle = '#fff7cc';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Goal ${game.money.coins}/400`, gx + 252, 36);
  }

  function drawShop(game, hud) {
    const x = LAYOUT.panelX;
    ctx.fillStyle = '#f7f3e3';
    roundRect(x - 12, 92, LAYOUT.panelW + 24, 644, 12);
    ctx.fill();
    ctx.fillStyle = '#2c4a26';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌱 Seed Shop — click a seed, then a bed', x, 116);
    game.crops.forEach((crop, i) => {
      const r = seedRowRect(i);
      const owned = game.money.seeds[crop.id] || 0;
      const selected = game.state.selectedSeed === crop.id;
      ctx.fillStyle = selected ? '#ffe9a8' : i % 2 ? '#efe8cf' : '#f7f3e3';
      roundRect(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      if (selected) { ctx.strokeStyle = '#2c4a26'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(r.x + 18, r.y + 19, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(`${crop.name}  ·  ${crop.days}d  ·  ${crop.sell}c${crop.bonus === seasonOfDay(game.state.day).id ? '  ★' : ''}`, r.x + 34, r.y + 18);
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#6a5a3a';
      ctx.fillText(crop.blurb, r.x + 34, r.y + 33);
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`own ${owned}`, r.x + r.w - 8, r.y + 33);
      ctx.textAlign = 'left';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`[buy ${crop.cost}c]`, r.x + r.w - 8, r.y + 18);
      ctx.textAlign = 'left';
      hud.registerButton(`buy-${crop.id}`, r.x + r.w - 108, r.y + 4, 100, 30, `Buy ${crop.name}`);
    });
    // Tools
    const ty = 396;
    ctx.fillStyle = '#2c4a26';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('🧰 Tools', x, ty);
    const tools = [
      { id: 'water', label: `💧 Can ${game.money.canWater}/${game.money.canSize}`, tool: 'water' },
      { id: 'shovel', label: '⛏ Shovel', tool: 'shovel' },
      { id: 'feed', label: `✨ Feed ×${game.money.fertiliser} (8c)`, tool: 'feed' },
    ];
    tools.forEach((t, i) => {
      const bx = x + i * 118;
      const active = game.state.tool === t.tool;
      ctx.fillStyle = active ? '#ffd94d' : '#e3dcc2';
      roundRect(bx, ty + 12, 110, 40, 8);
      ctx.fill();
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, bx + 55, ty + 37);
      ctx.textAlign = 'left';
      hud.registerButton(`tool-${t.id}`, bx, ty + 12, 110, 40, t.label);
    });
    // Upgrades
    const uy = 470;
    ctx.fillStyle = '#2c4a26';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('⬆️ Upgrades', x, uy);
    const ups = [
      { id: 'can', label: 'Big Can 60c', owned: game.money.hasBigCan },
      { id: 'trowel', label: 'Trowel 50c', owned: game.money.hasTrowel },
      { id: 'sprinkler', label: 'Sprinkler 80c', owned: game.money.hasSprinkler },
    ];
    ups.forEach((u, i) => {
      const bx = x + i * 118;
      ctx.fillStyle = u.owned ? '#bfe3c0' : '#e3dcc2';
      roundRect(bx, uy + 12, 110, 40, 8);
      ctx.fill();
      ctx.fillStyle = '#2c4a26';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(u.owned ? '✓ Owned' : u.label, bx + 55, uy + 37);
      ctx.textAlign = 'left';
      hud.registerButton(`up-${u.id}`, bx, uy + 12, 110, 40, u.label);
    });
    // Harvest ledger
    const hy = 548;
    ctx.fillStyle = '#2c4a26';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('🧺 Harvest Ledger', x, hy);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#4a3f28';
    ctx.fillText(`Harvested: ${game.money.harvested} crops`, x, hy + 28);
    ctx.fillText(`Earned: ${game.money.earned} coins · Spent: ${game.money.spent} coins`, x, hy + 52);
    ctx.fillText(`Empty beds: ${game.soil.emptyCount()} · Planted: ${game.soil.plantedCount()}`, x, hy + 76);
    const season = seasonOfDay(game.state.day);
    ctx.fillText(`★ ${season.name} bonus: ${game.crops.filter((c) => c.bonus === season.id).map((c) => c.name).join(', ')} pay double`, x, hy + 100);
  }

  function drawPondAndDay(game, hud) {
    const pond = LAYOUT.pond;
    ctx.fillStyle = '#7ec8e3';
    roundRect(pond.x, pond.y, pond.w, pond.h, 14);
    ctx.fill();
    ctx.fillStyle = '#2f6f8f';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💧 Pond — refill can', pond.x + pond.w / 2, pond.y + 28);
    ctx.font = '13px sans-serif';
    ctx.fillText('click to refill', pond.x + pond.w / 2, pond.y + 50);
    ctx.textAlign = 'left';
    hud.registerButton('pond', pond.x, pond.y, pond.w, pond.h, 'Refill can');
    const ed = LAYOUT.endDay;
    ctx.fillStyle = '#3f8f3a';
    roundRect(ed.x, ed.y, ed.w, ed.h, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.state.over ? 'Year over' : '🌙 End Day →', ed.x + ed.w / 2, ed.y + 40);
    ctx.textAlign = 'left';
    hud.registerButton('end-day', ed.x, ed.y, ed.w, ed.h, 'End day');
  }

  function drawCalendar(game) {
    const cal = LAYOUT.calendar;
    ctx.fillStyle = 'rgba(20,40,18,.55)';
    roundRect(cal.x, cal.y, cal.w, cal.h, 10);
    ctx.fill();
    const cellW = cal.w / 12;
    for (let day = 1; day <= 12; day++) {
      const season = seasonOfDay(day);
      const cx = cal.x + (day - 1) * cellW;
      ctx.fillStyle = season.color;
      roundRect(cx + 4, cal.y + 6, cellW - 8, cal.h - 12, 6);
      ctx.fill();
      if (day === game.state.day) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = day === game.state.day ? '#1d3319' : 'rgba(29,51,25,.75)';
      ctx.font = day === game.state.day ? 'bold 15px sans-serif' : '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`D${day}`, cx + cellW / 2, cal.y + 26);
      ctx.font = '11px sans-serif';
      ctx.fillText(season.name.slice(0, 3), cx + cellW / 2, cal.y + 44);
      ctx.textAlign = 'left';
    }
  }

  function drawFooter(game, hud) {
    ctx.fillStyle = '#2c4a26';
    ctx.fillRect(0, 748, 1280, 52);
    ctx.fillStyle = '#e8f5d8';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sunpetal Acres — 6 crops, 4 seasons, 12 days, 1 garden. Water carries between days; ripe crops pay double in their season.', 32, 780);
    const buttons = [
      { id: 'sound', label: '🔊 Sound' },
      { id: 'restart', label: '↺ Restart' },
      { id: 'help', label: '? Help' },
    ];
    buttons.forEach((b, i) => {
      const bx = 1000 + i * 88;
      ctx.fillStyle = '#3f5a34';
      roundRect(bx, 758, 80, 32, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, bx + 40, 779);
      ctx.textAlign = 'left';
      hud.registerButton(b.id, bx, 758, 80, 32, b.label);
    });
  }

  function drawOverlay(game, hud) {
    if (game.state.screen === 'title') {
      ctx.fillStyle = 'rgba(24,44,20,.82)';
      ctx.fillRect(0, 0, 1280, 800);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText('🌻 Sunpetal Acres', 640, 210);
      ctx.fillStyle = '#fff7cc';
      ctx.font = '28px sans-serif';
      ctx.fillText('A tiny gardening game — 6 crops, 4 seasons, 12 days', 640, 258);
      ctx.font = '19px sans-serif';
      ctx.fillStyle = '#e8f5d8';
      const lines = [
        '1 · Click a seed in the shop, then click a bed to plant it.',
        '2 · Water every bed before the day ends — dry crops wilt in two days.',
        '3 · Rain waters everything for free. Aphids and weeds need one click.',
        '4 · Ripe crops pay double in their bonus season. Earn 400 coins by Day 12!',
        'Keys: 1–6 seeds · W can · X shovel · Space end day',
      ];
      lines.forEach((line, i) => ctx.fillText(line, 640, 320 + i * 34));
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('— Click anywhere to start —', 640, 540);
      ctx.textAlign = 'left';
      return;
    }
    if (game.state.screen === 'results') {
      ctx.fillStyle = 'rgba(24,44,20,.85)';
      ctx.fillRect(0, 0, 1280, 800);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 56px sans-serif';
      ctx.fillText('🌻 The Year Is Over!', 640, 190);
      ctx.fillStyle = '#fff7cc';
      ctx.font = 'bold 96px sans-serif';
      ctx.fillText(`Grade ${game.state.grade}`, 640, 310);
      ctx.font = '26px sans-serif';
      ctx.fillText(`Final purse: ${game.money.coins} coins  (goal 400)`, 640, 370);
      ctx.fillText(`Harvested ${game.money.harvested} crops · Earned ${game.money.earned} coins`, 640, 412);
      ctx.font = '20px sans-serif';
      ctx.fillStyle = '#e8f5d8';
      ctx.fillText(game.state.grade === 'S' ? 'Master Gardener! The whole valley eats from your beds.'
        : game.state.grade === 'A' ? 'A fine year — the garden nearly paid for itself twice over.'
        : game.state.grade === 'B' ? 'A solid year. One more season of practice and the S is yours.'
        : 'The soil remembers. Plant earlier, water daily, chase the season bonus.', 640, 470);
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('— Click anywhere to plant again —', 640, 540);
      ctx.textAlign = 'left';
    }
  }

  function drawWateringCan(mouse, game) {
    if (!mouse || game.state.tool !== 'water') return;
    const x = mouse.x;
    const y = mouse.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#5a7d9a';
    roundRect(-22, -14, 40, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#7ea8c4';
    ctx.beginPath(); ctx.arc(24, 4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a7d9a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(30, 2); ctx.stroke();
    ctx.fillStyle = 'rgba(120,180,255,.9)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(34 + i * 5, 12 + i * 6, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  return {
    plotRect, plotAt, seedRowRect, seedRowAt, LAYOUT,
    draw(game, hud, effects, mouse) {
      ctx.save();
      if (effects.shake > 0.4) {
        ctx.translate((Math.random() - 0.5) * effects.shake, (Math.random() - 0.5) * effects.shake);
      }
      const season = seasonOfDay(game.state.day);
      ctx.fillStyle = season.sky;
      ctx.fillRect(-10, -10, 1300, 820);
      ctx.fillStyle = '#79b264';
      roundRect(20, 84, 864, 584, 14);
      ctx.fill();
      for (const plot of game.soil.plots) drawPlot(plot, game);
      drawShop(game, hud);
      drawPondAndDay(game, hud);
      drawCalendar(game);
      drawTopBar(game);
      ctx.fillStyle = '#2c4a26';
      ctx.fillRect(0, 60, 1280, 24);
      ctx.fillStyle = '#fff7cc';
      ctx.font = 'italic 15px sans-serif';
      ctx.fillText(game.state.message, 32, 77);
      drawFooter(game, hud);
      drawWateringCan(mouse, game);
      effects.draw(ctx);
      drawOverlay(game, hud);
      ctx.restore();
    },
  };
}
