// Boot and the one loop: the quest advances in small steps, Wren walks to the
// hotspot she was sent to, and the painter draws the frame. In shot mode
// (?shot=start|play|end&seed=N) the named scene is staged instead of the loop,
// painted twice, and window.__shotReady is set for a screenshot.
//
// ?seed=N fixes the stars, fireflies and flowers. Without it the garden is
// laid out from a fresh random seed each visit.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createSeededRandom } from './random.js';
import { createQuest, updateQuest } from './quest.js';
import { createScenery, paintGame } from './art.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const scenery = createScenery(createSeededRandom(seed));

function announce(quest) {
  status.textContent = `${quest.dialogue.speaker}: ${quest.dialogue.text}`;
}

if (shot !== null) {
  // A staged scene: paint it twice and signal the screenshot.
  const quest = stageShot(shot);
  paintGame(ctx, quest, scenery);
  paintGame(ctx, quest, scenery);
  announce(quest);
  window.__shotReady = true;
  window.__game = { quest, scenery, seed };
} else {
  const quest = createQuest();
  quest.screen = 'play';
  quest.dialogue = {
    speaker: 'Bramble',
    text: 'The gate is locked, and its hinges have rusted shut. Sundew oil will free them — and something glints at the bottom of the old well.',
  };
  createInput(canvas, quest, () => {
    paintGame(ctx, quest, scenery);
    announce(quest);
  });
  window.__game = { quest, scenery, seed };
  let last = performance.now();
  const frame = (now) => {
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    updateQuest(quest, seconds);
    paintGame(ctx, quest, scenery);
    announce(quest);
    requestAnimationFrame(frame);
  };
  paintGame(ctx, quest, scenery);
  requestAnimationFrame(frame);
}
