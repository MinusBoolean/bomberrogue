import Phaser from 'phaser';

export function preloadAssets(scene: Phaser.Scene): void {
  scene.load.on('loaderror', (file: Phaser.Loader.File) => {
    console.warn('Asset load failed:', file.key, file.url);
  });

  loadPlayerAssets(scene);
  loadEnemyAssets(scene);
  loadWeaponAssets(scene);
  loadTileAssets(scene);
  loadParticleAssets(scene);
  loadUIAssets(scene);
  loadAudioAssets(scene);
}

function loadPlayerAssets(scene: Phaser.Scene): void {
  for (let i = 0; i < 16; i++) {
    const num = i.toString().padStart(4, '0');
    scene.load.image(`player-tile_${num}`, `assets/sprites/player/tile_${num}.png`);
  }
}

function loadEnemyAssets(scene: Phaser.Scene): void {
  for (let i = 0; i < 16; i++) {
    const num = i.toString().padStart(4, '0');
    scene.load.image(`enemy-tile_${num}`, `assets/sprites/enemies/tile_${num}.png`);
  }
}

function loadWeaponAssets(scene: Phaser.Scene): void {
  for (let i = 0; i < 40; i++) {
    const num = i.toString().padStart(4, '0');
    scene.load.image(`weapon-${num}`, `assets/sprites/weapons/tile_${num}.png`);
  }
}

function loadTileAssets(scene: Phaser.Scene): void {
  for (let i = 0; i < 50; i++) {
    const num = i.toString().padStart(4, '0');
    scene.load.image(`tile-${num}`, `assets/tiles/tile_${num}.png`);
  }
}

function loadParticleAssets(scene: Phaser.Scene): void {
  const particleFiles = [
    'circle_01', 'circle_02', 'circle_03', 'circle_04', 'circle_05',
    'dirt_01', 'dirt_02', 'dirt_03',
    'fire_01', 'fire_02',
    'flame_01', 'flame_02', 'flame_03', 'flame_04', 'flame_05', 'flame_06',
    'flare_01',
    'light_01', 'light_02', 'light_03',
    'magic_01', 'magic_02', 'magic_03', 'magic_04', 'magic_05',
    'muzzle_01', 'muzzle_02', 'muzzle_03', 'muzzle_04', 'muzzle_05',
    'smoke_01', 'smoke_02', 'smoke_03', 'smoke_04', 'smoke_05',
    'smoke_06', 'smoke_07', 'smoke_08', 'smoke_09', 'smoke_10',
    'spark_01', 'spark_02', 'spark_03', 'spark_04', 'spark_05',
    'spark_06', 'spark_07',
    'star_01', 'star_02', 'star_03', 'star_04', 'star_05',
    'star_06', 'star_07', 'star_08', 'star_09',
    'slash_01', 'slash_02', 'slash_03', 'slash_04',
    'scorch_01', 'scorch_02', 'scorch_03',
    'symbol_01', 'symbol_02',
    'trace_01', 'trace_02', 'trace_03', 'trace_04',
    'trace_05', 'trace_06', 'trace_07',
    'twirl_01', 'twirl_02', 'twirl_03',
    'window_01', 'window_02', 'window_03', 'window_04'
  ];

  for (const name of particleFiles) {
    scene.load.image(name, `assets/sprites/particles/${name}.png`);
  }
}

function loadUIAssets(scene: Phaser.Scene): void {
  for (let i = 0; i < 30; i++) {
    const num = i.toString().padStart(4, '0');
    scene.load.image(`ui-${num}`, `assets/sprites/ui/tile_${num}.png`);
  }
}

function loadAudioAssets(scene: Phaser.Scene): void {
  scene.load.audio('sfx-explosion', 'assets/audio/sfx/impactPlate_heavy_000.ogg');
  scene.load.audio('sfx-hit', 'assets/audio/sfx/impactWood_medium_000.ogg');
  scene.load.audio('sfx-enemy-die', 'assets/audio/sfx/impactMetal_heavy_000.ogg');
  scene.load.audio('sfx-player-hit', 'assets/audio/sfx/impactPunch_medium_000.ogg');
  scene.load.audio('sfx-pickup', 'assets/audio/sfx/metalClick.ogg');
  scene.load.audio('sfx-upgrade', 'assets/audio/sfx/switch3.ogg');
  scene.load.audio('sfx-wave-start', 'assets/audio/sfx/switch1.ogg');
  scene.load.audio('sfx-wave-end', 'assets/audio/sfx/switch5.ogg');
  scene.load.audio('sfx-button-click', 'assets/audio/sfx/click1.ogg');
  scene.load.audio('sfx-bomb-place', 'assets/audio/sfx/impactPlate_medium_000.ogg');
  scene.load.audio('music-jingle-win', 'assets/audio/music/jingles_STEEL01.ogg');
  scene.load.audio('music-jingle-lose', 'assets/audio/music/jingles_STEEL02.ogg');
  scene.load.audio('music-jingle-levelup', 'assets/audio/music/jingles_PIZZI01.ogg');
}

export default preloadAssets;
