// Sunpetal Acres: wire the garden together and run its frame loop.
const GAME = 'Sunpetal Acres: 6 crops, 12 days';
import './crops.js';
import './seasons.js';
import { makeSunpetalGame } from './sim.js';
import { makeGardenAudio } from './audio.js';
import { makeGardenEffects } from './effects.js';
import { makeGardenRenderer } from './render.js';
import { makeGardenHud } from './hud.js';
import { makeGardenInput } from './input.js';
import { makeGardenAutopilot, setupShotState } from './demo.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const shot = params.get('shot') || '';
const demoMode = params.get('demo') === '1';

const canvas = document.getElementById('garden');
document.title = GAME;
const game = makeSunpetalGame(seed);
const audio = makeGardenAudio();
const effects = makeGardenEffects();
const renderer = makeGardenRenderer(canvas);
const hud = makeGardenHud(game);
const input = makeGardenInput(game, renderer, hud, audio, effects);
const autopilot = makeGardenAutopilot(game, input);

if (shot) {
  setupShotState(game, shot);
  if (shot === 'harvest') {
    effects.burst(420, 320, '#ffd94d', 26);
    effects.floatText(420, 280, '+30 coins', '#ffd94d');
    effects.showBanner('Harvest time!', 'Ripe crops glow gold — click them', 2.4);
  }
  if (shot === 'play') {
    effects.burst(300, 300, '#7ec8e3', 12);
  }
}
if (demoMode) autopilot.start();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  input.mouse = canvasPoint(event);
});
canvas.addEventListener('click', (event) => {
  const point = canvasPoint(event);
  input.handleClick(point.x, point.y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  input.handleKey(event.key);
});

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.state.messageAge += dt;
  effects.update(dt);
  renderer.draw(game, hud, effects, input.mouse);
  frames += 1;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
