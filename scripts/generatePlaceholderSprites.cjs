/**
 * Generate Placeholder Sprite Sheets
 * Creates 32x32 pixel art placeholder sprites for testing
 *
 * More distinctive character designs:
 * - Warrior: Bulky armored knight with sword & shield
 * - Archer: Slim hooded ranger with bow
 * - Mage: Robed wizard with pointed hat and staff
 *
 * Layout per character (256x512):
 * - 8 columns (max frames)
 * - 16 rows (4 animations x 4 directions: down, left, right, up)
 *
 * Row mapping:
 * 0-3: idle (4 frames) - down, left, right, up
 * 4-7: walk (6 frames) - down, left, right, up
 * 8-11: attack (6 frames) - down, left, right, up
 * 12-15: skill (8 frames) - down, left, right, up
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const FRAME_SIZE = 32;
const COLUMNS = 8;
const ROWS = 16;
const SHEET_WIDTH = FRAME_SIZE * COLUMNS;  // 256
const SHEET_HEIGHT = FRAME_SIZE * ROWS;    // 512

// Hero configurations
const HEROES = {
  warrior: {
    bodyColor: '#E74C3C',      // Red armor
    armorColor: '#8B0000',     // Dark red
    skinColor: '#FDBF6F',      // Skin tone
    helmetColor: '#A0A0A0',    // Silver helmet
    weaponColor: '#C0C0C0',    // Silver sword
    shieldColor: '#8B4513',    // Brown shield
    capeColor: '#8B0000',      // Dark red cape
  },
  archer: {
    bodyColor: '#27AE60',      // Green cloak
    armorColor: '#1E8449',     // Dark green
    skinColor: '#FDBF6F',      // Skin tone
    hoodColor: '#145A32',      // Dark hood
    weaponColor: '#8B4513',    // Brown bow
    quiverColor: '#654321',    // Dark brown quiver
    hairColor: '#F4D03F',      // Blonde hair
  },
  mage: {
    bodyColor: '#3498DB',      // Blue robe
    armorColor: '#1F618D',     // Dark blue
    skinColor: '#FDBF6F',      // Skin tone
    hatColor: '#2C3E50',       // Dark hat
    weaponColor: '#9B59B6',    // Purple staff
    gemColor: '#E74C3C',       // Red gem
    hairColor: '#5D6D7E',      // Gray hair
  },
};

// Direction offsets for drawing
const DIRECTIONS = {
  down: { dx: 0, dy: 1, row: 0, facingDown: true, facingUp: false },
  left: { dx: -1, dy: 0, row: 1, facingDown: false, facingUp: false },
  right: { dx: 1, dy: 0, row: 2, facingDown: false, facingUp: false },
  up: { dx: 0, dy: -1, row: 3, facingDown: false, facingUp: true },
};

// Animation configurations
const ANIMATIONS = {
  idle: { startRow: 0, frames: 4, breathe: true },
  walk: { startRow: 4, frames: 6, legMove: true },
  attack: { startRow: 8, frames: 6, swing: true },
  skill: { startRow: 12, frames: 8, burst: true },
};

/**
 * Draw pixel (rectangle for pixel art effect)
 */
function pixel(ctx, x, y, size = 2) {
  ctx.fillRect(Math.round(x), Math.round(y), size, size);
}

/**
 * Draw Warrior - Bulky armored knight
 */
function drawWarrior(ctx, config, animation, direction, frame, animConfig, dirConfig) {
  let bodyOffset = 0;
  let weaponAngle = 0;
  let legOffset = 0;
  let armOffset = 0;

  if (animConfig.breathe) {
    bodyOffset = Math.sin(frame * Math.PI / 2) * 1;
  }
  if (animConfig.legMove) {
    legOffset = Math.sin(frame * Math.PI / 3) * 3;
    bodyOffset = Math.abs(legOffset) * 0.3;
  }
  if (animConfig.swing) {
    const progress = frame / (animConfig.frames - 1);
    weaponAngle = Math.sin(progress * Math.PI) * 1.2;
    armOffset = Math.sin(progress * Math.PI) * 4;
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (2 pixel wide each)
  ctx.fillStyle = config.armorColor;
  pixel(ctx, -4, 6 + bodyOffset, 3); // Left leg
  pixel(ctx, -4, 8 + bodyOffset + (legOffset > 0 ? legOffset : 0), 3);
  pixel(ctx, 1, 6 + bodyOffset, 3);  // Right leg
  pixel(ctx, 1, 8 + bodyOffset + (legOffset < 0 ? -legOffset : 0), 3);

  // Feet
  ctx.fillStyle = '#4A4A4A';
  pixel(ctx, -5, 10 + bodyOffset + (legOffset > 0 ? legOffset : 0), 4);
  pixel(ctx, 0, 10 + bodyOffset + (legOffset < 0 ? -legOffset : 0), 4);

  // Body (bulky armor)
  ctx.fillStyle = config.bodyColor;
  ctx.fillRect(-6, -4 + bodyOffset, 12, 10);

  // Armor chest plate
  ctx.fillStyle = config.armorColor;
  ctx.fillRect(-5, -2 + bodyOffset, 10, 6);

  // Armor highlight
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.3;
  ctx.fillRect(-4, -1 + bodyOffset, 3, 2);
  ctx.globalAlpha = 1;

  // Cape (behind, only visible from back)
  if (dirConfig.facingUp) {
    ctx.fillStyle = config.capeColor;
    ctx.fillRect(-5, -2 + bodyOffset, 10, 14);
  }

  // Shield (left side)
  if (!dirConfig.facingUp) {
    ctx.fillStyle = config.shieldColor;
    ctx.fillRect(-10 - (dirConfig.dx < 0 ? 2 : 0), -2 + bodyOffset, 5, 8);
    ctx.fillStyle = '#FFD700';
    pixel(ctx, -9 - (dirConfig.dx < 0 ? 2 : 0), 1 + bodyOffset, 3);
  }

  // Head (with helmet)
  ctx.fillStyle = config.skinColor;
  ctx.fillRect(-4, -10 + bodyOffset, 8, 6);

  // Helmet
  ctx.fillStyle = config.helmetColor;
  ctx.fillRect(-5, -12 + bodyOffset, 10, 4);
  ctx.fillRect(-4, -13 + bodyOffset, 8, 2);

  // Helmet visor
  ctx.fillStyle = '#2C3E50';
  if (dirConfig.facingDown) {
    ctx.fillRect(-3, -9 + bodyOffset, 6, 2);
  }

  // Eyes (if facing down)
  if (dirConfig.facingDown) {
    ctx.fillStyle = '#2C3E50';
    pixel(ctx, -2, -8 + bodyOffset, 2);
    pixel(ctx, 1, -8 + bodyOffset, 2);
  }

  // Sword arm and weapon
  ctx.save();
  ctx.translate(6 + armOffset, -2 + bodyOffset);
  ctx.rotate(weaponAngle);

  // Arm
  ctx.fillStyle = config.bodyColor;
  ctx.fillRect(0, -2, 4, 6);

  // Sword handle
  ctx.fillStyle = '#654321';
  ctx.fillRect(2, -4, 2, 4);

  // Sword blade
  ctx.fillStyle = config.weaponColor;
  ctx.fillRect(1, -14, 4, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.5;
  ctx.fillRect(2, -13, 1, 10);
  ctx.globalAlpha = 1;

  // Sword tip
  ctx.fillStyle = config.weaponColor;
  ctx.beginPath();
  ctx.moveTo(1, -14);
  ctx.lineTo(3, -18);
  ctx.lineTo(5, -14);
  ctx.fill();

  ctx.restore();

  // Skill effect - fiery aura
  if (animation === 'skill' && frame > 0) {
    const intensity = Math.sin(frame * Math.PI / 4);
    ctx.strokeStyle = '#FF6B35';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7 * (1 - frame / animConfig.frames);
    ctx.beginPath();
    ctx.arc(0, 0, 14 + frame * 2, 0, Math.PI * 2);
    ctx.stroke();

    // Fire particles
    ctx.fillStyle = '#FFD700';
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + frame * 0.5;
      const dist = 10 + frame * 2;
      pixel(ctx, Math.cos(angle) * dist - 1, Math.sin(angle) * dist - 1, 3);
    }
    ctx.globalAlpha = 1;
  }
}

/**
 * Draw Archer - Slim hooded ranger
 */
function drawArcher(ctx, config, animation, direction, frame, animConfig, dirConfig) {
  let bodyOffset = 0;
  let legOffset = 0;
  let bowPull = 0;
  let arrowVisible = false;

  if (animConfig.breathe) {
    bodyOffset = Math.sin(frame * Math.PI / 2) * 0.5;
  }
  if (animConfig.legMove) {
    legOffset = Math.sin(frame * Math.PI / 3) * 4;
    bodyOffset = Math.abs(legOffset) * 0.2;
  }
  if (animConfig.swing) {
    const progress = frame / (animConfig.frames - 1);
    bowPull = Math.sin(progress * Math.PI) * 6;
    arrowVisible = frame >= 2 && frame <= 4;
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (slim)
  ctx.fillStyle = '#5D4E37';
  pixel(ctx, -3, 5 + bodyOffset, 2);
  pixel(ctx, -3, 7 + bodyOffset + (legOffset > 0 ? legOffset : 0), 2);
  pixel(ctx, 1, 5 + bodyOffset, 2);
  pixel(ctx, 1, 7 + bodyOffset + (legOffset < 0 ? -legOffset : 0), 2);

  // Boots
  ctx.fillStyle = '#3D2914';
  pixel(ctx, -4, 9 + bodyOffset + (legOffset > 0 ? legOffset : 0), 3);
  pixel(ctx, 0, 9 + bodyOffset + (legOffset < 0 ? -legOffset : 0), 3);

  // Quiver on back
  if (!dirConfig.facingDown) {
    ctx.fillStyle = config.quiverColor;
    ctx.fillRect(3, -8 + bodyOffset, 4, 12);
    ctx.fillStyle = '#A0522D';
    for (let i = 0; i < 3; i++) {
      pixel(ctx, 4, -10 + bodyOffset + i * 2, 2);
    }
  }

  // Body (slim with cloak)
  ctx.fillStyle = config.bodyColor;
  ctx.fillRect(-4, -4 + bodyOffset, 8, 9);

  // Cloak folds
  ctx.fillStyle = config.armorColor;
  ctx.fillRect(-4, -2 + bodyOffset, 2, 6);
  ctx.fillRect(2, -2 + bodyOffset, 2, 6);

  // Hood/Head
  ctx.fillStyle = config.hoodColor;
  ctx.fillRect(-5, -11 + bodyOffset, 10, 8);
  ctx.fillRect(-4, -12 + bodyOffset, 8, 2);

  // Face in hood
  ctx.fillStyle = config.skinColor;
  ctx.fillRect(-3, -8 + bodyOffset, 6, 5);

  // Hair peeking out
  ctx.fillStyle = config.hairColor;
  if (dirConfig.facingDown) {
    ctx.fillRect(-2, -9 + bodyOffset, 4, 2);
  }

  // Eyes
  if (dirConfig.facingDown) {
    ctx.fillStyle = '#2C3E50';
    pixel(ctx, -2, -6 + bodyOffset);
    pixel(ctx, 1, -6 + bodyOffset);
  } else if (!dirConfig.facingUp) {
    ctx.fillStyle = '#2C3E50';
    pixel(ctx, dirConfig.dx * 2, -6 + bodyOffset);
  }

  // Bow arm
  ctx.save();
  const bowX = dirConfig.dx !== 0 ? dirConfig.dx * 6 : -6;
  ctx.translate(bowX, -2 + bodyOffset);

  // Arm
  ctx.fillStyle = config.bodyColor;
  ctx.fillRect(-2, -1, 4, 5);

  // Bow
  ctx.fillStyle = config.weaponColor;
  ctx.strokeStyle = config.weaponColor;
  ctx.lineWidth = 2;

  // Bow body (curved)
  ctx.beginPath();
  ctx.arc(0, 0, 10, -Math.PI * 0.7, Math.PI * 0.7);
  ctx.stroke();

  // Bow string
  ctx.strokeStyle = '#DDD';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(-bowPull, 0);
  ctx.lineTo(0, 9);
  ctx.stroke();

  // Arrow
  if (arrowVisible || animation !== 'attack') {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-bowPull - 8, -1, 10, 2);
    // Arrow head
    ctx.fillStyle = '#808080';
    ctx.beginPath();
    ctx.moveTo(-bowPull - 8, 0);
    ctx.lineTo(-bowPull - 12, -2);
    ctx.lineTo(-bowPull - 12, 2);
    ctx.fill();
    // Arrow feathers
    ctx.fillStyle = '#E74C3C';
    pixel(ctx, -bowPull, -2, 2);
    pixel(ctx, -bowPull, 1, 2);
  }

  ctx.restore();

  // Skill effect - wind spiral
  if (animation === 'skill' && frame > 0) {
    ctx.strokeStyle = '#7DCEA0';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6 * (1 - frame / animConfig.frames);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 8 + frame * 2 + i * 4, frame * 0.3 + i, frame * 0.3 + i + Math.PI);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

/**
 * Draw Mage - Robed wizard with hat
 */
function drawMage(ctx, config, animation, direction, frame, animConfig, dirConfig) {
  let bodyOffset = 0;
  let legOffset = 0;
  let staffGlow = 0;
  let castEffect = 0;

  if (animConfig.breathe) {
    bodyOffset = Math.sin(frame * Math.PI / 2) * 0.5;
  }
  if (animConfig.legMove) {
    legOffset = Math.sin(frame * Math.PI / 3) * 2;
    bodyOffset = Math.abs(legOffset) * 0.3;
  }
  if (animConfig.swing) {
    const progress = frame / (animConfig.frames - 1);
    staffGlow = Math.sin(progress * Math.PI);
    castEffect = progress;
  }
  if (animConfig.burst) {
    staffGlow = Math.sin(frame * Math.PI / 4);
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Robe bottom (wide)
  ctx.fillStyle = config.bodyColor;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(-5, 2 + bodyOffset);
  ctx.lineTo(5, 2 + bodyOffset);
  ctx.lineTo(8, 12);
  ctx.fill();

  // Robe folds
  ctx.fillStyle = config.armorColor;
  ctx.beginPath();
  ctx.moveTo(-2, 12);
  ctx.lineTo(-1, 4 + bodyOffset);
  ctx.lineTo(1, 4 + bodyOffset);
  ctx.lineTo(2, 12);
  ctx.fill();

  // Feet peeking out
  ctx.fillStyle = '#4A4A4A';
  pixel(ctx, -5 + legOffset, 10, 3);
  pixel(ctx, 2 - legOffset, 10, 3);

  // Body (robe)
  ctx.fillStyle = config.bodyColor;
  ctx.fillRect(-5, -6 + bodyOffset, 10, 9);

  // Robe collar
  ctx.fillStyle = config.armorColor;
  ctx.fillRect(-4, -5 + bodyOffset, 8, 3);

  // Belt
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(-5, 0 + bodyOffset, 10, 2);

  // Belt buckle
  ctx.fillStyle = '#FFF';
  pixel(ctx, -1, 0 + bodyOffset, 2);

  // Head
  ctx.fillStyle = config.skinColor;
  ctx.fillRect(-3, -11 + bodyOffset, 6, 6);

  // Hair/beard
  ctx.fillStyle = config.hairColor;
  if (dirConfig.facingDown) {
    ctx.fillRect(-2, -6 + bodyOffset, 4, 2); // Beard
    ctx.fillRect(-3, -12 + bodyOffset, 6, 2); // Hair
  } else {
    ctx.fillRect(-3, -12 + bodyOffset, 6, 3); // Hair from back
  }

  // Wizard hat
  ctx.fillStyle = config.hatColor;
  ctx.fillRect(-5, -14 + bodyOffset, 10, 4);
  // Hat point
  ctx.beginPath();
  ctx.moveTo(-3, -14 + bodyOffset);
  ctx.lineTo(0, -22 + bodyOffset);
  ctx.lineTo(3, -14 + bodyOffset);
  ctx.fill();
  // Hat band
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(-5, -12 + bodyOffset, 10, 2);

  // Eyes
  if (dirConfig.facingDown) {
    ctx.fillStyle = '#2C3E50';
    pixel(ctx, -2, -9 + bodyOffset);
    pixel(ctx, 1, -9 + bodyOffset);
    // Eyebrows
    ctx.fillRect(-3, -10 + bodyOffset, 2, 1);
    ctx.fillRect(1, -10 + bodyOffset, 2, 1);
  }

  // Staff
  ctx.save();
  const staffX = dirConfig.dx !== 0 ? dirConfig.dx * 5 : 5;
  ctx.translate(staffX, 0);

  // Staff pole
  ctx.fillStyle = config.weaponColor;
  ctx.fillRect(-1, -18 + bodyOffset, 3, 24);

  // Staff orb
  ctx.fillStyle = config.gemColor;
  ctx.beginPath();
  ctx.arc(0.5, -20 + bodyOffset, 4, 0, Math.PI * 2);
  ctx.fill();

  // Orb glow
  if (staffGlow > 0) {
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = staffGlow * 0.5;
    ctx.beginPath();
    ctx.arc(0.5, -20 + bodyOffset, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Orb highlight
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.6;
  pixel(ctx, -1, -22 + bodyOffset, 2);
  ctx.globalAlpha = 1;

  ctx.restore();

  // Cast effect during attack
  if (animation === 'attack' && castEffect > 0.3) {
    ctx.fillStyle = config.gemColor;
    ctx.globalAlpha = 0.5 * (1 - castEffect);
    const castX = dirConfig.dx * 15;
    const castY = dirConfig.dy * 10;
    ctx.beginPath();
    ctx.arc(castX, castY, 5 + castEffect * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Skill effect - magic runes
  if (animation === 'skill' && frame > 0) {
    ctx.strokeStyle = '#9B59B6';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7 * (1 - frame / animConfig.frames);

    // Magic circle
    ctx.beginPath();
    ctx.arc(0, 0, 12 + frame * 2, 0, Math.PI * 2);
    ctx.stroke();

    // Rune symbols
    const runeCount = 6;
    for (let i = 0; i < runeCount; i++) {
      const angle = (i / runeCount) * Math.PI * 2 + frame * 0.2;
      const dist = 10 + frame * 2;
      ctx.fillStyle = i % 2 === 0 ? '#E74C3C' : '#3498DB';
      pixel(ctx, Math.cos(angle) * dist - 1, Math.sin(angle) * dist - 1, 3);
    }

    // Inner glow
    ctx.fillStyle = '#F4D03F';
    ctx.globalAlpha = 0.3 * staffGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  }
}

/**
 * Draw a single frame
 */
function drawFrame(ctx, hero, animation, direction, frame, x, y) {
  const config = HEROES[hero];
  const animConfig = ANIMATIONS[animation];
  const dirConfig = DIRECTIONS[direction];

  const cx = x + FRAME_SIZE / 2;
  const cy = y + FRAME_SIZE / 2;

  ctx.save();
  ctx.translate(cx, cy);

  // Flip for left direction
  if (direction === 'left') {
    ctx.scale(-1, 1);
  }

  // Draw based on hero type
  switch (hero) {
    case 'warrior':
      drawWarrior(ctx, config, animation, direction, frame, animConfig, dirConfig);
      break;
    case 'archer':
      drawArcher(ctx, config, animation, direction, frame, animConfig, dirConfig);
      break;
    case 'mage':
      drawMage(ctx, config, animation, direction, frame, animConfig, dirConfig);
      break;
  }

  ctx.restore();
}

/**
 * Generate sprite sheet for a hero
 */
function generateSpriteSheet(hero) {
  const canvas = createCanvas(SHEET_WIDTH, SHEET_HEIGHT);
  const ctx = canvas.getContext('2d');

  // Transparent background
  ctx.clearRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);

  // Draw all animations and directions
  for (const [animName, animConfig] of Object.entries(ANIMATIONS)) {
    for (const [dirName, dirConfig] of Object.entries(DIRECTIONS)) {
      const row = animConfig.startRow + dirConfig.row;

      for (let frame = 0; frame < animConfig.frames; frame++) {
        const x = frame * FRAME_SIZE;
        const y = row * FRAME_SIZE;
        drawFrame(ctx, hero, animName, dirName, frame, x, y);
      }
    }
  }

  return canvas.toBuffer('image/png');
}

/**
 * Main function
 */
async function main() {
  const outputDir = path.join(__dirname, '../public/sprites/heroes');

  // Create directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`Created directory: ${outputDir}`);
  }

  for (const hero of Object.keys(HEROES)) {
    const buffer = generateSpriteSheet(hero);
    const outputPath = path.join(outputDir, `${hero}.png`);
    fs.writeFileSync(outputPath, buffer);
    console.log(`Generated: ${outputPath} (${SHEET_WIDTH}x${SHEET_HEIGHT})`);
  }

  console.log('\nAll placeholder sprites generated successfully!');
  console.log('Sprite sheet layout:');
  console.log('- Rows 0-3: Idle (down, left, right, up)');
  console.log('- Rows 4-7: Walk (down, left, right, up)');
  console.log('- Rows 8-11: Attack (down, left, right, up)');
  console.log('- Rows 12-15: Skill (down, left, right, up)');
  console.log('\nCharacter designs:');
  console.log('- Warrior: Armored knight with helmet, shield & sword');
  console.log('- Archer: Hooded ranger with bow & quiver');
  console.log('- Mage: Robed wizard with pointed hat & glowing staff');
}

main().catch(console.error);
