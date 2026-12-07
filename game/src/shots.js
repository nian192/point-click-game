// The deterministic screenshot scenes behind ?shot=start|play|end. Each one
// runs the real quest rules forward from a fresh quest — collecting and using
// the same way a click would — with the animation clock frozen, so the same
// seed always paints the same frame.
import { ITEM_KEY } from './story.js';
import { activateHotspot, createQuest } from './quest.js';

/** The frozen animation time every staged shot paints at. */
export const SHOT_TIME = 2.5;

/**
 * Set `quest` to the named scene (start, play or end; any other name is start)
 * and return the fresh quest to paint. The play scene holds both objects in the
 * satchel with the key held ready; the end scene is the won game.
 */
export function stageShot(name) {
  const quest = createQuest();
  quest.time = SHOT_TIME;
  if (name === 'play') {
    quest.screen = 'play';
    activateHotspot(quest, 'sundew');
    activateHotspot(quest, 'well');
    quest.dialogue = {
      speaker: 'Bramble',
      text: 'Oil for the hinges, key for the lock. The gate is waiting, Wren.',
    };
    quest.selectedItem = ITEM_KEY;
    quest.wrenX = 1010;
    quest.focusId = 'gate';
    return quest;
  }
  if (name === 'end') {
    quest.screen = 'play';
    activateHotspot(quest, 'sundew');
    activateHotspot(quest, 'well');
    quest.selectedItem = 'sundew-oil';
    activateHotspot(quest, 'gate');
    quest.selectedItem = ITEM_KEY;
    activateHotspot(quest, 'gate');
    quest.wrenX = 1010;
    quest.focusId = 'gate';
    return quest;
  }
  quest.screen = 'title';
  quest.dialogue = {
    speaker: 'Bramble',
    text: 'The gate is locked, and its hinges have rusted shut. Sundew oil will free them — and something glints at the bottom of the old well.',
  };
  return quest;
}
