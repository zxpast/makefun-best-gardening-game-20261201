// The whole game in one state machine: plant, water, harvest, end the day.
import { SIX_CROPS, cropById, isRipe, harvestValue } from './crops.js';
import { FOUR_SEASONS, TWELVE_DAYS, GOAL_COINS, seasonOfDay } from './seasons.js';
import { makeGardenSoil } from './soil.js';
import { makePestSwarm } from './pests.js';
import { makeGardenEconomy } from './economy.js';

// A small seeded generator so screenshot days play out the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeSunpetalGame(seed) {
  const random = mulberry32(seed || 1);
  const soil = makeGardenSoil(6, 3);
  const pests = makePestSwarm(random);
  const money = makeGardenEconomy();
  const state = {
    day: 1,
    weather: 'sunny',
    screen: 'title',
    selectedSeed: 'bean',
    tool: 'seed',
    message: 'Welcome to Sunpetal Acres! Pick a seed, plant it, water it.',
    messageAge: 0,
    over: false,
    grade: '',
    log: [],
  };
  rollWeather();

  function rollWeather() {
    const roll = random();
    state.weather = roll < 0.5 ? 'sunny' : roll < 0.8 ? 'cloudy' : 'rainy';
    if (state.weather === 'rainy') soil.soakAll();
  }

  function say(text) {
    state.message = text;
    state.messageAge = 0;
    state.log.push(`Day ${state.day}: ${text}`);
    if (state.log.length > 40) state.log.shift();
  }

  function plant(plot) {
    const crop = cropById(state.selectedSeed);
    if (!crop) return false;
    if (plot.crop || plot.wilted) return false;
    if ((money.seeds[crop.id] || 0) <= 0) { say(`No ${crop.name} seeds left — buy more in the shop.`); return false; }
    money.seeds[crop.id] -= 1;
    plot.crop = crop;
    plot.progress = 0;
    plot.dryDays = 0;
    say(`Planted ${crop.name}. Water it before the day ends!`);
    return true;
  }

  function water(plot) {
    if (money.canWater <= 0) { say('The can is empty — click the pond to refill it.'); return false; }
    if (!plot.crop && !plot.wilted) { say('Nothing to water there yet — plant a seed first.'); return false; }
    money.canWater -= 1;
    plot.moisture = 2;
    plot.dryDays = 0;
    say('Splish! The bed is soaked and ready to grow.');
    return true;
  }

  function harvest(plot) {
    if (!plot.crop || !isRipe(plot.crop, plot.progress)) return 0;
    const season = seasonOfDay(state.day);
    const value = harvestValue(plot.crop, season.id, money.hasTrowel);
    const name = plot.crop.name;
    plot.crop = null;
    plot.progress = 0;
    plot.moisture = 0;
    money.earn(value);
    say(`Harvested ${name} for ${value} coins${value > 20 ? ' — a bumper crop!' : '.'}`);
    return value;
  }

  function clearPlot(plot) {
    if (pests.clearPlot(plot)) { say('Cleared! The bed can breathe again.'); return true; }
    if (plot.wilted) { plot.wilted = false; plot.moisture = 0; say('Cleared the wilted bed.'); return true; }
    if (plot.crop) { plot.crop = null; plot.progress = 0; say('Dug the crop up.'); return true; }
    return false;
  }

  function feed(plot) {
    if (money.fertiliser <= 0) { say('No fertiliser left — buy some in the shop (8 coins).'); return false; }
    if (!plot.crop) { say('Fertiliser only helps a planted crop.'); return false; }
    money.fertiliser -= 1;
    plot.fed = true;
    say('Fertiliser! This crop will grow double-fast tonight.');
    return true;
  }

  function sprinkleMorning() {
    if (!money.hasSprinkler) return;
    const dry = soil.plots.filter((p) => p.crop && p.moisture === 0);
    for (let i = 0; i < 3 && dry.length > 0; i++) {
      const pick = dry.splice(Math.floor(random() * dry.length), 1)[0];
      pick.moisture = 2;
    }
    if (dry.length < 3) say('The sprinkler watered three dry beds for free.');
  }

  function endDay() {
    if (state.over) return;
    soil.restOvernight();
    if (state.day >= TWELVE_DAYS) {
      state.over = true;
      state.screen = 'results';
      state.grade = gradeFor(money.coins);
      say(`The year is over! Final purse: ${money.coins} coins — grade ${state.grade}.`);
      return;
    }
    state.day += 1;
    rollWeather();
    sprinkleMorning();
    const hits = pests.infest(soil.plots, state.day);
    const season = seasonOfDay(state.day);
    const isNewSeason = (state.day - 1) % 3 === 0;
    let note = `Day ${state.day} — ${season.name}. ${state.weather === 'rainy' ? 'Rain soaked every bed!' : state.weather === 'cloudy' ? 'A soft cloudy morning.' : 'A bright sunny morning.'}`;
    if (isNewSeason) note = `${season.name} has arrived! ` + note;
    if (hits.length > 0) note += ` ${hits.length === 1 ? 'A pest moved in' : `${hits.length} pests moved in`} — click them away.`;
    say(note);
  }

  function gradeFor(coins) {
    if (coins >= GOAL_COINS) return 'S';
    if (coins >= 300) return 'A';
    if (coins >= 200) return 'B';
    if (coins >= 120) return 'C';
    return 'D';
  }

  function reset(seedValue) {
    const fresh = makeSunpetalGame(seedValue || 1);
    state.day = fresh.day;
    state.weather = fresh.weather;
    state.screen = 'title';
    state.selectedSeed = 'bean';
    state.tool = 'seed';
    state.message = fresh.message;
    state.over = false;
    state.grade = '';
    state.log = [];
    soil.plots.forEach((p, i) => {
      const q = fresh.soil.plots[i];
      p.crop = q.crop; p.progress = q.progress; p.moisture = q.moisture;
      p.dryDays = q.dryDays; p.wilted = q.wilted; p.weed = q.weed; p.pest = q.pest; p.fed = q.fed;
    });
    money.coins = 40;
    money.seeds = { ...fresh.money.seeds };
    money.fertiliser = 0;
    money.canSize = 10; money.canWater = 10;
    money.hasTrowel = false; money.hasSprinkler = false; money.hasBigCan = false;
    money.earned = 0; money.harvested = 0; money.spent = 0;
  }

  return {
    state, soil, pests, money, random,
    crops: SIX_CROPS,
    seasons: FOUR_SEASONS,
    goal: GOAL_COINS,
    plant, water, harvest, clearPlot, feed, endDay, say, reset, gradeFor,
  };
}
