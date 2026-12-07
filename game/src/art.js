// Every picture in the game, painted in code on one canvas: the dusk sky, the
// garden, the gate, the well, the fox, Wren herself, the hotspot markers, the
// dialogue bar and the inventory strip. No image file is loaded anywhere.
import {
  DIALOGUE_BAR,
  GROUND_Y,
  INVENTORY_BAR,
  INVENTORY_SLOT,
  PALETTE,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { GAME_TITLE, HOTSPOTS, ITEMS, ITEM_KEY, ITEM_OIL } from './story.js';
import { randomRange } from './random.js';

/** A rounded-rectangle path, filled by the caller. */
function roundedPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** The seeded scenery: stars, fireflies, flowers and clouds, placed once. */
export function createScenery(random) {
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: randomRange(random, 0, VIEW_WIDTH),
      y: randomRange(random, 0, 300),
      radius: randomRange(random, 0.6, 2.1),
      twinkle: randomRange(random, 0, Math.PI * 2),
    });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({
      x: randomRange(random, 60, VIEW_WIDTH - 60),
      y: randomRange(random, 360, 520),
      phase: randomRange(random, 0, Math.PI * 2),
      speed: randomRange(random, 0.3, 0.9),
    });
  }
  const flowers = [];
  for (let i = 0; i < 46; i += 1) {
    flowers.push({
      x: randomRange(random, 30, VIEW_WIDTH - 30),
      y: randomRange(random, GROUND_Y + 14, 540),
      color: random() < 0.5 ? PALETTE.flowerPink : PALETTE.flowerGold,
      size: randomRange(random, 3, 6),
    });
  }
  const clouds = [];
  for (let i = 0; i < 4; i += 1) {
    clouds.push({
      x: randomRange(random, 0, VIEW_WIDTH),
      y: randomRange(random, 60, 170),
      width: randomRange(random, 130, 240),
      speed: randomRange(random, 2, 6),
    });
  }
  return { stars, fireflies, flowers, clouds };
}

/** Paint the whole frame for the quest's current state. */
export function paintGame(ctx, quest, scenery) {
  paintSky(ctx, quest, scenery);
  paintHills(ctx);
  paintGround(ctx, scenery);
  paintPath(ctx);
  paintFence(ctx);
  paintSundewPlant(ctx, quest, scenery);
  paintOldWell(ctx, quest);
  paintGardenGate(ctx, quest);
  paintBrambleFox(ctx, quest, scenery);
  paintWren(ctx, quest);
  paintFireflies(ctx, quest, scenery);
  paintHotspotMarkers(ctx, quest);
  paintDialogueBar(ctx, quest);
  paintInventoryStrip(ctx, quest);
  if (quest.screen === 'title') paintTitleCard(ctx);
  if (quest.screen === 'won') paintWinBanner(ctx, quest);
}

/** The dusk gradient, the moon and the drifting clouds. */
function paintSky(ctx, quest, scenery) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 400);
  paintStars(ctx, quest, scenery);
  paintMoon(ctx);
  paintClouds(ctx, quest, scenery);
}

function paintStars(ctx, quest, scenery) {
  for (const star of scenery.stars) {
    const glow = 0.55 + 0.45 * Math.sin(quest.time * 1.4 + star.twinkle);
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintMoon(ctx) {
  const glow = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 120);
  glow.addColorStop(0, 'rgba(255, 240, 200, 0.9)');
  glow.addColorStop(0.35, 'rgba(255, 240, 200, 0.35)');
  glow.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(950, 0, 260, 240);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d9ac';
  ctx.beginPath();
  ctx.arc(1056, 92, 9, 0, Math.PI * 2);
  ctx.arc(1106, 124, 6, 0, Math.PI * 2);
  ctx.arc(1072, 140, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintClouds(ctx, quest, scenery) {
  ctx.fillStyle = 'rgba(232, 210, 220, 0.20)';
  for (const cloud of scenery.clouds) {
    const x = (cloud.x + quest.time * cloud.speed) % (VIEW_WIDTH + 260) - 130;
    ctx.beginPath();
    ctx.ellipse(x, cloud.y, cloud.width / 2, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(x - cloud.width / 4, cloud.y + 8, cloud.width / 3, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(x + cloud.width / 4, cloud.y + 8, cloud.width / 3, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Two ridges of hills and the garden ground with its flower beds. */
function paintHills(ctx) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(300, 290, 640, 380);
  ctx.quadraticCurveTo(950, 460, VIEW_WIDTH, 350);
  ctx.lineTo(VIEW_WIDTH, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.quadraticCurveTo(420, 360, 820, 440);
  ctx.quadraticCurveTo(1050, 480, VIEW_WIDTH, 420);
  ctx.lineTo(VIEW_WIDTH, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
}

function paintGround(ctx, scenery) {
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_HEIGHT);
  ground.addColorStop(0, PALETTE.groundLight);
  ground.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  for (const flower of scenery.flowers) {
    ctx.fillStyle = PALETTE.leaf;
    ctx.fillRect(flower.x - 1, flower.y - 6, 2, 7);
    ctx.fillStyle = flower.color;
    ctx.beginPath();
    ctx.arc(flower.x, flower.y - 8, flower.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(flower.x - 1, flower.y - 9, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The winding stone path from the foreground to the gate. */
function paintPath(ctx) {
  ctx.fillStyle = PALETTE.pathEdge;
  ctx.beginPath();
  ctx.moveTo(560, VIEW_HEIGHT);
  ctx.quadraticCurveTo(700, 560, 980, 490);
  ctx.quadraticCurveTo(1060, 472, 1075, 462);
  ctx.lineTo(1120, 462);
  ctx.quadraticCurveTo(1100, 490, 1020, 520);
  ctx.quadraticCurveTo(820, 590, 700, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.path;
  ctx.beginPath();
  ctx.moveTo(580, VIEW_HEIGHT);
  ctx.quadraticCurveTo(710, 565, 985, 492);
  ctx.quadraticCurveTo(1058, 474, 1075, 465);
  ctx.lineTo(1105, 465);
  ctx.quadraticCurveTo(1090, 488, 1012, 516);
  ctx.quadraticCurveTo(815, 584, 685, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

/** The low wooden fence running behind the garden beds. */
function paintFence(ctx) {
  ctx.strokeStyle = '#5d4228';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let x = 40; x < VIEW_WIDTH; x += 90) {
    if (x > 930 && x < 1200) continue;
    ctx.beginPath();
    ctx.moveTo(x, 468);
    ctx.lineTo(x, 428);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(20, 440);
  ctx.lineTo(960, 440);
  ctx.moveTo(20, 456);
  ctx.lineTo(960, 456);
  ctx.stroke();
}

/** The brass gate: the garden's focal point, glowing warmly. Closed doors leak
 * light through their cracks; open doors spill light across the path. */
function paintGardenGate(ctx, quest) {
  const open = quest.flags.gateOpen;
  const glow = ctx.createRadialGradient(1075, 360, 20, 1075, 360, 220);
  glow.addColorStop(0, open ? 'rgba(255, 207, 125, 0.85)' : 'rgba(255, 207, 125, 0.35)');
  glow.addColorStop(1, 'rgba(255, 207, 125, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(850, 130, 450, 460);
  // Stone arch.
  ctx.fillStyle = '#7d7466';
  roundedPath(ctx, 968, 236, 214, 244, 18);
  ctx.fill();
  ctx.fillStyle = '#948a78';
  roundedPath(ctx, 980, 248, 190, 232, 14);
  ctx.fill();
  if (open) {
    // Light spills out of the open gate.
    ctx.fillStyle = 'rgba(255, 224, 150, 0.9)';
    ctx.beginPath();
    ctx.moveTo(992, 470);
    ctx.lineTo(1158, 470);
    ctx.lineTo(1158, 268);
    ctx.lineTo(992, 268);
    ctx.closePath();
    ctx.fill();
    // Doors swung open, seen edge-on.
    ctx.fillStyle = PALETTE.gateWood;
    ctx.beginPath();
    ctx.moveTo(992, 268);
    ctx.lineTo(1012, 258);
    ctx.lineTo(1012, 470);
    ctx.lineTo(992, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1158, 268);
    ctx.lineTo(1138, 258);
    ctx.lineTo(1138, 470);
    ctx.lineTo(1158, 470);
    ctx.closePath();
    ctx.fill();
    paintGateStars(ctx, quest);
    return;
  }
  // Closed double doors, planks and iron bands.
  ctx.fillStyle = PALETTE.gateWood;
  ctx.fillRect(992, 268, 78, 202);
  ctx.fillRect(1080, 268, 78, 202);
  ctx.strokeStyle = '#5d3a20';
  ctx.lineWidth = 3;
  for (const x of [1012, 1032, 1052, 1100, 1120, 1140]) {
    ctx.beginPath();
    ctx.moveTo(x, 270);
    ctx.lineTo(x, 468);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.gateIron;
  ctx.fillRect(992, 300, 166, 12);
  ctx.fillRect(992, 420, 166, 12);
  ctx.beginPath();
  ctx.arc(1075, 360, 9, 0, Math.PI * 2);
  ctx.fill();
  // The keyhole, and light leaking through the centre crack.
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.arc(1075, 384, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1073, 384, 4, 10);
  ctx.fillStyle = 'rgba(255, 224, 150, 0.75)';
  ctx.fillRect(1073, 272, 3, 196);
  // Rusted hinges: dull until oiled, gleaming after.
  ctx.fillStyle = quest.flags.gateOiled ? '#e8c85e' : '#6e4a2a';
  ctx.fillRect(990, 296, 10, 20);
  ctx.fillRect(990, 416, 10, 20);
}

/** A burst of small stars above the open gate. */
function paintGateStars(ctx, quest) {
  ctx.fillStyle = '#fff0c0';
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2 + quest.time * 0.2;
    const radius = 60 + (i % 4) * 22;
    const x = 1075 + Math.cos(angle) * radius;
    const y = 300 + Math.sin(angle) * radius * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The old well: stone ring, posts, a little roof, and a glint when the key waits. */
function paintOldWell(ctx, quest) {
  ctx.fillStyle = '#6e675c';
  ctx.fillRect(712, 330, 10, 100);
  ctx.fillRect(828, 330, 10, 100);
  ctx.fillStyle = PALETTE.wellRoof;
  ctx.beginPath();
  ctx.moveTo(696, 336);
  ctx.lineTo(775, 292);
  ctx.lineTo(854, 336);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wellStone;
  roundedPath(ctx, 700, 418, 150, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#7d7568';
  roundedPath(ctx, 708, 410, 134, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#241d16';
  roundedPath(ctx, 716, 414, 118, 10, 5);
  ctx.fill();
  ctx.strokeStyle = '#5d564c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(700, 440);
  ctx.lineTo(850, 440);
  ctx.moveTo(706, 458);
  ctx.lineTo(844, 458);
  ctx.stroke();
  if (!quest.flags.keyCollected) {
    const twinkle = 0.6 + 0.4 * Math.sin(quest.time * 2.2);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.arc(775, 418, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** The sundew plant, its leaves beaded with glowing dew. */
function paintSundewPlant(ctx, quest, scenery) {
  const baseX = 485;
  const baseY = 488;
  ctx.strokeStyle = PALETTE.leaf;
  ctx.lineWidth = 4;
  for (const offset of [-38, -14, 12, 36]) {
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX + offset, baseY - 34, baseX + offset * 1.3, baseY - 58);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI - Math.PI / 2;
    const leafX = baseX + Math.cos(angle) * 46;
    const leafY = baseY - 52 + Math.sin(angle) * 18;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.leaf : PALETTE.leafLight;
    ctx.beginPath();
    ctx.ellipse(leafX, leafY, 20, 10, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!quest.flags.oilCollected) {
    const pulse = 0.6 + 0.4 * Math.sin(quest.time * 1.8);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.sundewGlow;
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.arc(baseX + Math.cos(angle) * 34, baseY - 52 + Math.sin(angle) * 16, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** Bramble, the brass fox automaton: a readable silhouette, copper flanks, a
 * gear on his side and eyes that glow when he has something to say. */
function paintBrambleFox(ctx, quest, scenery) {
  const x = 225;
  const y = 470;
  const breathe = Math.sin(quest.time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Curled tail.
  ctx.fillStyle = PALETTE.foxDark;
  ctx.beginPath();
  ctx.arc(-52, -34, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.foxBrass;
  ctx.beginPath();
  ctx.arc(-52, -34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e8c8';
  ctx.beginPath();
  ctx.arc(-62, -40, 10, 0, Math.PI * 2);
  ctx.fill();
  // Body and haunches.
  ctx.fillStyle = PALETTE.foxBrass;
  ctx.beginPath();
  ctx.ellipse(0, -52 + breathe * 0.3, 52, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(28, -30, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Front legs and paws.
  ctx.fillRect(-14, -34, 12, 34);
  ctx.fillRect(6, -34, 12, 34);
  ctx.fillStyle = PALETTE.foxDark;
  ctx.fillRect(-14, -8, 12, 8);
  ctx.fillRect(6, -8, 12, 8);
  // Gear on the flank.
  ctx.strokeStyle = PALETTE.foxDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-6, -56, 13, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + quest.time * 0.4;
    ctx.beginPath();
    ctx.moveTo(-6 + Math.cos(angle) * 13, -56 + Math.sin(angle) * 13);
    ctx.lineTo(-6 + Math.cos(angle) * 18, -56 + Math.sin(angle) * 18);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.foxDark;
  ctx.beginPath();
  ctx.arc(-6, -56, 4, 0, Math.PI * 2);
  ctx.fill();
  // Head, ears, snout.
  ctx.fillStyle = PALETTE.foxBrass;
  ctx.beginPath();
  ctx.moveTo(-30, -96);
  ctx.lineTo(-24, -128);
  ctx.lineTo(-8, -102);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -96);
  ctx.lineTo(22, -128);
  ctx.lineTo(6, -102);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.foxDark;
  ctx.beginPath();
  ctx.moveTo(-26, -104);
  ctx.lineTo(-23, -120);
  ctx.lineTo(-12, -103);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -104);
  ctx.lineTo(21, -120);
  ctx.lineTo(10, -103);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -92 + breathe * 0.3, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e8c8';
  ctx.beginPath();
  ctx.ellipse(4, -82, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2418';
  ctx.beginPath();
  ctx.arc(16, -84, 4, 0, Math.PI * 2);
  ctx.fill();
  // Glowing eyes.
  ctx.fillStyle = PALETTE.foxGlow;
  ctx.beginPath();
  ctx.arc(-11, -96, 3.6, 0, Math.PI * 2);
  ctx.arc(9, -96, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Wren, the player character: a teal cloak and violet hood, a satchel, and a
 * lantern whose warm circle is the brightest small light in the scene. */
function paintWren(ctx, quest) {
  const walking = quest.walkTargetX !== null;
  const bob = walking ? Math.abs(Math.sin(quest.time * 11)) * 4 : Math.sin(quest.time * 1.6) * 1.2;
  const x = quest.wrenX;
  const feetY = 478;
  const topY = feetY - 148 + bob;
  ctx.save();
  ctx.translate(x, topY);
  // Lantern glow.
  const glow = ctx.createRadialGradient(52, 96, 4, 52, 96, 64);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-12, 32, 128, 128);
  // Cloak: one readable silhouette.
  ctx.fillStyle = PALETTE.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(-26, 70, -22, 148);
  ctx.lineTo(26, 148);
  ctx.quadraticCurveTo(30, 70, 6, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenCloakDark;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(-26, 70, -22, 148);
  ctx.lineTo(-6, 148);
  ctx.quadraticCurveTo(-8, 70, 0, 20);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.wrenHat;
  ctx.beginPath();
  ctx.arc(2, 18, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(7, 20, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenHat;
  ctx.beginPath();
  ctx.arc(2, 12, 21, Math.PI, Math.PI * 2);
  ctx.fill();
  // Satchel strap and pouch.
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, 52);
  ctx.lineTo(14, 84);
  ctx.stroke();
  ctx.fillStyle = '#8a5f3a';
  roundedPath(ctx, 8, 78, 20, 16, 4);
  ctx.fill();
  // Arm holding the lantern out.
  ctx.strokeStyle = PALETTE.wrenCloakDark;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 62);
  ctx.lineTo(40, 88);
  ctx.stroke();
  // The lantern itself.
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 84, 14, 18);
  ctx.fillStyle = '#ffd682';
  ctx.fillRect(48, 86, 10, 14);
  ctx.restore();
}

/** Fireflies drifting over the garden, frozen in place for a staged shot. */
function paintFireflies(ctx, quest, scenery) {
  for (const fly of scenery.fireflies) {
    const x = fly.x + Math.sin(quest.time * fly.speed + fly.phase) * 22;
    const y = fly.y + Math.cos(quest.time * fly.speed * 0.8 + fly.phase) * 12;
    const glow = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(quest.time * 2 + fly.phase));
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#e8f2a0';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The hotspot markers: a floating diamond and a name tag over every usable
 * place, brightening under the mouse and ringed for the keyboard focus. */
function paintHotspotMarkers(ctx, quest) {
  ctx.textAlign = 'center';
  for (const spot of HOTSPOTS) {
    const hovered = quest.hoverId === spot.id;
    const focused = quest.focusId === spot.id;
    const bob = Math.sin(quest.time * 2 + spot.markerX) * 3;
    const markerY = spot.markerY + bob;
    if (focused) {
      ctx.strokeStyle = '#ffd682';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(spot.markerX, markerY, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    const alpha = hovered || focused ? 1 : 0.85;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = hovered ? '#ffe9a0' : '#ffcf7d';
    ctx.save();
    ctx.translate(spot.markerX, markerY);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.fillStyle = '#7a5233';
    ctx.beginPath();
    ctx.arc(spot.markerX, markerY, 3, 0, Math.PI * 2);
    ctx.fill();
    // The name tag under the diamond.
    const label = `${spot.verb} · ${spot.label}`;
    ctx.font = '600 14px Georgia, "Times New Roman", serif';
    const textWidth = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(30, 24, 16, 0.78)';
    roundedPath(ctx, spot.markerX - textWidth / 2 - 10, markerY + 14, textWidth + 20, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#f5e8c8';
    ctx.fillText(label, spot.markerX, markerY + 31);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
}

/** The dialogue bar: who is speaking, and the line, wrapped to the panel. */
function paintDialogueBar(ctx, quest) {
  ctx.fillStyle = PALETTE.panel;
  roundedPath(ctx, DIALOGUE_BAR.x, DIALOGUE_BAR.y, DIALOGUE_BAR.width, DIALOGUE_BAR.height, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundedPath(ctx, DIALOGUE_BAR.x, DIALOGUE_BAR.y, DIALOGUE_BAR.width, DIALOGUE_BAR.height, 14);
  ctx.stroke();
  ctx.fillStyle = '#8a5f24';
  ctx.font = '700 16px Georgia, "Times New Roman", serif';
  ctx.fillText(quest.dialogue.speaker, DIALOGUE_BAR.x + 22, DIALOGUE_BAR.y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, "Times New Roman", serif';
  wrapText(ctx, quest.dialogue.text, DIALOGUE_BAR.x + 22, DIALOGUE_BAR.y + 54, DIALOGUE_BAR.width - 44, 23);
}

/** Word-wrap one string onto the panel, up to three lines. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  let lines = 0;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
      lines += 1;
      if (lines >= 2) break;
    } else {
      line = trial;
    }
  }
  if (lines < 3) ctx.fillText(line, x, lineY);
}

/** The inventory strip: two slots, each holding a drawn object and its name. */
function paintInventoryStrip(ctx, quest) {
  ctx.fillStyle = 'rgba(30, 24, 16, 0.85)';
  roundedPath(ctx, INVENTORY_BAR.x, INVENTORY_BAR.y, INVENTORY_BAR.width, INVENTORY_BAR.height, 12);
  ctx.fill();
  ctx.fillStyle = '#d8c9a0';
  ctx.font = '600 13px Georgia, "Times New Roman", serif';
  ctx.fillText('Satchel', INVENTORY_BAR.x + 18, INVENTORY_BAR.y + 35);
  const slotY = INVENTORY_BAR.y + 6;
  const slotIds = [ITEM_OIL, ITEM_KEY];
  slotIds.forEach((itemId, index) => {
    const slotX = INVENTORY_BAR.x + 110 + index * 190;
    const held = quest.inventory.includes(itemId);
    ctx.fillStyle = held ? '#f5e8c8' : 'rgba(245, 232, 200, 0.25)';
    roundedPath(ctx, slotX, slotY, INVENTORY_SLOT, INVENTORY_SLOT, 8);
    ctx.fill();
    if (quest.selectedItem === itemId) {
      ctx.strokeStyle = '#ffd682';
      ctx.lineWidth = 3;
      roundedPath(ctx, slotX - 3, slotY - 3, INVENTORY_SLOT + 6, INVENTORY_SLOT + 6, 10);
      ctx.stroke();
    }
    if (held) paintInventoryIcon(ctx, itemId, slotX + 7, slotY + 7, 30);
    ctx.fillStyle = held ? '#f5e8c8' : 'rgba(245, 232, 200, 0.45)';
    ctx.font = '600 14px Georgia, "Times New Roman", serif';
    ctx.fillText(ITEMS[itemId].name, slotX + 56, slotY + 28);
  });
  ctx.fillStyle = '#d8c9a0';
  ctx.font = '13px Georgia, "Times New Roman", serif';
  ctx.fillText('Tab moves · Enter uses · 1 / 2 pick an object', INVENTORY_BAR.x + 500, INVENTORY_BAR.y + 35);
}

/** The two inventory objects, drawn small: a vial of green oil, a brass key. */
function paintInventoryIcon(ctx, itemId, x, y, size) {
  if (itemId === ITEM_OIL) {
    ctx.fillStyle = '#cfe8d8';
    roundedPath(ctx, x + size * 0.28, y + size * 0.1, size * 0.44, size * 0.72, 4);
    ctx.fill();
    ctx.fillStyle = '#7fae5e';
    roundedPath(ctx, x + size * 0.32, y + size * 0.42, size * 0.36, size * 0.36, 3);
    ctx.fill();
    ctx.fillStyle = '#8a5f3a';
    ctx.fillRect(x + size * 0.36, y, size * 0.28, size * 0.16);
    return;
  }
  ctx.strokeStyle = '#e8c85e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + size * 0.3, y + size * 0.3, size * 0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + size * 0.42, y + size * 0.42);
  ctx.lineTo(x + size * 0.82, y + size * 0.82);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + size * 0.62, y + size * 0.62);
  ctx.lineTo(x + size * 0.72, y + size * 0.52);
  ctx.moveTo(x + size * 0.74, y + size * 0.74);
  ctx.lineTo(x + size * 0.84, y + size * 0.64);
  ctx.stroke();
}

/** The title card over the opening scene. */
function paintTitleCard(ctx) {
  ctx.fillStyle = 'rgba(20, 16, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = PALETTE.panel;
  roundedPath(ctx, 340, 190, 600, 240, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundedPath(ctx, 340, 190, 600, 240, 18);
  ctx.stroke();
  ctx.fillStyle = '#8a5f24';
  ctx.font = '700 40px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, 640, 262);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, "Times New Roman", serif';
  ctx.fillText('A brass fox. A rusted gate. Two small things', 640, 306);
  ctx.fillText('that open a garden.', 640, 330);
  ctx.fillStyle = '#5d4a38';
  ctx.font = '600 16px Georgia, "Times New Roman", serif';
  ctx.fillText('Click anywhere to begin', 640, 384);
  ctx.textAlign = 'left';
}

/** The banner over the won game: the gate is open, the quest is done. */
function paintWinBanner(ctx, quest) {
  ctx.fillStyle = 'rgba(255, 224, 150, 0.92)';
  roundedPath(ctx, 430, 60, 420, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#5d3a20';
  ctx.font = '700 22px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('The garden is open!', 640, 94);
  ctx.fillStyle = 'rgba(30, 24, 16, 0.78)';
  roundedPath(ctx, 540, 118, 200, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#f5e8c8';
  ctx.font = '15px Georgia, "Times New Roman", serif';
  ctx.fillText('Press R to play again', 640, 137);
  ctx.textAlign = 'left';
}
