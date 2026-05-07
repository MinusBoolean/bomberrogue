import Phaser from 'phaser';
import { Player } from './entities/player';
import { Enemy, EnemyType } from './entities/enemy';
import { preloadAssets } from './assets/asset-loader';
import { createPixelArtTextures } from './assets/pixel-art';
import { GameSettings, loadSettings } from './scenes/MenuScene';
import { CharacterType, getCharacterDef } from './characters';
import { SaveSlot, getSaves, saveToSlot, deleteSlot, saveSlotRaw, getSlotRaw, deleteSlotRaw, getMaxSlots } from './save-manager';

interface UpgradeOption {
  id: string;
  name: string;
  desc: string;
}

type WeatherType = 'clear' | 'rain' | 'fog' | 'snow' | 'storm';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies!: Enemy[];
  private pickups!: Phaser.Physics.Arcade.Image[];

  private wave: number = 1;
  private waveTimer: number = 0;
  private waveDuration: number = 60000;
  private enemiesKilled: number = 0;
  private isPaused: boolean = false;
  private isUpgradeMenuOpen: boolean = false;
  private waveEnded: boolean = false;
  private waveText!: Phaser.GameObjects.Text;
  private killsText!: Phaser.GameObjects.Text;
  private hpBar!: Phaser.GameObjects.Rectangle;
  private hpBarBg!: Phaser.GameObjects.Rectangle;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private envObjects!: Phaser.Physics.Arcade.StaticGroup;
  private menuObjects: Phaser.GameObjects.GameObject[] = [];
  private menuBlocker!: Phaser.GameObjects.Rectangle;

  private weather: WeatherType = 'clear';
  private weatherParticles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rainDrops!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rainDropsFar!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rainSplashes!: Phaser.GameObjects.Particles.ParticleEmitter;
  private snowFlakes!: Phaser.GameObjects.Particles.ParticleEmitter;
  private snowGround!: Phaser.GameObjects.Particles.ParticleEmitter;
  private stormWind!: Phaser.GameObjects.Particles.ParticleEmitter;
  private groundTiles!: Phaser.GameObjects.Image[];
  private saveKey: string = 'bomberrogue_save';
  private settings: GameSettings;
  private sfxExplosion!: Phaser.Sound.BaseSound;
  private sfxHit!: Phaser.Sound.BaseSound;
  private sfxEnemyDie!: Phaser.Sound.BaseSound;
  private sfxPlayerHit!: Phaser.Sound.BaseSound;
  private sfxPickup!: Phaser.Sound.BaseSound;
  private sfxUpgrade!: Phaser.Sound.BaseSound;
  private activeSlot: number = -1;
  private isGamePaused: boolean = false;
  private pauseMenuObjects: Phaser.GameObjects.GameObject[] = [];
  private saveMenuObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: 'GameScene' });
    this.settings = loadSettings();
  }

  init(data: { settings?: GameSettings; loadSave?: boolean; slotId?: number }): void {
    if (data.settings) {
      this.settings = data.settings;
    }
    if (data.slotId !== undefined) {
      this.activeSlot = data.slotId;
    }
  }

  preload(): void {
    preloadAssets(this);
    createPixelArtTextures(this);
  }

  create(): void {
    this.setupBackground();
    this.setupAudio();

    const charDef = getCharacterDef(this.settings.selectedCharacter);
    this.player = new Player(this, { attackStyle: charDef.attackStyle });
    this.player.setCharacter(this.settings.selectedCharacter);

    this.enemies = [];
    this.pickups = [];

    this.createWalls();
    this.createEnvironmentObjects();
    this.setupCollisions();
    this.setupUI();
    this.randomizeWeather();
    this.spawnWave();

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1600, 1200);
    this.physics.world.setBounds(0, 0, 1600, 1200);

    this.loadGame();
  }

  private setupBackground(): void {
    this.cameras.main.setBackgroundColor(0x1e293b);
    this.groundTiles = [];
    for (let x = 0; x < 1600; x += 32) {
      for (let y = 0; y < 1200; y += 32) {
        const tileIdx = Phaser.Math.Between(0, 3);
        const num = tileIdx.toString().padStart(4, '0');
        const tile = this.add.image(x + 16, y + 16, `tile-${num}`).setDepth(0);
        tile.setScale(1.2);
        tile.setAlpha(0.5);
        this.groundTiles.push(tile);
      }
    }
  }

  private setupAudio(): void {
    this.sfxExplosion = this.sound.add('sfx-explosion', { volume: this.settings.sfxVolume });
    this.sfxHit = this.sound.add('sfx-hit', { volume: this.settings.sfxVolume * 0.75 });
    this.sfxEnemyDie = this.sound.add('sfx-enemy-die', { volume: this.settings.sfxVolume * 0.75 });
    this.sfxPlayerHit = this.sound.add('sfx-player-hit', { volume: this.settings.sfxVolume });
    this.sfxPickup = this.sound.add('sfx-pickup', { volume: this.settings.sfxVolume * 0.75 });
    this.sfxUpgrade = this.sound.add('sfx-upgrade', { volume: this.settings.sfxVolume });
  }

  // ===== WEATHER =====

  private setupWeather(): void {
    // Fog layer
    this.weatherParticles = this.add.particles(0, 0, 'smoke_01', {
      x: { min: 0, max: 1600 }, y: -10, lifespan: 4000,
      speedY: { min: 200, max: 400 }, speedX: { min: -20, max: 20 },
      scale: { start: 0.3, end: 0.1 }, alpha: { start: 0.5, end: 0 },
      quantity: 0, emitting: false
    }).setDepth(50).setScrollFactor(0);

    // Rain: foreground drops (larger, faster)
    this.rainDrops = this.add.particles(0, 0, 'weather-raindrop', {
      x: { min: 0, max: 1600 }, y: -20, lifespan: 800,
      speedY: { min: 800, max: 1100 }, speedX: { min: -80, max: -30 },
      scale: { start: 1.0, end: 0.8 }, alpha: { start: 0.7, end: 0.2 },
      quantity: 0, emitting: false
    }).setDepth(52).setScrollFactor(0);

    // Rain: background drops (smaller, slower, lighter)
    this.rainDropsFar = this.add.particles(0, 0, 'weather-raindrop', {
      x: { min: 0, max: 1600 }, y: -20, lifespan: 1200,
      speedY: { min: 400, max: 600 }, speedX: { min: -40, max: -15 },
      scale: { start: 0.5, end: 0.3 }, alpha: { start: 0.35, end: 0.1 },
      quantity: 0, emitting: false
    }).setDepth(48).setScrollFactor(0);

    // Rain: splashes on ground
    this.rainSplashes = this.add.particles(0, 0, 'weather-rain-splash', {
      x: { min: 0, max: 1600 }, y: { min: 200, max: 600 },
      scale: { start: 0.6, end: 0.2 }, alpha: { start: 0.5, end: 0 },
      lifespan: 300,
      quantity: 0, emitting: false
    }).setDepth(49).setScrollFactor(0);

    // Snow: large slow flakes
    this.snowFlakes = this.add.particles(0, 0, 'weather-snowflake', {
      x: { min: 0, max: 1600 }, y: -10, lifespan: 8000,
      speedY: { min: 15, max: 40 }, speedX: { min: -15, max: 15 },
      rotate: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0.5 }, alpha: { start: 0.9, end: 0.3 },
      quantity: 0, emitting: false
    }).setDepth(52).setScrollFactor(0);

    // Snow: small dot variants
    this.snowGround = this.add.particles(0, 0, 'weather-snowdot', {
      x: { min: 0, max: 1600 }, y: -10, lifespan: 10000,
      speedY: { min: 8, max: 25 }, speedX: { min: -10, max: 10 },
      scale: { start: 0.6, end: 0.3 }, alpha: { start: 0.7, end: 0.2 },
      quantity: 0, emitting: false
    }).setDepth(51).setScrollFactor(0);

    // Storm: wind streaks
    this.stormWind = this.add.particles(0, 0, 'weather-windstreak', {
      x: { min: 0, max: 800 }, y: { min: 0, max: 600 },
      speedX: { min: 300, max: 600 }, speedY: { min: 50, max: 150 },
      lifespan: 800,
      scale: { start: 0.8, end: 0.3 }, alpha: { start: 0.3, end: 0 },
      quantity: 0, emitting: false
    }).setDepth(53).setScrollFactor(0);
  }

  private randomizeWeather(): void {
    this.setupWeather();
    const weathers: WeatherType[] = ['clear', 'rain', 'fog', 'snow', 'storm'];
    this.setWeather(weathers[Phaser.Math.Between(0, weathers.length - 1)]);
  }

  private setWeather(type: WeatherType): void {
    this.weather = type;
    this.weatherParticles.stop();
    this.rainDrops.stop();
    this.rainDropsFar.stop();
    this.rainSplashes.stop();
    this.snowFlakes.stop();
    this.snowGround.stop();
    this.stormWind.stop();

    switch (type) {
      case 'clear':
        this.cameras.main.setBackgroundColor(0x2d2d2d);
        break;
      case 'rain':
        this.rainDrops.setConfig({
          x: { min: 0, max: 1600 }, y: -20, lifespan: 800,
          speedY: { min: 800, max: 1100 }, speedX: { min: -80, max: -30 },
          scale: { start: 1.0, end: 0.8 }, alpha: { start: 0.7, end: 0.2 },
          quantity: 4, frequency: 16, emitting: true
        });
        this.rainDropsFar.setConfig({
          x: { min: 0, max: 1600 }, y: -20, lifespan: 1200,
          speedY: { min: 400, max: 600 }, speedX: { min: -40, max: -15 },
          scale: { start: 0.5, end: 0.3 }, alpha: { start: 0.35, end: 0.1 },
          quantity: 2, frequency: 24, emitting: true
        });
        this.rainSplashes.setConfig({
          x: { min: 0, max: 1600 }, y: { min: 200, max: 600 },
          scale: { start: 0.6, end: 0.2 }, alpha: { start: 0.5, end: 0 },
          lifespan: 300,
          quantity: 1, frequency: 60, emitting: true
        });
        this.cameras.main.setBackgroundColor(0x1a1a2e);
        this.createRainPuddles();
        break;
      case 'fog':
        this.weatherParticles.setConfig({
          x: { min: 0, max: 1600 }, y: { min: 0, max: 1200 }, lifespan: 6000,
          speedX: { min: -8, max: 8 }, speedY: { min: -3, max: 3 },
          scale: { start: 1.5, end: 2.5 }, alpha: { start: 0.12, end: 0 },
          quantity: 1, frequency: 250, emitting: true
        });
        this.weatherParticles.setTexture('smoke_05');
        this.cameras.main.setBackgroundColor(0x374151);
        break;
      case 'snow':
        this.snowFlakes.setConfig({
          x: { min: 0, max: 1600 }, y: -10, lifespan: 8000,
          speedY: { min: 15, max: 40 }, speedX: { min: -15, max: 15 },
          rotate: { min: 0, max: 360 },
          scale: { start: 0.8, end: 0.5 }, alpha: { start: 0.9, end: 0.3 },
          quantity: 1, frequency: 120, emitting: true
        });
        this.snowGround.setConfig({
          x: { min: 0, max: 1600 }, y: -10, lifespan: 10000,
          speedY: { min: 8, max: 25 }, speedX: { min: -10, max: 10 },
          scale: { start: 0.6, end: 0.3 }, alpha: { start: 0.7, end: 0.2 },
          quantity: 2, frequency: 80, emitting: true
        });
        this.cameras.main.setBackgroundColor(0x2d3748);
        break;
      case 'storm':
        this.rainDrops.setConfig({
          x: { min: 0, max: 1600 }, y: -20, lifespan: 500,
          speedY: { min: 1200, max: 1600 }, speedX: { min: -150, max: -80 },
          scale: { start: 1.2, end: 0.9 }, alpha: { start: 0.8, end: 0.2 },
          quantity: 8, frequency: 8, emitting: true
        });
        this.rainDropsFar.setConfig({
          x: { min: 0, max: 1600 }, y: -20, lifespan: 800,
          speedY: { min: 600, max: 900 }, speedX: { min: -80, max: -40 },
          scale: { start: 0.6, end: 0.3 }, alpha: { start: 0.4, end: 0.1 },
          quantity: 4, frequency: 14, emitting: true
        });
        this.rainSplashes.setConfig({
          x: { min: 0, max: 1600 }, y: { min: 200, max: 600 },
          scale: { start: 0.8, end: 0.3 }, alpha: { start: 0.6, end: 0 },
          lifespan: 250,
          quantity: 3, frequency: 30, emitting: true
        });
        this.stormWind.setConfig({
          x: { min: 0, max: 800 }, y: { min: 0, max: 600 },
          speedX: { min: 300, max: 600 }, speedY: { min: 50, max: 150 },
          lifespan: 800,
          scale: { start: 0.8, end: 0.3 }, alpha: { start: 0.3, end: 0 },
          quantity: 1, frequency: 200, emitting: true
        });
        this.cameras.main.setBackgroundColor(0x0f0f1a);
        this.createStormLightning();
        break;
    }
  }

  private createRainPuddles(): void {
    for (let i = 0; i < 8; i++) {
      const x = Phaser.Math.Between(100, 1500);
      const y = Phaser.Math.Between(100, 1100);
      const puddle = this.add.image(x, y, 'circle_01')
        .setScale(0.4).setAlpha(0.2).setTint(0x4466aa).setDepth(1);
      this.tweens.add({
        targets: puddle,
        alpha: { from: 0.2, to: 0.35 },
        duration: 1500 + Math.random() * 1000,
        yoyo: true, repeat: -1
      });
    }
  }

  private createStormLightning(): void {
    this.time.addEvent({
      delay: Phaser.Math.Between(4000, 10000),
      loop: true,
      callback: () => {
        if (this.weather !== 'storm' || this.isPaused) return;
        const flash = this.add.rectangle(400, 300, 800, 600, 0xffffff, 0.15)
          .setScrollFactor(0).setDepth(55);
        this.tweens.add({
          targets: flash,
          alpha: 0,
          duration: 150,
          onComplete: () => flash.destroy()
        });
        this.cameras.main.shake(100, 0.003);
      }
    });
  }

  // ===== MAP =====

  private createWalls(): void {
    this.walls = this.physics.add.staticGroup();

    const wallTiles = ['wall', 'wall', 'wall', 'wall'];

    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(1, 49) * 32;
      const y = Phaser.Math.Between(1, 37) * 32;
      if (Phaser.Math.Distance.Between(x, y, 800, 600) > 120) {
        const tileKey = wallTiles[Phaser.Math.Between(0, 3)];
        this.walls.create(x, y, tileKey);
      }
    }

    for (let i = 0; i < 10; i++) {
      const x = Phaser.Math.Between(3, 47) * 32;
      const y = Phaser.Math.Between(3, 35) * 32;
      if (Phaser.Math.Distance.Between(x, y, 800, 600) > 150) {
        this.add.image(x + 16, y + 16, `ui-${Phaser.Math.Between(0, 10)}`)
          .setScale(0.6).setAlpha(0.4).setDepth(1);
      }
    }
  }

  private createEnvironmentObjects(): void {
    this.envObjects = this.physics.add.staticGroup();
    const envTypes = ['crate', 'tree', 'rock'];
    const envCount = 20 + this.wave * 3;

    for (let i = 0; i < envCount; i++) {
      const x = Phaser.Math.Between(3, 47) * 32;
      const y = Phaser.Math.Between(3, 35) * 32;
      if (Phaser.Math.Distance.Between(x, y, 800, 600) > 100) {
        const type = envTypes[Phaser.Math.Between(0, envTypes.length - 1)];
        const obj = this.envObjects.create(x, y, type);
        obj.setData('hp', type === 'crate' ? 30 : type === 'rock' ? 50 : 100);
        obj.setData('type', type);
        obj.setDepth(5);
        if (type === 'tree') obj.setScale(1.3);
      }
    }
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.envObjects);
    this.physics.add.collider(this.player, this.walls);
  }

  private checkCollisions(): void {
    for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
      const enemy = this.enemies[ei];
      if (!enemy.active) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y) < 28) {
        this.onEnemyHitPlayer(enemy);
      }
    }

    for (let pi = this.pickups.length - 1; pi >= 0; pi--) {
      const pickup = this.pickups[pi];
      if (!pickup.active) continue;
      const pickupRange = this.player.getConfig().pickupRange;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, pickup.x, pickup.y) < pickupRange + 16) {
        this.onPickup(pickup);
      }
    }
  }

  // ===== UI =====

  private setupUI(): void {
    this.hpBarBg = this.add.rectangle(10, 10, 200, 20, 0x000000, 0.7)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(100);
    this.hpBar = this.add.rectangle(12, 12, 196, 16, 0x22c55e)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(101);

    this.waveText = this.add.text(220, 8, `Wave: ${this.wave}`, {
      fontSize: '16px', color: '#fbbf24', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setScrollFactor(0).setDepth(100);

    this.killsText = this.add.text(220, 28, `Kills: ${this.enemiesKilled}`, {
      fontSize: '14px', color: '#fff', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setScrollFactor(0).setDepth(100);

    const weatherText = this.add.text(10, 38, '', {
      fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace'
    }).setScrollFactor(0).setDepth(100).setName('weatherText');

    this.add.text(10, 52, 'BomberRogue', {
      fontSize: '12px', color: '#60a5fa', fontFamily: 'monospace'
    }).setScrollFactor(0).setDepth(100);

    // Pause button
    const pauseBtn = this.add.text(720, 8, '[暂停]', {
      fontSize: '14px', color: '#fbbf24', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(100).setInteractive({ useHandCursor: true });
    pauseBtn.on('pointerover', () => pauseBtn.setColor('#fde68a'));
    pauseBtn.on('pointerout', () => pauseBtn.setColor('#fbbf24'));
    pauseBtn.on('pointerdown', () => this.togglePause());

    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-P', () => this.togglePause());

    // Save button
    const saveBtn = this.add.text(720, 28, '[存档]', {
      fontSize: '14px', color: '#60a5fa', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(100).setInteractive({ useHandCursor: true });
    saveBtn.on('pointerover', () => saveBtn.setColor('#93c5fd'));
    saveBtn.on('pointerout', () => saveBtn.setColor('#60a5fa'));
    saveBtn.on('pointerdown', () => this.showSaveMenu());

    // Difficulty
    const diffLabels: Record<string, string> = { easy: '简单', normal: '普通', hard: '困难' };
    const diffColors: Record<string, string> = { easy: '#22c55e', normal: '#fbbf24', hard: '#ef4444' };
    this.add.text(720, 48, diffLabels[this.settings.difficulty], {
      fontSize: '12px', color: diffColors[this.settings.difficulty], fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(100);

    // Character
    const charDef = getCharacterDef(this.settings.selectedCharacter);
    const charColors: Record<string, string> = { warrior: '#ef4444', rogue: '#a855f7', mage: '#3b82f6', tank: '#22c55e' };
    this.add.text(720, 64, charDef.name, {
      fontSize: '12px', color: charColors[this.settings.selectedCharacter], fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(100);
  }

  // ===== PAUSE =====

  private togglePause(): void {
    if (this.isUpgradeMenuOpen || this.isGamePaused) {
      if (this.isGamePaused) this.closePauseMenu();
      return;
    }
    if (this.isPaused) {
      this.isPaused = false;
      this.player.setInputEnabled(true);
    } else {
      this.showPauseMenu();
    }
  }

  private showPauseMenu(): void {
    this.isGamePaused = true;
    this.isPaused = true;
    this.player.setInputEnabled(false);
    this.pauseMenuObjects = [];

    const blocker = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6)
      .setScrollFactor(0).setDepth(298).setInteractive();
    this.pauseMenuObjects.push(blocker);

    const bg = this.add.rectangle(400, 300, 500, 320, 0x0f172a, 0.95)
      .setScrollFactor(0).setDepth(299);
    this.pauseMenuObjects.push(bg);

    const title = this.add.text(400, 150, '游戏暂停', {
      fontSize: '32px', color: '#fbbf24', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(300);
    this.pauseMenuObjects.push(title);

    this.createPauseBtn(400, 220, '继续游戏', '#22c55e', () => this.closePauseMenu());
    this.createPauseBtn(400, 270, '存档管理', '#60a5fa', () => {
      this.closePauseMenu();
      this.showSaveMenu();
    });
    this.createPauseBtn(400, 320, '返回主菜单', '#ef4444', () => {
      this.isGamePaused = false;
      this.isPaused = false;
      this.player.setInputEnabled(true);
      for (const obj of this.pauseMenuObjects) obj.destroy();
      this.pauseMenuObjects = [];
      this.scene.start('MenuScene');
    });

    this.add.text(400, 375, '按 ESC / P 恢复', {
      fontSize: '11px', color: '#64748b', fontFamily: 'monospace'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(300);
  }

  private createPauseBtn(x: number, y: number, label: string, color: string, cb: () => void): void {
    const btn = this.add.rectangle(x, y, 280, 40, 0x1e293b, 0.9)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0).setDepth(300);
    const txt = this.add.text(x, y, label, {
      fontSize: '18px', color, fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
    btn.on('pointerover', () => btn.setFillStyle(0x334155));
    btn.on('pointerout', () => btn.setFillStyle(0x1e293b));
    btn.on('pointerdown', (p: any, lx: any, ly: any, ev: any) => { ev.stopPropagation(); cb(); });
    this.pauseMenuObjects.push(btn, txt);
  }

  private closePauseMenu(): void {
    this.isGamePaused = false;
    this.isPaused = false;
    this.player.setInputEnabled(true);
    for (const obj of this.pauseMenuObjects) obj.destroy();
    this.pauseMenuObjects = [];
  }

  // ===== SAVE MENU =====

  private showSaveMenu(): void {
    if (this.isUpgradeMenuOpen) return;
    this.isPaused = true;
    this.player.setInputEnabled(false);
    this.saveMenuObjects = [];

    const blocker = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6)
      .setScrollFactor(0).setDepth(248).setInteractive();
    this.saveMenuObjects.push(blocker);

    const bg = this.add.rectangle(400, 300, 680, 500, 0x0f172a, 0.95)
      .setScrollFactor(0).setDepth(249);
    this.saveMenuObjects.push(bg);

    const title = this.add.text(400, 75, '存档管理', {
      fontSize: '26px', color: '#fbbf24', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(250);
    this.saveMenuObjects.push(title);

    const saves = getSaves();
    const charColors: Record<string, string> = { warrior: '#ef4444', rogue: '#a855f7', mage: '#3b82f6', tank: '#22c55e' };
    const diffLabels: Record<string, string> = { easy: '简单', normal: '普通', hard: '困难' };
    const weatherLabels: Record<string, string> = { clear: '晴天', rain: '雨天', fog: '雾天', snow: '雪天', storm: '狂风' };

    for (let i = 0; i < getMaxSlots(); i++) {
      const slot = saves[i];
      const y = 120 + i * 55;

      const cardBg = this.add.rectangle(400, y, 600, 48, 0x1e293b, slot ? 0.9 : 0.4)
        .setScrollFactor(0).setDepth(250);
      this.saveMenuObjects.push(cardBg);

      if (slot) {
        this.add.text(120, y - 12, slot.date, {
          fontSize: '11px', color: '#64748b', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(251);
        this.saveMenuObjects.push(this.saveMenuObjects[this.saveMenuObjects.length - 1]);

        this.add.text(120, y + 4, `${slot.charName} | 波次 ${slot.wave} | HP ${slot.hp}/${slot.maxHp}`, {
          fontSize: '12px', color: charColors[slot.charType] || '#fff', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(251);
        this.saveMenuObjects.push(this.saveMenuObjects[this.saveMenuObjects.length - 1]);

        this.add.text(370, y - 12, diffLabels[slot.difficulty] || '普通', {
          fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(251);
        this.saveMenuObjects.push(this.saveMenuObjects[this.saveMenuObjects.length - 1]);

        this.add.text(370, y + 4, `击杀:${slot.enemiesKilled} ${weatherLabels[slot.weather] || ''}`, {
          fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(251);
        this.saveMenuObjects.push(this.saveMenuObjects[this.saveMenuObjects.length - 1]);
      } else {
        this.add.text(160, y, `空档位 ${i + 1}`, {
          fontSize: '13px', color: '#475569', fontFamily: 'monospace'
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(251);
        this.saveMenuObjects.push(this.saveMenuObjects[this.saveMenuObjects.length - 1]);
      }

      // Save button
      const saveBtn = this.add.text(475, y - 6, '保存', {
        fontSize: '12px', color: '#60a5fa', fontFamily: 'monospace',
        stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5).setScrollFactor(0).setDepth(251)
        .setInteractive({ useHandCursor: true });
      saveBtn.on('pointerdown', () => this.saveToSlotConfirm(i));
      saveBtn.on('pointerover', () => saveBtn.setColor('#93c5fd'));
      saveBtn.on('pointerout', () => saveBtn.setColor('#60a5fa'));
      this.saveMenuObjects.push(saveBtn);

      if (slot) {
        const loadBtn = this.add.text(530, y - 6, '读取', {
          fontSize: '12px', color: '#22c55e', fontFamily: 'monospace',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(251)
          .setInteractive({ useHandCursor: true });
        loadBtn.on('pointerdown', () => this.loadSlot(i));
        loadBtn.on('pointerover', () => loadBtn.setColor('#4ade80'));
        loadBtn.on('pointerout', () => loadBtn.setColor('#22c55e'));
        this.saveMenuObjects.push(loadBtn);

        const delBtn = this.add.text(585, y - 6, '删除', {
          fontSize: '12px', color: '#ef4444', fontFamily: 'monospace',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(251)
          .setInteractive({ useHandCursor: true });
        delBtn.on('pointerdown', () => this.deleteSlotConfirm(i));
        delBtn.on('pointerover', () => delBtn.setColor('#f87171'));
        delBtn.on('pointerout', () => delBtn.setColor('#ef4444'));
        this.saveMenuObjects.push(delBtn);
      }
    }

    this.createSaveMenuBtn(400, 460, '关闭', '#94a3b8', () => this.closeSaveMenu());
  }

  private createSaveMenuBtn(x: number, y: number, label: string, color: string, cb: () => void): void {
    const btn = this.add.rectangle(x, y, 200, 36, 0x1e293b, 0.9)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0).setDepth(250);
    const txt = this.add.text(x, y, label, {
      fontSize: '16px', color, fontFamily: 'monospace', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    btn.on('pointerover', () => btn.setFillStyle(0x334155));
    btn.on('pointerout', () => btn.setFillStyle(0x1e293b));
    btn.on('pointerdown', (p: any, lx: any, ly: any, ev: any) => { ev.stopPropagation(); cb(); });
    this.saveMenuObjects.push(btn, txt);
  }

  private closeSaveMenu(): void {
    for (const obj of this.saveMenuObjects) obj.destroy();
    this.saveMenuObjects = [];
    if (!this.isUpgradeMenuOpen) {
      this.isPaused = false;
      this.player.setInputEnabled(true);
    }
  }

  private loadSlot(slotId: number): void {
    const raw = getSlotRaw(slotId);
    if (!raw) return;
    for (const obj of this.saveMenuObjects) obj.destroy();
    this.saveMenuObjects = [];
    this.isPaused = false;
    this.player.setInputEnabled(true);
    this.scene.start('GameScene', { settings: this.settings, loadSave: true, slotId });
  }

  private deleteSlotConfirm(slotId: number): void {
    deleteSlotRaw(slotId);
    deleteSlot(slotId);
    for (const obj of this.saveMenuObjects) obj.destroy();
    this.saveMenuObjects = [];
    this.showSaveMenu();
  }

  private saveToSlotConfirm(slotId: number): void {
    const config = this.player.getConfig();
    const slotData = {
      wave: this.wave,
      enemiesKilled: this.enemiesKilled,
      weather: this.weather,
      charType: this.player.getCharType(),
      playerConfig: {
        hp: config.hp,
        maxHp: config.maxHp,
        moveSpeed: config.moveSpeed,
        attackDamage: config.attackDamage,
        attackCooldown: config.attackCooldown,
        attackRange: config.attackRange,
        pickupRange: config.pickupRange,
        critChance: config.critChance,
        hpRegen: config.hpRegen,
        hasShield: config.hasShield,
        attackStyle: config.attackStyle
      }
    };
    saveSlotRaw(slotId, slotData);
    saveToSlot(slotId, {
      wave: this.wave,
      enemiesKilled: this.enemiesKilled,
      weather: this.weather,
      charType: this.player.getCharType(),
      difficulty: this.settings.difficulty,
      hp: config.hp,
      maxHp: config.maxHp
    });
    this.activeSlot = slotId;
    for (const obj of this.saveMenuObjects) obj.destroy();
    this.saveMenuObjects = [];
    this.showSaveMenu();
  }

  // ===== WAVE =====

  private spawnWave(): void {
    this.waveTimer = this.time.now;
    const diffMultiplier = this.settings.difficulty === 'easy' ? 0.6 : this.settings.difficulty === 'hard' ? 1.5 : 1;
    const enemyCount = Math.floor((5 + this.wave * 3) * diffMultiplier);

    if (this.wave > 1) {
      this.sound.play('sfx-wave-start', { volume: this.settings.sfxVolume * 0.75 });
    }

    for (let i = 0; i < enemyCount; i++) {
      this.time.delayedCall(i * 400, () => {
        if (!this.isPaused && !this.isUpgradeMenuOpen) {
          this.spawnEnemy();
        }
      });
    }
  }

  private spawnEnemy(): void {
    const edge = Phaser.Math.Between(0, 3);
    let x = 0, y = 0;
    switch (edge) {
      case 0: x = Phaser.Math.Between(100, 1500); y = 50; break;
      case 1: x = Phaser.Math.Between(100, 1500); y = 1150; break;
      case 2: x = 50; y = Phaser.Math.Between(100, 1100); break;
      case 3: x = 1550; y = Phaser.Math.Between(100, 1100); break;
    }
    const enemyType = this.getEnemyTypeForWave();
    const enemy = new Enemy(this, x, y, enemyType, this.wave);
    this.enemies.push(enemy);
    this.physics.add.collider(enemy, this.walls);
    this.physics.add.collider(enemy, this.envObjects);
  }

  private getEnemyTypeForWave(): EnemyType {
    const rand = Math.random();
    if (this.wave % 5 === 0) return 'boss';
    if (rand < 0.4) return 'normal';
    if (rand < 0.6) return 'fast';
    if (rand < 0.8) return 'tank';
    return 'ranged';
  }

  // ===== ATTACK SYSTEM =====

  update(time: number, delta: number): void {
    if (this.isPaused || this.isUpgradeMenuOpen) return;

    this.player.update(time, delta);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (enemy.active && enemy.visible) {
        enemy.update(time, delta, this.player.x, this.player.y);
      }
      if (!enemy.active) {
        this.enemies.splice(i, 1);
      }
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pickup = this.pickups[i];
      if (!pickup.active) {
        this.pickups.splice(i, 1);
      }
    }

    this.performAttack(time);
    this.checkCollisions();
    this.checkWaveEnd(time);
    this.updateUI();
    this.updateWeatherUI();
  }

  private performAttack(currentTime: number): void {
    if (!this.player.canAttack(currentTime)) return;

    const config = this.player.getConfig();
    const nearestEnemy = this.getNearestEnemy();
    if (!nearestEnemy) return;

    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, nearestEnemy.x, nearestEnemy.y);
    if (dist > config.attackRange) return;

    this.player.markAttacked();
    const angle = Math.atan2(nearestEnemy.y - this.player.y, nearestEnemy.x - this.player.x);

    // Flip player to face enemy
    if (Math.abs(nearestEnemy.x - this.player.x) > 2) {
      this.player.setFlipX(nearestEnemy.x < this.player.x);
    }

    switch (config.attackStyle) {
      case 'melee':
        this.performMeleeAttack(config, nearestEnemy, angle);
        break;
      case 'ranged':
        this.performRangedAttack(config, nearestEnemy, angle);
        break;
      case 'aoe':
        this.performAoeAttack(config, nearestEnemy, angle);
        break;
      case 'slam':
        this.performSlamAttack(config, nearestEnemy, angle);
        break;
    }
  }

  private performMeleeAttack(config: any, enemy: Enemy, angle: number): void {
    this.player.playMeleeSlash(angle);

    // Damage all enemies in arc in front + apply knockback
    for (const e of this.enemies) {
      if (!e.active) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
      if (d <= config.attackRange) {
        this.damageEnemy(e, config.attackDamage, config.critChance);
        const kbAngle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
        e.applyKnockback(kbAngle, 180);
      }
    }

    this.sfxHit.play();
  }

  private performRangedAttack(config: any, enemy: Enemy, angle: number): void {
    this.player.playRangedThrow(angle);

    // Kunai projectile with trail to enemy
    const kunai = this.add.image(this.player.x, this.player.y, 'vfx-kunai')
      .setScale(0.8).setAlpha(1).setDepth(15).setRotation(angle);
    const trail = this.add.particles(this.player.x, this.player.y, 'spark_03', {
      follow: kunai,
      speed: { min: 5, max: 15 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.3, end: 0.05 },
      alpha: { start: 0.5, end: 0 },
      tint: [0xff4444, 0xcc0000],
      lifespan: 120,
      frequency: 15,
      emitting: true
    }).setDepth(14);

    this.tweens.add({
      targets: kunai,
      x: enemy.x, y: enemy.y,
      duration: 220,
      onComplete: () => {
        trail.stop();
        this.time.delayedCall(120, () => trail.destroy());
        kunai.destroy();
        if (enemy.active) {
          this.damageEnemy(enemy, config.attackDamage, config.critChance);
          // Apply bleed DoT: 5 damage per tick, 3 seconds, tick every 500ms
          enemy.applyBleed(5, 3000, 500);
          // Blood splatter particles
          const blood = this.add.particles(enemy.x, enemy.y, 'circle_03', {
            quantity: 8,
            speed: { min: 30, max: 90 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.35, end: 0.05 },
            alpha: { start: 0.8, end: 0 },
            tint: [0xcc0000, 0xff0000, 0x990000],
            lifespan: 350,
            emitting: false
          }).setDepth(20);
          this.time.delayedCall(350, () => blood.destroy());
        }
      }
    });
    this.sfxHit.play();
  }

  private performAoeAttack(config: any, enemy: Enemy, angle: number): void {
    this.player.playAoeCast();

    // Magic orb flies to enemy location then explodes
    const orb = this.add.image(this.player.x, this.player.y - 10, 'vfx-magic-orb')
      .setScale(0.8).setAlpha(0.9).setDepth(15);
    this.tweens.add({
      targets: orb,
      x: enemy.x, y: enemy.y,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => {
        orb.destroy();
        // AoE explosion at landing point
        const aoeRadius = 60;
        const explosion = this.add.image(enemy.x, enemy.y, 'explosion')
          .setScale(0.1).setAlpha(0.9).setDepth(20).setTint(0x60a5fa);
        this.tweens.add({
          targets: explosion,
          scale: 1.2, alpha: 0,
          duration: 300,
          onComplete: () => explosion.destroy()
        });

        // Damage all enemies in radius
        for (const e of this.enemies) {
          if (!e.active) continue;
          const d = Phaser.Math.Distance.Between(enemy.x, enemy.y, e.x, e.y);
          if (d <= aoeRadius) {
            this.damageEnemy(e, config.attackDamage, config.critChance);
          }
        }
        this.cameras.main.shake(80, 0.005);
        this.sfxExplosion.play();
      }
    });
  }

  private performSlamAttack(config: any, enemy: Enemy, angle: number): void {
    this.player.playSlam();

    // Slam damages all enemies in large radius + strong knockback + brief stun
    const slamRadius = config.attackRange;
    for (const e of this.enemies) {
      if (!e.active) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
      if (d <= slamRadius) {
        this.damageEnemy(e, config.attackDamage, config.critChance);
        // Strong knockback away from player
        const kbAngle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
        e.applyKnockback(kbAngle, 350);
        // Brief stun (0.8 seconds)
        e.applyStun(800);
      }
    }
    this.sfxHit.play();
  }

  private damageEnemy(enemy: Enemy, baseDamage: number, critChance: number): void {
    let damage = baseDamage;
    const isCrit = Math.random() < critChance;
    if (isCrit) damage *= 2;

    this.createExplosionEffect(enemy.x, enemy.y, isCrit);
    enemy.takeDamage(damage);

    if (enemy.isDead()) {
      const idx = this.enemies.indexOf(enemy);
      if (idx >= 0) this.enemies.splice(idx, 1);
      enemy.destroy();
      this.enemiesKilled++;
      this.spawnPickup(enemy.x, enemy.y);
      this.sfxEnemyDie.play();
    }
  }

  getNearestEnemy(): Enemy | null {
    let nearest: Enemy | null = null;
    let minDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.active && enemy.visible) {
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
        if (dist < minDist) {
          minDist = dist;
          nearest = enemy;
        }
      }
    }
    return nearest;
  }

  // ===== EFFECTS =====

  private createExplosionEffect(x: number, y: number, isCrit: boolean): void {
    const texture = isCrit ? 'star_01' : 'flame_01';
    const particles = this.add.particles(x, y, texture, {
      quantity: 4, speed: { min: 20, max: 50 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.3, end: 0 }, alpha: { start: 0.7, end: 0 },
      lifespan: 200, tint: isCrit ? 0xffff00 : 0xff6600
    }).setDepth(30);
    this.time.delayedCall(200, () => particles.destroy());

    const flash = this.add.image(x, y, 'light_01')
      .setScale(0.5).setAlpha(0.4).setDepth(25);
    this.tweens.add({
      targets: flash,
      scale: { from: 0.5, to: 0.9 },
      alpha: { from: 0.4, to: 0 },
      duration: 150,
      onComplete: () => flash.destroy()
    });
  }

  private onEnemyHitPlayer(enemy: Enemy): void {
    if (!enemy.active) return;
    const dmgMultiplier = this.settings.difficulty === 'easy' ? 0.5 : this.settings.difficulty === 'hard' ? 2 : 1;
    const damage = this.player.takeDamage(Math.floor(10 * dmgMultiplier));
    if (damage > 0) {
      this.sfxPlayerHit.play();
      this.cameras.main.shake(150, 0.015);
      this.createHitEffect(this.player.x, this.player.y);
    }
    if (this.player.getConfig().hp <= 0) {
      this.gameOver();
    }
  }

  private createHitEffect(x: number, y: number): void {
    const particles = this.add.particles(x, y, 'spark_01', {
      quantity: 5, speed: { min: 30, max: 80 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 }, alpha: { start: 1, end: 0 },
      lifespan: 300, tint: 0xff0000
    }).setDepth(35);
    this.time.delayedCall(300, () => particles.destroy());
  }

  private onPickup(pickup: Phaser.Physics.Arcade.Image): void {
    const type = pickup.getData('type');
    switch (type) {
      case 'hp':
        this.player.heal(20);
        this.sfxPickup.play();
        this.createPickupEffect(pickup.x, pickup.y, 0x22c55e);
        break;
      case 'xp':
        this.sfxPickup.play();
        this.createPickupEffect(pickup.x, pickup.y, 0x3b82f6);
        break;
    }
    const idx = this.pickups.indexOf(pickup);
    if (idx >= 0) this.pickups.splice(idx, 1);
    pickup.destroy();
  }

  private createPickupEffect(x: number, y: number, color: number): void {
    const particles = this.add.particles(x, y, 'circle_01', {
      quantity: 5, speed: { min: 15, max: 35 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.15, end: 0 }, alpha: { start: 0.8, end: 0 },
      lifespan: 250, tint: color
    }).setDepth(35);
    this.time.delayedCall(250, () => particles.destroy());
  }

  private spawnPickup(x: number, y: number): void {
    const rand = Math.random();
    let type: string;
    let texture: string;
    if (rand < 0.3) {
      type = 'hp';
      texture = 'pickup-hp';
    } else {
      type = 'xp';
      texture = 'pickup-xp';
    }
    const pickup = this.physics.add.image(x, y, texture) as Phaser.Physics.Arcade.Image;
    pickup.setData('type', type);
    pickup.setDepth(3);
    this.tweens.add({
      targets: pickup, y: y - 10,
      duration: 500, yoyo: true, ease: 'Sine.easeInOut'
    });
    this.pickups.push(pickup);
  }

  // ===== WAVE END & UPGRADES =====

  private checkWaveEnd(currentTime: number): void {
    if (this.waveEnded) return;
    if (currentTime - this.waveTimer >= this.waveDuration) {
      this.waveEnded = true;
      this.wave++;
      this.sound.play('sfx-wave-end', { volume: 0.3 });
      this.showUpgradeMenu();
    }
  }

  private showUpgradeMenu(): void {
    this.isUpgradeMenuOpen = true;
    this.isPaused = true;
    this.player.setInputEnabled(false);
    this.menuObjects = [];

    const upgrades: UpgradeOption[] = [
      { id: 'attack-damage', name: '攻击伤害 +10', desc: '每次攻击造成更多伤害' },
      { id: 'attack-speed', name: '攻击速度 +20%', desc: '攻击间隔缩短' },
      { id: 'attack-range', name: '攻击范围 +25', desc: '攻击距离增加' },
      { id: 'move-speed', name: '移动速度 +20%', desc: '玩家移动速度提升' },
      { id: 'max-hp', name: '最大 HP +30', desc: '最大生命值增加' },
      { id: 'hp-regen', name: '生命恢复 +1/s', desc: '每秒恢复生命值' },
      { id: 'pickup-range', name: '磁力拾取 +50%', desc: '自动拾取范围扩大' },
      { id: 'shield', name: '护盾', desc: '抵挡一次伤害' },
      { id: 'crit-chance', name: '暴击率 +15%', desc: '攻击暴击概率提升' }
    ];

    const shuffled = Phaser.Utils.Array.Shuffle([...upgrades]);
    const selected = shuffled.slice(0, 3);

    this.menuBlocker = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6)
      .setScrollFactor(0).setDepth(199).setInteractive();
    this.menuObjects.push(this.menuBlocker);

    const bg = this.add.rectangle(400, 300, 600, 350, 0x000000, 0.85)
      .setScrollFactor(0).setDepth(200);
    this.menuObjects.push(bg);

    const title = this.add.text(400, 140, '选择升级', {
      fontSize: '28px', color: '#fbbf24', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
    this.menuObjects.push(title);

    selected.forEach((upgrade, index) => {
      const y = 200 + index * 70;
      const cardBg = this.add.rectangle(400, y, 520, 55, 0x1e293b, 0.95)
        .setInteractive({ useHandCursor: true })
        .setScrollFactor(0).setDepth(201);
      const nameText = this.add.text(150, y - 12, upgrade.name, {
        fontSize: '16px', color: '#fff', fontFamily: 'monospace'
      }).setScrollFactor(0).setDepth(202);
      const descText = this.add.text(150, y + 8, upgrade.desc, {
        fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace'
      }).setScrollFactor(0).setDepth(202);
      this.menuObjects.push(cardBg, nameText, descText);

      cardBg.on('pointerover', () => cardBg.setFillStyle(0x334155));
      cardBg.on('pointerout', () => cardBg.setFillStyle(0x1e293b));
      cardBg.on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        this.player.applyUpgrade(upgrade.id);
        this.sfxUpgrade.play();
        this.closeUpgradeMenu();
        this.saveGame();
        this.spawnWave();
      });
    });
  }

  private closeUpgradeMenu(): void {
    this.isUpgradeMenuOpen = false;
    this.isPaused = false;
    this.waveEnded = false;
    this.player.setInputEnabled(true);
    for (const obj of this.menuObjects) obj.destroy();
    this.menuObjects = [];
  }

  private updateUI(): void {
    this.waveText.setText(`Wave: ${this.wave}`);
    this.killsText.setText(`Kills: ${this.enemiesKilled}`);
    const config = this.player.getConfig();
    const hpPercent = config.hp / config.maxHp;
    this.hpBar.setSize(Math.max(0, 196 * hpPercent), 16);
    if (hpPercent > 0.5) this.hpBar.setFillStyle(0x22c55e);
    else if (hpPercent > 0.25) this.hpBar.setFillStyle(0xf59e0b);
    else this.hpBar.setFillStyle(0xef4444);
  }

  private updateWeatherUI(): void {
    const weatherText = this.children.list.find(c => c.name === 'weatherText') as Phaser.GameObjects.Text;
    if (weatherText) {
      const icons: Record<WeatherType, string> = {
        clear: '[晴天]', rain: '[雨天]', fog: '[雾天]', snow: '[雪天]', storm: '[狂风]'
      };
      weatherText.setText(`天气: ${icons[this.weather]}`);
    }
  }

  private gameOver(): void {
    this.isPaused = true;
    this.sound.play('music-jingle-lose', { volume: 0.4 });
    localStorage.removeItem(this.saveKey);

    const gameOverObjects: Phaser.GameObjects.GameObject[] = [];

    const bg = this.add.rectangle(400, 300, 600, 300, 0x000000, 0.85)
      .setScrollFactor(0).setDepth(300);
    gameOverObjects.push(bg);

    const title = this.add.text(400, 180, '游戏结束', {
      fontSize: '32px', color: '#ef4444', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
    gameOverObjects.push(title);

    this.add.text(400, 230, `存活波次: ${this.wave}`, {
      fontSize: '20px', color: '#fff', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

    this.add.text(400, 260, `击败敌人: ${this.enemiesKilled}`, {
      fontSize: '20px', color: '#fff', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

    const restartBtn = this.add.text(400, 320, '[ 重新开始 ]', {
      fontSize: '24px', color: '#22c55e', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301)
      .setInteractive({ useHandCursor: true });
    gameOverObjects.push(restartBtn);
    restartBtn.on('pointerover', () => restartBtn.setColor('#4ade80'));
    restartBtn.on('pointerout', () => restartBtn.setColor('#22c55e'));
    restartBtn.on('pointerdown', () => {
      for (const obj of gameOverObjects) obj.destroy();
      this.scene.start('GameScene', { settings: this.settings });
    });

    const menuBtn = this.add.text(400, 370, '[ 返回主菜单 ]', {
      fontSize: '18px', color: '#60a5fa', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(301)
      .setInteractive({ useHandCursor: true });
    gameOverObjects.push(menuBtn);
    menuBtn.on('pointerover', () => menuBtn.setColor('#93c5fd'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#60a5fa'));
    menuBtn.on('pointerdown', () => {
      for (const obj of gameOverObjects) obj.destroy();
      this.scene.start('MenuScene');
    });
  }

  // ===== SAVE/LOAD =====

  private saveGame(): void {
    const config = this.player.getConfig();
    if (this.activeSlot >= 0) {
      saveSlotRaw(this.activeSlot, {
        wave: this.wave,
        enemiesKilled: this.enemiesKilled,
        weather: this.weather,
        charType: this.player.getCharType(),
        playerConfig: {
          hp: config.hp,
          maxHp: config.maxHp,
          moveSpeed: config.moveSpeed,
          attackDamage: config.attackDamage,
          attackCooldown: config.attackCooldown,
          attackRange: config.attackRange,
          pickupRange: config.pickupRange,
          critChance: config.critChance,
          hpRegen: config.hpRegen,
          hasShield: config.hasShield,
          attackStyle: config.attackStyle
        }
      });
      saveToSlot(this.activeSlot, {
        wave: this.wave,
        enemiesKilled: this.enemiesKilled,
        weather: this.weather,
        charType: this.player.getCharType(),
        difficulty: this.settings.difficulty,
        hp: config.hp,
        maxHp: config.maxHp
      });
    }
  }

  private loadGame(): void {
    if (this.activeSlot < 0) return;
    try {
      const raw = getSlotRaw(this.activeSlot);
      if (!raw) return;

      this.wave = raw.wave || 1;
      this.enemiesKilled = raw.enemiesKilled || 0;
      this.weather = raw.weather || 'clear';

      if (raw.charType) {
        this.settings.selectedCharacter = raw.charType;
        this.player.setCharacter(raw.charType);
      }

      if (raw.playerConfig) {
        const config = this.player.getConfig();
        Object.assign(config, raw.playerConfig);
        (this.player as any).config = config;
      }

      this.setWeather(this.weather);
      this.updateUI();
    } catch (e) {
      console.warn('Load failed:', e);
    }
  }
}

export default GameScene;
