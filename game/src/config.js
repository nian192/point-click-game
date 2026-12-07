// The fixed stage: every layout number the painter, the hotspot hit tests and the
// walker share. The canvas is always 1280 by 720; the page scales it to the window.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const GROUND_Y = 470;
export const HORIZON_Y = 330;

// Where Wren stands when the game opens, and how fast she walks to a hotspot.
export const WREN_START_X = 330;
export const WREN_WALK_SPEED = 420;

// The dialogue bar and the inventory strip sit at the bottom of the frame.
export const DIALOGUE_BAR = { x: 90, y: 548, width: 1100, height: 92 };
export const INVENTORY_BAR = { x: 90, y: 652, width: 1100, height: 56 };
export const INVENTORY_SLOT = 44;

// The dusk palette: one indigo-to-amber sky, warm lamp light, cool shadows.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#4a3560',
  skyLow: '#c96f3f',
  hillFar: '#3c2f52',
  hillNear: '#2c3a3a',
  ground: '#4a3b2e',
  groundLight: '#5d4a38',
  path: '#8a7457',
  pathEdge: '#6e5c44',
  gateGlow: '#ffcf7d',
  gateWood: '#7a5233',
  gateIron: '#3a3f4a',
  wellStone: '#8d8578',
  wellRoof: '#a34a3a',
  foxBrass: '#c98f3d',
  foxDark: '#8a5f24',
  foxGlow: '#ffd98a',
  wrenCloak: '#2e6b6b',
  wrenCloakDark: '#1f4a4a',
  wrenSkin: '#f2c9a0',
  wrenHat: '#7a4a8a',
  leaf: '#5d8a4a',
  leafLight: '#7fae5e',
  sundewGlow: '#aef2c0',
  flowerPink: '#e08ab0',
  flowerGold: '#e8c85e',
  panel: '#f5e8c8',
  panelEdge: '#8a6a3a',
  ink: '#2e2418',
};
