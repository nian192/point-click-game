// The story's own words and places: every hotspot, item and line the quest uses.
// Nothing here is copied from another game; the names, the fox and the garden are
// invented for this entry.

export const GAME_TITLE = 'The Clockwork Garden';

// The two things Wren can carry, in the order they join the inventory strip.
export const ITEM_OIL = 'sundew-oil';
export const ITEM_KEY = 'brass-key';

export const ITEMS = {
  [ITEM_OIL]: { name: 'Sundew Oil', blurb: 'A vial of oil pressed from sundew leaves.' },
  [ITEM_KEY]: { name: 'Brass Key', blurb: 'A heavy brass key, cold from the well.' },
};

// Every clickable place: its label, the verb the marker shows, the rectangle the
// mouse and the keyboard focus use, and where Wren walks to before acting.
export const HOTSPOTS = [
  {
    id: 'fox',
    label: 'Bramble the Fox',
    verb: 'Talk',
    rect: { x: 150, y: 330, width: 150, height: 140 },
    walkToX: 330,
    markerX: 225,
    markerY: 312,
  },
  {
    id: 'sundew',
    label: 'Sundew Plant',
    verb: 'Pick',
    rect: { x: 420, y: 400, width: 130, height: 90 },
    walkToX: 485,
    markerX: 485,
    markerY: 386,
  },
  {
    id: 'well',
    label: 'Old Well',
    verb: 'Look',
    rect: { x: 700, y: 330, width: 150, height: 150 },
    walkToX: 775,
    markerX: 775,
    markerY: 314,
  },
  {
    id: 'gate',
    label: 'Garden Gate',
    verb: 'Open',
    rect: { x: 980, y: 240, width: 190, height: 240 },
    walkToX: 1010,
    markerX: 1075,
    markerY: 224,
  },
];

/** The fox's opening line, shown on the title card and when first talked to. */
export const INTRO_LINE = {
  speaker: 'Bramble',
  text: 'The gate is locked, and its hinges have rusted shut. Sundew oil will free them — and something glints at the bottom of the old well.',
};

/** What Bramble says as the quest moves: he remembers what Wren has already done. */
export function foxLine(flags) {
  if (flags.gateOpen) {
    return { speaker: 'Bramble', text: 'The garden wakes, Wren. Every clock in it ticks because you stopped to listen.' };
  }
  if (flags.keyCollected && flags.oilCollected) {
    return { speaker: 'Bramble', text: 'Oil for the hinges, key for the lock. The gate is waiting, Wren.' };
  }
  if (flags.oilCollected) {
    return { speaker: 'Bramble', text: 'You have the oil. Now peer into the old well — something brass is down there.' };
  }
  if (flags.keyCollected) {
    return { speaker: 'Bramble', text: 'A key! But the hinges are rusted solid. The sundew by the path will give you oil.' };
  }
  return INTRO_LINE;
}

/** The line shown when Wren inspects a place without using an item on it. */
export function inspectLine(hotspotId, flags) {
  switch (hotspotId) {
    case 'fox':
      return foxLine(flags);
    case 'sundew':
      if (flags.oilCollected) return { speaker: 'Wren', text: 'The sundew has given all its oil. Its leaves shine in the dusk.' };
      return { speaker: 'Wren', text: 'A sundew, fat with evening dew. One careful squeeze would fill a vial.' };
    case 'well':
      if (flags.keyCollected) return { speaker: 'Wren', text: 'The well is dark and quiet now. The bucket drips, patient as ever.' };
      return { speaker: 'Wren', text: 'Something brass glints at the bottom of the well, just past my reach.' };
    case 'gate':
      if (flags.gateOpen) return { speaker: 'Wren', text: 'The gate stands open. Warm light spills out of the clockwork garden.' };
      if (flags.gateOiled) return { speaker: 'Wren', text: 'The hinges are oiled and eager. All it needs now is the key.' };
      return { speaker: 'Wren', text: 'Locked tight, and the hinges are rusted shut. Oil first, then a key.' };
    default:
      return { speaker: 'Wren', text: 'Nothing stirs here.' };
  }
}

/** The line for using the selected item on a hotspot, and whether it worked. */
export function useLine(itemId, hotspotId, flags) {
  if (hotspotId === 'gate' && itemId === ITEM_OIL) {
    if (flags.gateOiled) return { ok: false, line: { speaker: 'Wren', text: 'The hinges already drink their oil. They gleam.' } };
    return { ok: true, line: { speaker: 'Wren', text: 'The oil sinks into the hinges. They sigh, and loosen, and gleam.' } };
  }
  if (hotspotId === 'gate' && itemId === ITEM_KEY) {
    if (!flags.gateOiled) return { ok: false, line: { speaker: 'Wren', text: 'The key turns halfway, then sticks. The rusted hinges hold the gate fast.' } };
    return { ok: true, line: { speaker: 'Wren', text: 'The key turns. The gate swings open, and the clockwork garden wakes.' } };
  }
  if (hotspotId === 'fox') {
    return { ok: false, line: { speaker: 'Bramble', text: 'Not for me, thank you. I run on winding and good company.' } };
  }
  if (hotspotId === 'sundew') {
    return { ok: false, line: { speaker: 'Wren', text: 'The sundew needs nothing but the evening dew. Leave it be.' } };
  }
  if (hotspotId === 'well') {
    return { ok: false, line: { speaker: 'Wren', text: 'Nothing down the well wants that. The bucket drips on.' } };
  }
  return { ok: false, line: { speaker: 'Wren', text: 'That does nothing here.' } };
}

/** The line for collecting from a hotspot that holds an item. */
export function collectLine(hotspotId) {
  if (hotspotId === 'sundew') {
    return { speaker: 'Wren', text: 'You press a vial to the sundew. Sundew Oil, gathered drop by drop.' };
  }
  if (hotspotId === 'well') {
    return { speaker: 'Wren', text: 'You lower the bucket and draw it up: a heavy Brass Key, cold and bright.' };
  }
  return { speaker: 'Wren', text: 'Nothing to take here.' };
}

export const WIN_LINE = {
  speaker: 'Wren',
  text: 'The gate swings open, and the clockwork garden wakes. Wren steps through, lantern high.',
};

export const HELP_LINE = {
  speaker: 'Wren',
  text: 'Click a glowing place to walk to it. Click an inventory object, then a place, to use it. Tab moves between places, Enter uses one, 1 and 2 pick objects.',
};
