// The quest's state and rules: what Wren carries, what she has done, where she is
// walking, and what happens when she reaches a hotspot. The painter reads this
// state; the input layer only asks it to act.
import { WREN_START_X, WREN_WALK_SPEED } from './config.js';
import {
  HOTSPOTS,
  ITEM_KEY,
  ITEM_OIL,
  WIN_LINE,
  collectLine,
  foxLine,
  inspectLine,
  useLine,
} from './story.js';

/** A fresh quest: title screen up, empty pockets, Wren at her starting spot. */
export function createQuest() {
  return {
    screen: 'title',
    flags: {
      oilCollected: false,
      keyCollected: false,
      gateOiled: false,
      gateOpen: false,
    },
    inventory: [],
    selectedItem: null,
    dialogue: { speaker: 'Bramble', text: 'The gate is locked, and its hinges have rusted shut.' },
    wrenX: WREN_START_X,
    walkTargetX: null,
    pendingHotspot: null,
    focusId: 'fox',
    hoverId: null,
    helpShown: false,
    time: 0,
  };
}

/** The hotspot definition for `id`, or null when there is none. */
export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

/** The next hotspot in Tab order after `currentId` (wraps around). */
export function nextHotspotId(currentId, backwards) {
  const index = HOTSPOTS.findIndex((spot) => spot.id === currentId);
  const step = backwards ? -1 : 1;
  const next = (index + step + HOTSPOTS.length) % HOTSPOTS.length;
  return HOTSPOTS[next].id;
}

/** Start walking Wren to a hotspot; the action fires when she arrives. */
export function walkToHotspot(quest, hotspotId) {
  const spot = hotspotById(hotspotId);
  if (spot === null || quest.flags.gateOpen) return;
  quest.walkTargetX = spot.walkToX;
  quest.pendingHotspot = hotspotId;
  quest.focusId = hotspotId;
}

/** Run the pending hotspot action at once, without walking (used by staging). */
export function runHotspotNow(quest, hotspotId) {
  quest.walkTargetX = null;
  quest.pendingHotspot = null;
  activateHotspot(quest, hotspotId);
}

/** Advance the walk clock; when Wren arrives, the pending action fires. */
export function updateQuest(quest, seconds) {
  quest.time += seconds;
  if (quest.walkTargetX === null) return;
  const distance = quest.walkTargetX - quest.wrenX;
  const step = WREN_WALK_SPEED * seconds;
  if (Math.abs(distance) <= step) {
    quest.wrenX = quest.walkTargetX;
    quest.walkTargetX = null;
    const pending = quest.pendingHotspot;
    quest.pendingHotspot = null;
    if (pending !== null) activateHotspot(quest, pending);
    return;
  }
  quest.wrenX += Math.sign(distance) * step;
}

/**
 * What happens when Wren reaches a hotspot: collect what is there, use the
 * selected item on it, or simply look and listen. The gate opens only when the
 * hinges are oiled and the key is used, in that order.
 */
export function activateHotspot(quest, hotspotId) {
  const flags = quest.flags;
  if (quest.screen === 'title') {
    quest.screen = 'play';
  }
  if (hotspotId === 'sundew' && !flags.oilCollected) {
    flags.oilCollected = true;
    quest.inventory.push(ITEM_OIL);
    quest.dialogue = collectLine('sundew');
    quest.selectedItem = null;
    return;
  }
  if (hotspotId === 'well' && !flags.keyCollected) {
    flags.keyCollected = true;
    quest.inventory.push(ITEM_KEY);
    quest.dialogue = collectLine('well');
    quest.selectedItem = null;
    return;
  }
  if (quest.selectedItem !== null) {
    const used = quest.selectedItem;
    const result = useLine(used, hotspotId, flags);
    quest.dialogue = result.line;
    if (result.ok && hotspotId === 'gate' && used === ITEM_OIL) {
      flags.gateOiled = true;
    }
    if (result.ok && hotspotId === 'gate' && used === ITEM_KEY) {
      flags.gateOiled = true;
      flags.gateOpen = true;
      quest.screen = 'won';
      quest.dialogue = WIN_LINE;
    }
    quest.selectedItem = null;
    return;
  }
  if (hotspotId === 'fox') {
    quest.dialogue = foxLine(flags);
    return;
  }
  quest.dialogue = inspectLine(hotspotId, flags);
}

/** Pick up (or put down) an inventory object by clicking its slot. */
export function selectInventoryItem(quest, itemId) {
  if (!quest.inventory.includes(itemId)) return;
  quest.selectedItem = quest.selectedItem === itemId ? null : itemId;
  quest.dialogue =
    quest.selectedItem === null
      ? { speaker: 'Wren', text: 'You slip the object back into your satchel.' }
      : { speaker: 'Wren', text: `You hold the ${itemId === ITEM_OIL ? 'Sundew Oil' : 'Brass Key'} ready.` };
}

/** Leave the title card and start playing. */
export function beginPlay(quest) {
  if (quest.screen === 'title') {
    quest.screen = 'play';
    quest.dialogue = foxLine(quest.flags);
  }
}

/** Start the whole quest over from the beginning. */
export function restartQuest(quest) {
  const fresh = createQuest();
  fresh.screen = 'play';
  fresh.dialogue = foxLine(fresh.flags);
  Object.assign(quest, fresh);
}
