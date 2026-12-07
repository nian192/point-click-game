// Mouse and keyboard: clicks walk Wren to hotspots and use the satchel, the
// keyboard does the same without a mouse. The canvas reports hover so the
// cursor can say what answers back.
import { INVENTORY_BAR, INVENTORY_SLOT, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { HOTSPOTS, ITEM_KEY, ITEM_OIL } from './story.js';
import { beginPlay, nextHotspotId, restartQuest, selectInventoryItem, walkToHotspot } from './quest.js';

/** The hotspot whose rectangle holds the canvas point, or null. */
export function hotspotAt(x, y) {
  return HOTSPOTS.find((spot) => x >= spot.rect.x && x <= spot.rect.x + spot.rect.width && y >= spot.rect.y && y <= spot.rect.y + spot.rect.height) ?? null;
}

/** The inventory object whose slot holds the canvas point, or null. */
export function inventoryAt(x, y) {
  const slotY = INVENTORY_BAR.y + 6;
  const ids = [ITEM_OIL, ITEM_KEY];
  for (let index = 0; index < ids.length; index += 1) {
    const slotX = INVENTORY_BAR.x + 110 + index * 190;
    if (x >= slotX && x <= slotX + INVENTORY_SLOT && y >= slotY && y <= slotY + INVENTORY_SLOT) return ids[index];
  }
  return null;
}

/** Canvas coordinates for a pointer event, honouring the canvas's scale. */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/**
 * Wire the canvas and the keyboard to the quest. `onChange` is called after
 * every action so the frame repaints at once.
 */
export function createInput(canvas, quest, onChange) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const spot = hotspotAt(point.x, point.y);
    quest.hoverId = spot === null ? null : spot.id;
    const item = spot === null ? inventoryAt(point.x, point.y) : null;
    canvas.style.cursor = spot !== null || item !== null ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    quest.hoverId = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    if (quest.screen === 'title') {
      beginPlay(quest);
      onChange();
      return;
    }
    const item = inventoryAt(point.x, point.y);
    if (item !== null) {
      selectInventoryItem(quest, item);
      onChange();
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot !== null) {
      walkToHotspot(quest, spot.id);
      onChange();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      quest.focusId = nextHotspotId(quest.focusId, event.shiftKey);
      onChange();
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      quest.focusId = nextHotspotId(quest.focusId, event.key === 'ArrowLeft');
      onChange();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (quest.screen === 'title') {
        beginPlay(quest);
      } else {
        walkToHotspot(quest, quest.focusId);
      }
      onChange();
      return;
    }
    if (event.key === '1') {
      selectInventoryItem(quest, ITEM_OIL);
      onChange();
      return;
    }
    if (event.key === '2') {
      selectInventoryItem(quest, ITEM_KEY);
      onChange();
      return;
    }
    if (event.key === 'Escape') {
      quest.selectedItem = null;
      onChange();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (quest.screen === 'won') {
        restartQuest(quest);
        onChange();
      }
    }
  });
}
