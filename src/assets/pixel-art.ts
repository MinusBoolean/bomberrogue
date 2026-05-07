import Phaser from 'phaser';

export function createPixelArtTextures(scene: Phaser.Scene): void {
  const graphics = scene.make.graphics({});

  createPlayerSprite(graphics, scene);
  createBombSprites(graphics, scene);
  createEnemySprites(graphics, scene);
  createExplosionSprite(graphics, scene);
  createPickupSprites(graphics, scene);
  createTileSprites(graphics, scene);
  createEnvironmentObjects(graphics, scene);
  createVfxTextures(graphics, scene);

  graphics.destroy();
}

function createPlayerSprite(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };

  // ===== Warrior - Red knight with sword & shield =====
  // Helmet top
  [13,14,15,16,17,18].forEach(x => px(x, 1, 0x7f1d1d));
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 2, 0x991b1b));
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 3, 0xb91c1c));
  // Helmet visor
  [11,12,19,20].forEach(x => [4,5,6].forEach(y => px(x, y, 0x7f1d1d)));
  [13,14,15,16,17,18].forEach(x => { px(x, 4, 0xd4d4d8); px(x, 5, 0xa1a1aa); });
  // Face
  [13,14,15,16,17,18].forEach(x => px(x, 6, 0xfbbf24));
  px(14, 6, 0x1c1917); px(17, 6, 0x1c1917); // eyes
  [14,15,16,17].forEach(x => px(x, 7, 0xfbbf24));
  px(15, 7, 0x1c1917); px(16, 7, 0x1c1917); // nose
  [14,15,16,17].forEach(x => px(x, 8, 0xfbbf24));
  // Neck
  [15,16].forEach(x => px(x, 9, 0xfbbf24));
  // Chest armor
  for (let y = 10; y <= 16; y++) {
    for (let x = 11; x <= 20; x++) {
      px(x, y, 0xdc2626);
    }
  }
  // Armor details
  [12,13,14,15,16,17,18,19].forEach(x => { px(x, 10, 0x991b1b); });
  [11,12,19,20].forEach(x => [10,11,12,13,14,15,16].forEach(y => px(x, y, 0xb91c1c)));
  // Belt
  [11,12,13,14,15,16,17,18,19,20].forEach(x => px(x, 17, 0x78350f));
  px(15, 17, 0xfbbf24); px(16, 17, 0xfbbf24); // buckle
  // Legs
  [12,13,14].forEach(x => [18,19,20,21,22].forEach(y => px(x, y, 0x991b1b)));
  [17,18,19].forEach(x => [18,19,20,21,22].forEach(y => px(x, y, 0x991b1b)));
  // Boots
  [11,12,13,14].forEach(x => [23,24].forEach(y => px(x, y, 0x451a03)));
  [17,18,19,20].forEach(x => [23,24].forEach(y => px(x, y, 0x451a03)));
  // Left arm (shield arm)
  [8,9,10].forEach(x => [11,12,13].forEach(y => px(x, y, 0xdc2626)));
  [7,8,9].forEach(x => [14,15,16].forEach(y => px(x, y, 0xb91c1c)));
  // Shield
  [5,6,7].forEach(x => [11,12,13,14,15,16].forEach(y => px(x, y, 0xfbbf24)));
  [6,7].forEach(x => [12,13,14,15].forEach(y => px(x, y, 0xf59e0b)));
  px(6, 13, 0xef4444); px(6, 14, 0xef4444); // shield emblem
  // Right arm (sword arm)
  [21,22,23].forEach(x => [11,12,13].forEach(y => px(x, y, 0xdc2626)));
  [23,24].forEach(x => [10,11].forEach(y => px(x, y, 0xfbbf24)));
  // Sword blade
  [25,26,27].forEach(x => [8,9,10].forEach(y => px(x, y, 0xe4e4e7)));
  [26].forEach(x => [6,7].forEach(y => px(x, y, 0xd4d4d8)));
  px(26, 5, 0xfbbf24); // pommel
  graphics.generateTexture('char-warrior', 32, 32);
  graphics.clear();

  // ===== Rogue - Purple hooded assassin with daggers =====
  // Hood peak
  [15,16].forEach(x => px(x, 1, 0x581c87));
  [14,15,16,17].forEach(x => px(x, 2, 0x6b21a8));
  [13,14,15,16,17,18].forEach(x => px(x, 3, 0x7c3aed));
  // Hood sides
  [12,13,18,19].forEach(x => [4,5,6,7].forEach(y => px(x, y, 0x6b21a8)));
  // Face shadow
  [14,15,16,17].forEach(x => [4,5].forEach(y => px(x, y, 0xfbbf24)));
  px(15, 5, 0x0f0f23); px(16, 5, 0x0f0f23); // eyes (glowing)
  px(15, 6, 0xfbbf24); px(16, 6, 0xfbbf24);
  [14,15,16,17].forEach(x => px(x, 7, 0xfbbf24));
  // Neck/scarf
  [14,15,16,17].forEach(x => px(x, 8, 0x7c3aed));
  [13,14,15,16,17,18].forEach(x => px(x, 9, 0x581c87));
  // Body (dark cloak)
  for (let y = 10; y <= 18; y++) {
    for (let x = 12; x <= 19; x++) {
      px(x, y, 0x581c87);
    }
  }
  // Cloak details
  [12,19].forEach(x => [10,11,12,13,14,15,16,17,18].forEach(y => px(x, y, 0x4c1d95)));
  // Belt
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 16, 0x1c1917));
  px(15, 16, 0xa855f7); px(16, 16, 0xa855f7); // buckle
  // Belt pouches
  [12,13].forEach(x => [17].forEach(y => px(x, y, 0x78350f)));
  [18,19].forEach(x => [17].forEach(y => px(x, y, 0x78350f)));
  // Legs
  [13,14].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x3b0764)));
  [17,18].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x3b0764)));
  // Boots
  [12,13,14].forEach(x => [23,24].forEach(y => px(x, y, 0x1c1917)));
  [17,18,19].forEach(x => [23,24].forEach(y => px(x, y, 0x1c1917)));
  // Left arm with dagger
  [9,10,11].forEach(x => [11,12,13].forEach(y => px(x, y, 0x581c87)));
  [8,9].forEach(x => [14,15].forEach(y => px(x, y, 0xfbbf24)));
  // Left dagger
  [7,8].forEach(x => [10,11,12,13].forEach(y => px(x, y, 0xd4d4d8)));
  px(7, 9, 0xfbbf24);
  // Right arm with dagger
  [20,21,22].forEach(x => [11,12,13].forEach(y => px(x, y, 0x581c87)));
  [23,24].forEach(x => [14,15].forEach(y => px(x, y, 0xfbbf24)));
  // Right dagger
  [24,25].forEach(x => [10,11,12,13].forEach(y => px(x, y, 0xd4d4d8)));
  px(25, 9, 0xfbbf24);
  graphics.generateTexture('char-rogue', 32, 32);
  graphics.clear();

  // ===== Mage - Blue wizard with hat & staff =====
  // Wizard hat point
  [15,16].forEach(x => px(x, 0, 0x1e3a5f));
  [14,15,16,17].forEach(x => px(x, 1, 0x1e40af));
  [13,14,15,16,17,18].forEach(x => px(x, 2, 0x2563eb));
  // Hat brim
  [11,12,13,14,15,16,17,18,19,20].forEach(x => px(x, 3, 0x1e3a5f));
  // Hat band
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 4, 0xfbbf24));
  // Hat star
  px(15, 1, 0xfbbf24); px(16, 1, 0xfbbf24);
  // Face
  [14,15,16,17].forEach(x => [5,6,7,8].forEach(y => px(x, y, 0xfbbf24)));
  px(15, 6, 0x1e3a5f); px(16, 6, 0x1e3a5f); // eyes
  px(15, 7, 0x1e3a5f); px(16, 7, 0x1e3a5f);
  [15,16].forEach(x => px(x, 8, 0xfbbf24)); // mouth
  // Beard
  [14,15,16,17].forEach(x => [9].forEach(y => px(x, y, 0xd4d4d8)));
  [15,16].forEach(x => [10].forEach(y => px(x, y, 0xa1a1aa)));
  // Robe body
  for (let y = 11; y <= 20; y++) {
    for (let x = 12; x <= 19; x++) {
      px(x, y, 0x2563eb);
    }
  }
  // Robe details
  [12,19].forEach(x => [11,12,13,14,15,16,17,18,19,20].forEach(y => px(x, y, 0x1e40af)));
  // Robe trim
  [12,13,14,15,16,17,18,19].forEach(x => { px(x, 20, 0xfbbf24); });
  // Belt
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 15, 0x78350f));
  px(15, 15, 0xfbbf24); px(16, 15, 0xfbbf24);
  // Legs
  [13,14].forEach(x => [21,22].forEach(y => px(x, y, 0x1e3a5f)));
  [17,18].forEach(x => [21,22].forEach(y => px(x, y, 0x1e3a5f)));
  // Boots
  [12,13,14].forEach(x => [23,24].forEach(y => px(x, y, 0x78350f)));
  [17,18,19].forEach(x => [23,24].forEach(y => px(x, y, 0x78350f)));
  // Left arm (staff hand)
  [9,10,11].forEach(x => [12,13,14].forEach(y => px(x, y, 0x2563eb)));
  [8,9].forEach(x => [15,16].forEach(y => px(x, y, 0xfbbf24)));
  // Staff
  [7,8].forEach(x => [7,8,9,10,11,12,13,14,15,16,17,18,19,20].forEach(y => px(x, y, 0x78350f)));
  // Staff orb
  [6,7,8,9].forEach(x => [5,6].forEach(y => px(x, y, 0x60a5fa)));
  [6,7,8,9].forEach(x => [4,7].forEach(y => px(x, y, 0x3b82f6)));
  px(7, 5, 0xffffff); // orb highlight
  // Right arm (spell hand)
  [20,21,22].forEach(x => [12,13,14].forEach(y => px(x, y, 0x2563eb)));
  // Spell particles
  px(23, 11, 0xfbbf24); px(24, 10, 0xfbbf24); px(25, 12, 0xfbbf24);
  px(23, 13, 0x60a5fa); px(24, 14, 0x60a5fa);
  graphics.generateTexture('char-mage', 32, 32);
  graphics.clear();

  // ===== Tank - Green heavily armored warrior =====
  // Helmet top (visored)
  [13,14,15,16,17,18].forEach(x => px(x, 0, 0x14532d));
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 1, 0x166534));
  [11,12,13,14,15,16,17,18,19,20].forEach(x => px(x, 2, 0x22c55e));
  // Helmet face plate
  [10,11,20,21].forEach(x => [3,4,5,6,7].forEach(y => px(x, y, 0x14532d)));
  [12,13,14,15,16,17,18,19].forEach(x => [3,4].forEach(y => px(x, y, 0x22c55e)));
  // Visor slit
  [13,14,15,16,17,18].forEach(x => px(x, 5, 0x0f172a));
  px(14, 5, 0xfbbf24); px(17, 5, 0xfbbf24); // eyes glowing
  [13,14,15,16,17,18].forEach(x => [6,7].forEach(y => px(x, y, 0x22c55e)));
  // Neck guard
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 8, 0x14532d));
  [11,12,19,20].forEach(x => px(x, 8, 0x14532d));
  // Chest plate (wide)
  for (let y = 9; y <= 17; y++) {
    for (let x = 9; x <= 22; x++) {
      px(x, y, 0x22c55e);
    }
  }
  // Armor plate lines
  [10,11,20,21].forEach(x => [9,10,11,12,13,14,15,16,17].forEach(y => px(x, y, 0x166534)));
  [15,16].forEach(x => [9,10,11,12,13,14,15,16,17].forEach(y => px(x, y, 0x15803d)));
  // Belt
  [9,10,11,12,13,14,15,16,17,18,19,20,21,22].forEach(x => px(x, 18, 0x78350f));
  px(15, 18, 0xfbbf24); px(16, 18, 0xfbbf24);
  // Shoulder pauldrons
  [7,8,9].forEach(x => [9,10,11].forEach(y => px(x, y, 0x166534)));
  [22,23,24].forEach(x => [9,10,11].forEach(y => px(x, y, 0x166534)));
  [8,9].forEach(x => [10].forEach(y => px(x, y, 0xfbbf24))); // pauldron trim
  [22,23].forEach(x => [10].forEach(y => px(x, y, 0xfbbf24)));
  // Legs (armored)
  [11,12,13].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x166534)));
  [18,19,20].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x166534)));
  // Boots (heavy)
  [10,11,12,13,14].forEach(x => [23,24].forEach(y => px(x, y, 0x14532d)));
  [17,18,19,20,21].forEach(x => [23,24].forEach(y => px(x, y, 0x14532d)));
  // Left arm (massive shield)
  [5,6,7,8].forEach(x => [12,13,14,15,16,17,18].forEach(y => px(x, y, 0x166534)));
  [6,7].forEach(x => [13,14,15,16,17].forEach(y => px(x, y, 0x22c55e)));
  px(6, 15, 0xfbbf24); // shield emblem
  // Right arm (war hammer)
  [23,24,25].forEach(x => [12,13,14].forEach(y => px(x, y, 0x166534)));
  [25,26].forEach(x => [10,11,12].forEach(y => px(x, y, 0x78350f)));
  [26,27].forEach(x => [8,9,10].forEach(y => px(x, y, 0x78716c)));
  px(27, 8, 0xfbbf24); px(28, 8, 0xfbbf24); // hammer head
  px(27, 9, 0xfbbf24); px(28, 9, 0xfbbf24);
  graphics.generateTexture('char-tank', 32, 32);
  graphics.clear();
}

function createBombSprites(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };
  // Bomb body
  [13,14,15,16,17,18].forEach(x => [8,9].forEach(y => px(x, y, 0x334155)));
  [12,13,14,15,16,17,18,19].forEach(x => [10,11,12,13,14,15,16,17].forEach(y => px(x, y, 0x1e293b)));
  [13,14,15,16,17,18].forEach(x => [18,19].forEach(y => px(x, y, 0x0f172a)));
  // Highlight
  px(13, 11, 0x475569); px(14, 11, 0x475569);
  // Fuse
  [15,16].forEach(x => [6,7].forEach(y => px(x, y, 0x78350f)));
  px(15, 5, 0xfbbf24); px(16, 5, 0xfbbf24); // spark
  px(14, 4, 0xf97316); px(15, 4, 0xfbbf24); px(16, 4, 0xf97316);
  graphics.generateTexture('bomb', 32, 32);
  graphics.clear();
}

function createExplosionSprite(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };
  // Outer ring
  [8,9,10,21,22,23].forEach(x => [8,9,10,21,22,23].forEach(y => px(x, y, 0xfbbf24)));
  [7,24].forEach(x => [12,13,14,15,16,17,18,19].forEach(y => px(x, y, 0xfbbf24)));
  [12,13,14,15,16,17,18,19].forEach(x => [7,24].forEach(y => px(x, y, 0xfbbf24)));
  // Middle ring
  for (let y = 9; y <= 22; y++) {
    for (let x = 9; x <= 22; x++) {
      const dx = x - 16, dy = y - 16;
      if (dx * dx + dy * dy <= 49) px(x, y, 0xf97316);
    }
  }
  // Inner
  for (let y = 11; y <= 20; y++) {
    for (let x = 11; x <= 20; x++) {
      const dx = x - 16, dy = y - 16;
      if (dx * dx + dy * dy <= 25) px(x, y, 0xef4444);
    }
  }
  // Core
  for (let y = 13; y <= 18; y++) {
    for (let x = 13; x <= 18; x++) {
      const dx = x - 16, dy = y - 16;
      if (dx * dx + dy * dy <= 10) px(x, y, 0xfbbf24);
    }
  }
  // White hot center
  px(15, 15, 0xffffff); px(16, 15, 0xffffff);
  px(15, 16, 0xffffff); px(16, 16, 0xffffff);
  // Sparks
  px(5, 5, 0xfbbf24); px(26, 5, 0xf97316);
  px(5, 26, 0xf97316); px(26, 26, 0xfbbf24);
  px(16, 3, 0xfbbf24); px(16, 28, 0xf97316);
  px(3, 16, 0xfbbf24); px(28, 16, 0xf97316);
  graphics.generateTexture('explosion', 32, 32);
  graphics.clear();
}

function createEnemySprites(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };

  // ===== Normal enemy - red slime/imp =====
  // Body top
  [12,13,14,15,16,17,18,19].forEach(x => px(x, 4, 0xef4444));
  for (let y = 5; y <= 12; y++) {
    for (let x = 10; x <= 21; x++) {
      px(x, y, 0xdc2626);
    }
  }
  for (let y = 13; y <= 17; y++) {
    for (let x = 9; x <= 22; x++) {
      px(x, y, 0xef4444);
    }
  }
  // Eyes
  px(12, 8, 0xffffff); px(13, 8, 0xffffff);
  px(18, 8, 0xffffff); px(19, 8, 0xffffff);
  px(13, 8, 0x0f0f23); px(19, 8, 0x0f0f23);
  // Mouth
  [13,14,15,16,17,18].forEach(x => px(x, 12, 0x991b1b));
  px(14, 13, 0x991b1b); px(17, 13, 0x991b1b);
  // Bottom shadow
  [10,11,20,21].forEach(x => [18].forEach(y => px(x, y, 0xb91c1c)));
  // Feet
  [11,12,13].forEach(x => px(x, 18, 0x991b1b));
  [18,19,20].forEach(x => px(x, 18, 0x991b1b));
  graphics.generateTexture('enemy-normal', 32, 32);
  graphics.clear();

  // ===== Fast enemy - orange fox/bat =====
  // Ears
  [9,10].forEach(x => [4,5].forEach(y => px(x, y, 0xfb923c)));
  [21,22].forEach(x => [4,5].forEach(y => px(x, y, 0xfb923c)));
  // Head
  [10,11,12,13,14,15,16,17,18,19,20,21].forEach(x => [5,6,7].forEach(y => px(x, y, 0xf97316)));
  // Eyes (angry)
  [12,13].forEach(x => [6].forEach(y => px(x, y, 0xffffff)));
  [18,19].forEach(x => [6].forEach(y => px(x, y, 0xffffff)));
  px(13, 6, 0x0f0f23); px(19, 6, 0x0f0f23);
  // Body
  for (let y = 8; y <= 14; y++) {
    for (let x = 11; x <= 20; x++) {
      px(x, y, 0xf97316);
    }
  }
  // Wings
  [7,8,9].forEach(x => [8,9,10].forEach(y => px(x, y, 0xfb923c)));
  [22,23,24].forEach(x => [8,9,10].forEach(y => px(x, y, 0xfb923c)));
  [6,7].forEach(x => [9,10].forEach(y => px(x, y, 0xc2410c)));
  [24,25].forEach(x => [9,10].forEach(y => px(x, y, 0xc2410c)));
  // Tail
  [15,16].forEach(x => [15,16,17].forEach(y => px(x, y, 0xc2410c)));
  px(15, 18, 0xc2410c); px(16, 18, 0xc2410c);
  // Feet
  [12,13].forEach(x => [15,16].forEach(y => px(x, y, 0x9a3412)));
  [18,19].forEach(x => [15,16].forEach(y => px(x, y, 0x9a3412)));
  graphics.generateTexture('enemy-fast', 32, 32);
  graphics.clear();

  // ===== Tank enemy - purple golem =====
  // Head (wide)
  [10,11,12,13,14,15,16,17,18,19,20,21].forEach(x => [3,4,5].forEach(y => px(x, y, 0x7c3aed)));
  // Eyes (glowing)
  px(12, 4, 0xfbbf24); px(13, 4, 0xfbbf24);
  px(18, 4, 0xfbbf24); px(19, 4, 0xfbbf24);
  // Body (massive)
  for (let y = 6; y <= 18; y++) {
    for (let x = 8; x <= 23; x++) {
      px(x, y, 0x6d28d9);
    }
  }
  // Body plates
  [9,10,21,22].forEach(x => [6,7,8,9,10,11,12,13,14,15,16,17,18].forEach(y => px(x, y, 0x5b21b6)));
  [15,16].forEach(x => [6,7,8,9,10,11,12,13,14,15,16,17,18].forEach(y => px(x, y, 0x7c3aed)));
  // Belt
  [8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].forEach(x => px(x, 14, 0x4c1d95));
  // Arms (thick)
  [5,6,7].forEach(x => [8,9,10,11,12,13].forEach(y => px(x, y, 0x5b21b6)));
  [24,25,26].forEach(x => [8,9,10,11,12,13].forEach(y => px(x, y, 0x5b21b6)));
  [5,6,7].forEach(x => [14,15,16].forEach(y => px(x, y, 0x4c1d95)));
  [24,25,26].forEach(x => [14,15,16].forEach(y => px(x, y, 0x4c1d95)));
  // Fists
  [5,6,7].forEach(x => [17,18].forEach(y => px(x, y, 0x7c3aed)));
  [24,25,26].forEach(x => [17,18].forEach(y => px(x, y, 0x7c3aed)));
  // Legs
  [10,11,12].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x4c1d95)));
  [19,20,21].forEach(x => [19,20,21,22].forEach(y => px(x, y, 0x4c1d95)));
  // Feet
  [9,10,11,12,13].forEach(x => [23,24].forEach(y => px(x, y, 0x2e1065)));
  [18,19,20,21,22].forEach(x => [23,24].forEach(y => px(x, y, 0x2e1065)));
  graphics.generateTexture('enemy-tank', 32, 32);
  graphics.clear();

  // ===== Ranged enemy - cyan crystal snake =====
  // Head
  [13,14,15,16,17,18].forEach(x => [3,4,5].forEach(y => px(x, y, 0x06b6d4)));
  // Eyes
  px(14, 4, 0xffffff); px(17, 4, 0xffffff);
  px(14, 4, 0x0f0f23); px(17, 4, 0x0f0f23);
  // Fangs
  px(14, 6, 0xffffff); px(17, 6, 0xffffff);
  // Body (serpentine)
  for (let y = 6; y <= 14; y++) {
    const width = 8 + Math.floor((14 - y) * 0.5);
    const offset = 16 - Math.floor(width / 2);
    for (let x = offset; x < offset + width; x++) {
      px(x, y, y % 2 === 0 ? 0x0891b2 : 0x06b6d4);
    }
  }
  // Crystal on head
  px(15, 1, 0x67e8f9); px(16, 1, 0x67e8f9);
  px(15, 2, 0xa5f3fc); px(16, 2, 0xa5f3fc);
  // Tail
  [14,15,16].forEach(x => [15,16].forEach(y => px(x, y, 0x0e7490)));
  px(15, 17, 0x0e7490); px(16, 17, 0x0e7490);
  // Ranged indicator (eye glow)
  px(15, 10, 0x67e8f9); px(16, 10, 0x67e8f9);
  graphics.generateTexture('enemy-ranged', 32, 32);
  graphics.clear();

  // ===== Boss - large red demon =====
  // Horns
  [18,19].forEach(x => [1,2].forEach(y => px(x, y, 0x991b1b)));
  [30,31].forEach(x => [1,2].forEach(y => px(x, y, 0x991b1b)));
  [17,18].forEach(x => [0,1].forEach(y => px(x, y, 0xb91c1c)));
  [31,32].forEach(x => [0,1].forEach(y => px(x, y, 0xb91c1c)));
  // Head
  for (let y = 3; y <= 8; y++) {
    for (let x = 17; x <= 32; x++) {
      px(x, y, 0xdc2626);
    }
  }
  // Eyes (fiery)
  [20,21].forEach(x => [5,6].forEach(y => px(x, y, 0xfbbf24)));
  [27,28].forEach(x => [5,6].forEach(y => px(x, y, 0xfbbf24)));
  px(21, 5, 0x0f0f23); px(28, 5, 0x0f0f23);
  // Mouth
  [21,22,23,24,25,26,27,28].forEach(x => px(x, 8, 0x450a0a));
  [22,24,26].forEach(x => [9].forEach(y => px(x, y, 0xffffff))); // teeth
  // Body
  for (let y = 9; y <= 22; y++) {
    for (let x = 16; x <= 33; x++) {
      px(x, y, y < 16 ? 0xb91c1c : 0x991b1b);
    }
  }
  // Armor plates
  [17,18,31,32].forEach(x => [10,11,12,13,14,15,16,17,18,19,20,21,22].forEach(y => px(x, y, 0x7f1d1d)));
  // Belt
  [16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33].forEach(x => px(x, 16, 0x450a0a));
  // Crown
  [21,22,25,26,29,30].forEach(x => [9].forEach(y => px(x, y, 0xfbbf24)));
  [23,24,27,28].forEach(x => [8].forEach(y => px(x, y, 0xfbbf24)));
  // Arms
  [12,13,14].forEach(x => [11,12,13,14,15].forEach(y => px(x, y, 0x991b1b)));
  [35,36,37].forEach(x => [11,12,13,14,15].forEach(y => px(x, y, 0x991b1b)));
  // Claws
  [11,12,13].forEach(x => [16,17].forEach(y => px(x, y, 0x450a0a)));
  [36,37,38].forEach(x => [16,17].forEach(y => px(x, y, 0x450a0a)));
  // Legs
  [18,19,20].forEach(x => [23,24,25,26].forEach(y => px(x, y, 0x7f1d1d)));
  [29,30,31].forEach(x => [23,24,25,26].forEach(y => px(x, y, 0x7f1d1d)));
  // Feet
  [17,18,19,20,21].forEach(x => [27,28].forEach(y => px(x, y, 0x450a0a)));
  [28,29,30,31,32].forEach(x => [27,28].forEach(y => px(x, y, 0x450a0a)));
  graphics.generateTexture('enemy-boss', 48, 48);
  graphics.clear();
}

function createPickupSprites(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };

  // HP pickup - heart shape
  [2,3,5,6].forEach(x => [2].forEach(y => px(x, y, 0xdc2626)));
  [1,2,3,4,5,6,7].forEach(x => [3].forEach(y => px(x, y, 0xef4444)));
  [1,2,3,4,5,6,7].forEach(x => [4,5].forEach(y => px(x, y, 0xdc2626)));
  [2,3,4,5,6].forEach(x => [6].forEach(y => px(x, y, 0xb91c1c)));
  [3,4,5].forEach(x => [7].forEach(y => px(x, y, 0x991b1b)));
  px(2, 3, 0xfca5a5); // highlight
  graphics.generateTexture('pickup-hp', 16, 16);
  graphics.clear();

  // XP/star pickup
  px(7, 1, 0xfbbf24); px(8, 1, 0xfbbf24);
  [6,7,8,9].forEach(x => [2,3].forEach(y => px(x, y, 0xfbbf24)));
  [2,3,4,5,6,7,8,9,10,11,12].forEach(x => [4,5,6,7].forEach(y => px(x, y, 0xf59e0b)));
  [3,4,5,6,7,8,9,10].forEach(x => [8,9].forEach(y => px(x, y, 0xd97706)));
  [4,5,6,7,8,9].forEach(x => [10,11].forEach(y => px(x, y, 0xb45309)));
  [5,6,7,8].forEach(x => [12].forEach(y => px(x, y, 0x92400e)));
  px(5, 4, 0xfef3c7); // highlight
  graphics.generateTexture('pickup-xp', 16, 16);
  graphics.clear();

  // Magnet pickup
  [3,4,5,6,7,8].forEach(x => [2].forEach(y => px(x, y, 0xef4444)));
  [2,3].forEach(x => [3,4,5,6,7].forEach(y => px(x, y, 0xef4444)));
  [8,9].forEach(x => [3,4,5,6,7].forEach(y => px(x, y, 0x3b82f6)));
  [3,4,5,6,7,8].forEach(x => [8].forEach(y => px(x, y, 0x1e40af)));
  [4,5,6,7].forEach(x => [3,4,5,6].forEach(y => px(x, y, 0xd4d4d8)));
  px(5, 3, 0xffffff); // highlight
  graphics.generateTexture('pickup-magnet', 16, 16);
  graphics.clear();

  // Shield pickup
  [3,4,5,6,7,8].forEach(x => [2,3].forEach(y => px(x, y, 0x06b6d4)));
  [2,3,4,5,6,7,8,9].forEach(x => [4,5,6,7].forEach(y => px(x, y, 0x0891b2)));
  [3,4,5,6,7,8].forEach(x => [8,9].forEach(y => px(x, y, 0x0e7490)));
  [4,5,6,7].forEach(x => [10,11].forEach(y => px(x, y, 0x155e75)));
  px(5, 4, 0x67e8f9); // highlight
  px(6, 5, 0xa5f3fc);
  graphics.generateTexture('pickup-shield', 16, 16);
  graphics.clear();
}

function createEnvironmentObjects(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };

  // Crate - detailed wooden box with planks and nails
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      px(x, y, 0xa0522d);
    }
  }
  // Planks
  for (let y = 0; y < 32; y++) {
    px(0, y, 0x8b4513); px(31, y, 0x8b4513);
  }
  for (let x = 0; x < 32; x++) {
    px(x, 0, 0x8b4513); px(x, 31, 0x8b4513);
  }
  // Cross planks
  for (let i = 1; i < 31; i++) {
    px(i, 15, 0x8b4513); px(i, 16, 0x8b4513);
    px(15, i, 0x8b4513); px(16, i, 0x8b4513);
  }
  // Nails
  [2,29].forEach(x => [2,29].forEach(y => px(x, y, 0xd4d4d8)));
  // Wood grain
  [4,8,12,20,24,28].forEach(x => [2,6,10,20,24,28].forEach(y => px(x, y, 0x8b4513)));
  // Highlight
  [2,3,4,5].forEach(x => px(x, 1, 0xc2956a));
  graphics.generateTexture('crate', 32, 32);
  graphics.clear();

  // Tree - detailed bush with trunk and leaves
  // Trunk
  [13,14,15,16,17,18].forEach(x => [20,21,22,23,24,25,26,27,28,29,30,31].forEach(y => px(x, y, 0x654321)));
  [14,15,16,17].forEach(x => [20,21,22,23,24,25,26,27,28,29,30,31].forEach(y => px(x, y, 0x5a3a1a)));
  // Trunk detail
  px(15, 22, 0x4a2a10); px(16, 25, 0x4a2a10); px(17, 28, 0x4a2a10);
  // Leaves (layered circles)
  for (let y = 0; y < 22; y++) {
    for (let x = 2; x < 30; x++) {
      const dx = x - 16, dy = y - 10;
      if (dx * dx + dy * dy < 120) px(x, y, 0x228b22);
      if (dx * dx + dy * dy < 80) px(x, y, 0x2d8b2d);
      if (dx * dx + dy * dy < 40) px(x, y, 0x1a6b1a);
    }
  }
  // Leaf highlights
  [8,10,12,20,22,24].forEach(x => [4,6,8].forEach(y => px(x, y, 0x32cd32)));
  px(10, 5, 0x32cd32); px(22, 7, 0x32cd32);
  graphics.generateTexture('tree', 32, 32);
  graphics.clear();

  // Rock - detailed stone with cracks
  for (let y = 6; y < 32; y++) {
    for (let x = 2; x < 30; x++) {
      const dx = x - 16, dy = y - 18;
      if (dx * dx / 200 + dy * dy / 196 < 1) {
        px(x, y, 0x808080);
      }
    }
  }
  // Lighter top
  for (let y = 6; y < 16; y++) {
    for (let x = 4; x < 28; x++) {
      const dx = x - 16, dy = y - 12;
      if (dx * dx / 150 + dy * dy / 50 < 1) {
        px(x, y, 0x909090);
      }
    }
  }
  // Cracks
  [10,11].forEach(x => [14,15,16,17,18].forEach(y => px(x, y, 0x606060)));
  [20,21].forEach(x => [12,13,14,15].forEach(y => px(x, y, 0x606060)));
  // Highlight
  px(10, 8, 0xa0a0a0); px(11, 9, 0xa0a0a0); px(12, 8, 0xa0a0a0);
  // Shadow
  for (let x = 4; x < 28; x++) {
    px(x, 30, 0x505050); px(x, 31, 0x404040);
  }
  graphics.generateTexture('rock', 32, 32);
  graphics.clear();
}

function createTileSprites(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  graphics.fillStyle(0x22c55e, 1);
  graphics.fillRect(0, 0, 32, 32);
  graphics.fillStyle(0x16a34a, 1);
  graphics.fillRect(0, 0, 32, 2);
  graphics.fillRect(0, 30, 32, 2);
  graphics.fillRect(0, 0, 2, 32);
  graphics.fillRect(30, 0, 2, 32);
  graphics.generateTexture('ground', 32, 32);
  graphics.clear();

  graphics.fillStyle(0x78716c, 1);
  graphics.fillRect(0, 0, 32, 32);
  graphics.fillStyle(0x57534e, 1);
  graphics.fillRect(0, 0, 32, 2);
  graphics.fillRect(0, 30, 32, 2);
  graphics.fillRect(0, 0, 2, 32);
  graphics.fillRect(30, 0, 2, 32);
  graphics.fillStyle(0xa8a29e, 1);
  graphics.fillRect(4, 4, 10, 10);
  graphics.fillRect(18, 4, 10, 10);
  graphics.fillRect(4, 18, 10, 10);
  graphics.fillRect(18, 18, 10, 10);
  graphics.generateTexture('wall', 32, 32);
  graphics.clear();

  graphics.fillStyle(0x1e293b, 1);
  graphics.fillRect(0, 0, 800, 600);
  graphics.generateTexture('background', 800, 600);
  graphics.clear();
}

function createVfxTextures(graphics: Phaser.GameObjects.Graphics, scene: Phaser.Scene): void {
  const px = (x: number, y: number, c: number) => {
    graphics.fillStyle(c, 1);
    graphics.fillRect(x, y, 1, 1);
  };

  // VFX: Slash arc (warrior) - white/silver crescent
  graphics.lineStyle(2, 0xffffff);
  graphics.beginPath();
  graphics.arc(16, 16, 14, -0.8, 0.8, false);
  graphics.strokePath();
  graphics.lineStyle(2, 0xe4e4e7);
  graphics.beginPath();
  graphics.arc(16, 16, 12, -0.6, 0.6, false);
  graphics.strokePath();
  graphics.lineStyle(1, 0xfbbf24);
  graphics.beginPath();
  graphics.arc(16, 16, 10, -0.4, 0.4, false);
  graphics.strokePath();
  graphics.generateTexture('vfx-slash', 32, 32);
  graphics.clear();

  // VFX: Kunai / throwing dagger (rogue) - sharp triangular shape
  [15,16].forEach(x => [2].forEach(y => px(x, y, 0xfbbf24)));
  [14,15,16,17].forEach(x => [3,4].forEach(y => px(x, y, 0xd4d4d8)));
  [13,14,15,16,17,18].forEach(x => [5,6,7,8].forEach(y => px(x, y, 0xa1a1aa)));
  [14,15,16,17].forEach(x => [9,10,11].forEach(y => px(x, y, 0x71717a)));
  [15,16].forEach(x => [12,13,14].forEach(y => px(x, y, 0x52525b)));
  px(15, 15, 0xffffff); px(16, 15, 0xffffff); // highlight
  graphics.generateTexture('vfx-kunai', 32, 32);
  graphics.clear();

  // VFX: Magic orb (mage) - glowing blue sphere
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const dx = x - 7.5, dy = y - 7.5;
      if (dx * dx + dy * dy < 64) px(x, y, 0x3b82f6);
      if (dx * dx + dy * dy < 40) px(x, y, 0x60a5fa);
      if (dx * dx + dy * dy < 20) px(x, y, 0x93c5fd);
      if (dx * dx + dy * dy < 8) px(x, y, 0xffffff);
    }
  }
  // Outer glow
  px(0, 7, 0x3b82f6); px(15, 7, 0x3b82f6);
  px(7, 0, 0x3b82f6); px(7, 15, 0x3b82f6);
  graphics.generateTexture('vfx-magic-orb', 16, 16);
  graphics.clear();

  // VFX: Mine glow (tank) - pulsing circle
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const dx = x - 16, dy = y - 16;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 14 && dist > 10) px(x, y, 0xef4444);
      if (dist < 10 && dist > 6) px(x, y, 0xdc2626);
      if (dist <= 6) px(x, y, 0xb91c1c);
    }
  }
  px(16, 10, 0xfbbf24); px(16, 22, 0xfbbf24);
  px(10, 16, 0xfbbf24); px(22, 16, 0xfbbf24);
  graphics.generateTexture('vfx-mine-glow', 32, 32);
  graphics.clear();

  // VFX: Foot dust puff (small)
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const dx = x - 3.5, dy = y - 3.5;
      if (dx * dx + dy * dy < 14) px(x, y, 0xd4d4d8);
      if (dx * dx + dy * dy < 8) px(x, y, 0xe4e4e7);
    }
  }
  graphics.generateTexture('vfx-dust', 8, 8);
  graphics.clear();

  // VFX: Shield glow (aura ring)
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const dx = x - 16, dy = y - 16;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 15 && dist > 12) px(x, y, 0x60a5fa);
      if (dist < 13 && dist > 11) px(x, y, 0x93c5fd);
    }
  }
  graphics.generateTexture('vfx-shield-aura', 32, 32);
  graphics.clear();

  // VFX: Chain lightning segment (mage)
  [3,4,5].forEach(x => px(x, 7, 0x60a5fa));
  [4,5,6].forEach(x => px(x, 6, 0x93c5fd));
  [5,6,7].forEach(x => px(x, 5, 0x60a5fa));
  [6,7,8].forEach(x => px(x, 6, 0x3b82f6));
  [7,8,9].forEach(x => px(x, 7, 0x60a5fa));
  [8,9,10].forEach(x => px(x, 8, 0x93c5fd));
  [9,10,11].forEach(x => px(x, 7, 0x3b82f6));
  [10,11,12].forEach(x => px(x, 6, 0x60a5fa));
  px(5, 7, 0xffffff); px(8, 6, 0xffffff); px(11, 7, 0xffffff);
  graphics.generateTexture('vfx-chain-lightning', 16, 16);
  graphics.clear();

  // VFX: Piercing trail (warrior) - golden line
  [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].forEach(x => {
    px(x, 7, 0xfbbf24);
    px(x, 8, 0xf59e0b);
  });
  px(0, 7, 0xffffff); px(1, 8, 0xffffff);
  graphics.generateTexture('vfx-pierce-trail', 16, 16);
  graphics.clear();

  // ===== WEATHER TEXTURES =====

  // Rain: elongated drop (4x12)
  for (let y = 0; y < 12; y++) {
    const alpha = y < 3 ? y / 3 : y > 9 ? (12 - y) / 3 : 1;
    const c = Math.round(0x88 * alpha);
    const color = (c << 16) | (c << 8) | (0x99 + Math.round(0x66 * alpha));
    px(1, y, color);
    if (y > 1 && y < 10) px(2, y, Math.round(color * 0.7));
  }
  px(1, 0, 0xaaccff);
  px(1, 1, 0x99bbee);
  graphics.generateTexture('weather-raindrop', 4, 12);
  graphics.clear();

  // Rain: splash ripple (16x4)
  graphics.lineStyle(1, 0x88aadd, 0.6);
  graphics.beginPath();
  graphics.arc(8, 2, 6, Math.PI, 0, false);
  graphics.strokePath();
  graphics.lineStyle(1, 0x88aadd, 0.3);
  graphics.beginPath();
  graphics.arc(8, 2, 4, Math.PI, 0, false);
  graphics.strokePath();
  graphics.generateTexture('weather-rain-splash', 16, 4);
  graphics.clear();

  // Snow: 6-pointed crystal (8x8)
  px(3, 0, 0xffffff); px(4, 0, 0xffffff);
  px(3, 7, 0xffffff); px(4, 7, 0xffffff);
  px(0, 3, 0xffffff); px(0, 4, 0xffffff);
  px(7, 3, 0xffffff); px(7, 4, 0xffffff);
  px(1, 1, 0xeeeeff); px(6, 1, 0xeeeeff);
  px(1, 6, 0xeeeeff); px(6, 6, 0xeeeeff);
  px(3, 3, 0xffffff); px(4, 3, 0xffffff);
  px(3, 4, 0xffffff); px(4, 4, 0xffffff);
  px(2, 2, 0xddddff); px(5, 2, 0xddddff);
  px(2, 5, 0xddddff); px(5, 5, 0xddddff);
  graphics.generateTexture('weather-snowflake', 8, 8);
  graphics.clear();

  // Snow: soft dot variant (4x4)
  px(1, 0, 0xeeeeff); px(2, 0, 0xeeeeff);
  px(0, 1, 0xeeeeff); px(1, 1, 0xffffff); px(2, 1, 0xffffff); px(3, 1, 0xeeeeff);
  px(0, 2, 0xeeeeff); px(1, 2, 0xffffff); px(2, 2, 0xffffff); px(3, 2, 0xeeeeff);
  px(1, 3, 0xeeeeff); px(2, 3, 0xeeeeff);
  graphics.generateTexture('weather-snowdot', 4, 4);
  graphics.clear();

  // Snow: accumulated ground patch (32x6)
  for (let x = 0; x < 32; x++) {
    const h = 2 + Math.round(Math.sin(x * 0.8) * 1.5 + Math.cos(x * 1.3) * 1);
    for (let y = 0; y < h; y++) {
      const bright = y === 0 ? 0xffffff : y < h - 1 ? 0xe8e8ff : 0xd0d0e8;
      px(x, 5 - y, bright);
    }
  }
  graphics.generateTexture('weather-snow-ground', 32, 6);
  graphics.clear();

  // Storm: wind streak (24x2)
  for (let x = 0; x < 24; x++) {
    const a = x < 4 ? x / 4 : x > 20 ? (24 - x) / 4 : 1;
    const c = Math.round(0x66 * a);
    px(x, 0, (c << 16) | ((c + 0x22) << 8) | 0x88);
    px(x, 1, Math.round(((c - 0x11) << 16) | ((c + 0x11) << 8) | 0x66));
  }
  graphics.generateTexture('weather-windstreak', 24, 2);
  graphics.clear();
}

export default createPixelArtTextures;
