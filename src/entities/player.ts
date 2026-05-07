import { CharacterType, getCharacterDef, AttackStyle } from '../characters';

export interface PlayerConfig {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  moveSpeed: number;
  attackDamage: number;
  attackCooldown: number;
  attackRange: number;
  pickupRange: number;
  critChance: number;
  hpRegen: number;
  hasShield: boolean;
  attackStyle: AttackStyle;
}

export function createPlayerConfig(charType: CharacterType, x = 800, y = 600): PlayerConfig {
  const def = getCharacterDef(charType);
  return {
    x,
    y,
    hp: def.hp,
    maxHp: def.hp,
    moveSpeed: def.speed,
    attackDamage: def.attackDamage,
    attackCooldown: def.attackCooldown,
    attackRange: def.attackRange,
    pickupRange: def.pickupRange,
    critChance: 0,
    hpRegen: 0,
    hasShield: false,
    attackStyle: def.attackStyle
  };
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  private config: PlayerConfig;
  private targetX: number;
  private targetY: number;
  private isMoving: boolean;
  private lastAttackTime: number = 0;
  private lastRegenTime: number = 0;
  private inputEnabled: boolean = true;
  private charType: CharacterType;
  private charColor: number;

  // Animation state
  private bobTimer: number = 0;
  private isAttacking: boolean = false;
  private dustTimer: number = 0;
  private shieldAura: Phaser.GameObjects.Image | null = null;

  constructor(scene: Phaser.Scene, config: Partial<PlayerConfig> = {}) {
    const charType = 'warrior';
    const def = getCharacterDef(charType);

    super(scene, config.x ?? 800, config.y ?? 600, `char-${charType}`);

    this.charType = charType;
    this.charColor = def.color;
    this.config = createPlayerConfig(charType, config.x, config.y);
    Object.assign(this.config, config);

    this.targetX = this.config.x;
    this.targetY = this.config.y;
    this.isMoving = false;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDepth(10);
    this.setScale(1.8);
    this.setCircle(12);

    this.setupInput();
  }

  setCharacter(charType: CharacterType): void {
    this.charType = charType;
    const def = getCharacterDef(charType);
    this.charColor = def.color;
    this.config.attackStyle = def.attackStyle;
    this.setTexture(`char-${charType}`);
  }

  getCharType(): CharacterType {
    return this.charType;
  }

  getCharColor(): number {
    return this.charColor;
  }

  private setupInput(): void {
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.inputEnabled) return;
      this.setMoveTarget(pointer.worldX, pointer.worldY);
    });
  }

  setInputEnabled(enabled: boolean): void {
    this.inputEnabled = enabled;
  }

  setMoveTarget(x: number, y: number): void {
    this.targetX = x;
    this.targetY = y;
    this.isMoving = true;
  }

  canAttack(currentTime: number): boolean {
    return currentTime - this.lastAttackTime >= this.config.attackCooldown;
  }

  markAttacked(): void {
    this.lastAttackTime = this.scene.time.now;
    this.isAttacking = true;
    this.scene.time.delayedCall(200, () => {
      this.isAttacking = false;
    });
  }

  takeDamage(amount: number): number {
    if (this.config.hasShield) {
      this.config.hasShield = false;
      this.playShieldBreak();
      return 0;
    }

    const actualDamage = Math.min(amount, this.config.hp);
    this.config.hp -= actualDamage;
    this.playHitFlash();
    return actualDamage;
  }

  heal(amount: number): void {
    this.config.hp = Math.min(this.config.hp + amount, this.config.maxHp);
  }

  applyUpgrade(upgrade: string): void {
    switch (upgrade) {
      case 'attack-damage':
        this.config.attackDamage += 10;
        break;
      case 'attack-speed':
        this.config.attackCooldown *= 0.8;
        break;
      case 'attack-range':
        this.config.attackRange += 25;
        break;
      case 'move-speed':
        this.config.moveSpeed *= 1.2;
        break;
      case 'max-hp':
        this.config.maxHp += 30;
        this.config.hp += 30;
        break;
      case 'hp-regen':
        this.config.hpRegen += 1;
        break;
      case 'pickup-range':
        this.config.pickupRange *= 1.5;
        break;
      case 'shield':
        this.config.hasShield = true;
        this.showShieldAura();
        break;
      case 'crit-chance':
        this.config.critChance += 0.15;
        break;
    }
  }

  getConfig(): PlayerConfig {
    return { ...this.config };
  }

  // ===== ATTACK VFX =====

  playMeleeSlash(angle: number): void {
    const lungeX = Math.cos(angle) * 18;
    const lungeY = Math.sin(angle) * 18;
    this.scene.tweens.add({
      targets: this,
      x: this.x + lungeX,
      y: this.y + lungeY,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
    this.scene.tweens.add({
      targets: this,
      scaleX: 2.1,
      scaleY: 1.5,
      duration: 80,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
    // Multi-frame slash using Kenney slash sprites
    const slashFrames = ['slash_01', 'slash_02', 'slash_03', 'slash_04'];
    slashFrames.forEach((frame, i) => {
      this.scene.time.delayedCall(i * 40, () => {
        const slash = this.scene.add.image(
          this.x + Math.cos(angle) * 12,
          this.y + Math.sin(angle) * 12,
          frame
        ).setScale(1.4).setAlpha(0.9).setDepth(15).setRotation(angle + Math.PI / 2);
        this.scene.tweens.add({
          targets: slash,
          alpha: 0,
          scale: 1.8,
          duration: 180,
          onComplete: () => slash.destroy()
        });
      });
    });
    // Impact sparks
    for (let i = 0; i < 5; i++) {
      const sparkAngle = angle + Phaser.Math.FloatBetween(-0.5, 0.5);
      const sparkDist = Phaser.Math.Between(10, 25);
      const spark = this.scene.add.image(
        this.x + Math.cos(sparkAngle) * sparkDist,
        this.y + Math.sin(sparkAngle) * sparkDist,
        'spark_02'
      ).setScale(0.6).setAlpha(0.9).setDepth(16).setTint(0xfbbf24);
      this.scene.tweens.add({
        targets: spark,
        x: spark.x + Math.cos(sparkAngle) * 15,
        y: spark.y + Math.sin(sparkAngle) * 15,
        alpha: 0, scale: 0.1,
        duration: 200 + i * 30,
        onComplete: () => spark.destroy()
      });
    }
    this.scene.cameras.main.shake(90, 0.006);
  }

  playRangedThrow(angle: number): void {
    // Afterimage trail
    for (let i = 0; i < 3; i++) {
      this.scene.time.delayedCall(i * 35, () => {
        const ghost = this.scene.add.image(this.x, this.y, `char-${this.charType}`)
          .setScale(this.scaleX).setAlpha(0.4 - i * 0.1).setTint(0xef4444).setDepth(9);
        this.scene.tweens.add({
          targets: ghost, alpha: 0,
          duration: 180,
          onComplete: () => ghost.destroy()
        });
      });
    }
    // Arm swing flash at throw direction
    const flash = this.scene.add.image(
      this.x + Math.cos(angle) * 10,
      this.y + Math.sin(angle) * 10,
      'slash_02'
    ).setScale(0.6).setAlpha(0.7).setDepth(14).setRotation(angle).setTint(0xff4444);
    this.scene.tweens.add({
      targets: flash, alpha: 0, scale: 1.0,
      duration: 150,
      onComplete: () => flash.destroy()
    });
  }

  playAoeCast(): void {
    this.scene.tweens.add({
      targets: this,
      y: this.y - 8,
      duration: 120,
      yoyo: true,
      ease: 'Sine.easeOut'
    });
    const orb = this.scene.add.image(this.x, this.y - 5, 'vfx-magic-orb')
      .setScale(1.0).setAlpha(0.9).setDepth(15);
    this.scene.tweens.add({
      targets: orb,
      y: this.y - 30,
      alpha: 0, scale: 1.5,
      duration: 350,
      ease: 'Quad.easeOut',
      onComplete: () => orb.destroy()
    });
    for (let i = 0; i < 6; i++) {
      const sparkAngle = (i / 6) * Math.PI * 2;
      const spark = this.scene.add.image(this.x, this.y, 'vfx-magic-orb')
        .setScale(0.3).setAlpha(0.8).setDepth(15);
      this.scene.tweens.add({
        targets: spark,
        x: this.x + Math.cos(sparkAngle) * 25,
        y: this.y + Math.sin(sparkAngle) * 25 - 10,
        alpha: 0, scale: 0.1,
        duration: 300, delay: i * 30,
        onComplete: () => spark.destroy()
      });
    }
  }

  playSlam(): void {
    // Wind-up animation: player rises
    this.scene.tweens.add({
      targets: this,
      y: this.y - 12,
      scaleY: 1.6, scaleX: 2.0,
      duration: 150,
      ease: 'Quad.easeOut',
      yoyo: true,
      onYoyo: () => {
        // Ground impact on return
        this.scene.tweens.add({
          targets: this,
          scaleY: 1.3, scaleX: 2.2,
          duration: 60,
          yoyo: true,
          ease: 'Bounce.easeOut'
        });
      }
    });
    // Ground crack / scorch mark
    const crack = this.scene.add.image(this.x, this.y, 'scorch_01')
      .setScale(0.5).setAlpha(0.8).setDepth(4).setTint(0xff6600);
    this.scene.tweens.add({
      targets: crack,
      alpha: 0.3, scale: 0.7,
      duration: 600,
      onComplete: () => {
        this.scene.tweens.add({
          targets: crack, alpha: 0,
          duration: 1000,
          onComplete: () => crack.destroy()
        });
      }
    });
    // Expanding shockwave ring
    const ring = this.scene.add.image(this.x, this.y, 'circle_01')
      .setScale(0.2).setAlpha(0.9).setDepth(15).setTint(0xef4444);
    this.scene.tweens.add({
      targets: ring,
      scale: 3.5, alpha: 0,
      duration: 400,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy()
    });
    // Second inner ring
    const ring2 = this.scene.add.image(this.x, this.y, 'circle_02')
      .setScale(0.1).setAlpha(0.7).setDepth(16).setTint(0xff8800);
    this.scene.tweens.add({
      targets: ring2,
      scale: 2.5, alpha: 0,
      duration: 350,
      delay: 50,
      ease: 'Quad.easeOut',
      onComplete: () => ring2.destroy()
    });
    // Dust cloud particles
    for (let i = 0; i < 6; i++) {
      const dustAngle = (i / 6) * Math.PI * 2;
      const dust = this.scene.add.image(this.x, this.y, 'dirt_02')
        .setScale(0.8).setAlpha(0.7).setDepth(9);
      this.scene.tweens.add({
        targets: dust,
        x: this.x + Math.cos(dustAngle) * 35,
        y: this.y + Math.sin(dustAngle) * 25 - 10,
        alpha: 0, scale: 1.8,
        duration: 350,
        onComplete: () => dust.destroy()
      });
    }
    // Star particles for stun visual
    for (let i = 0; i < 4; i++) {
      const starAngle = (i / 4) * Math.PI * 2;
      this.scene.time.delayedCall(i * 40, () => {
        const star = this.scene.add.image(this.x, this.y, 'star_02')
          .setScale(0.5).setAlpha(0.8).setDepth(16).setTint(0xffff00);
        this.scene.tweens.add({
          targets: star,
          x: this.x + Math.cos(starAngle) * 28,
          y: this.y + Math.sin(starAngle) * 28 - 8,
          alpha: 0, scale: 0.2,
          duration: 400,
          onComplete: () => star.destroy()
        });
      });
    }
    this.scene.cameras.main.shake(140, 0.01);
  }

  playHitFlash(): void {
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => this.clearTint());
    this.scene.tweens.add({
      targets: this,
      alpha: 0.4,
      duration: 60,
      yoyo: true,
      repeat: 2
    });
  }

  private playShieldBreak(): void {
    if (this.shieldAura) { this.shieldAura.destroy(); this.shieldAura = null; }
    const burst = this.scene.add.image(this.x, this.y, 'vfx-shield-aura')
      .setScale(1.5).setAlpha(0.9).setDepth(15);
    this.scene.tweens.add({
      targets: burst,
      scale: 3, alpha: 0,
      duration: 300,
      onComplete: () => burst.destroy()
    });
  }

  private showShieldAura(): void {
    if (this.shieldAura) this.shieldAura.destroy();
    this.shieldAura = this.scene.add.image(this.x, this.y, 'vfx-shield-aura')
      .setScale(1.2).setAlpha(0.6).setDepth(11);
  }

  // ===== UPDATE =====
  update(_time: number, delta: number): void {
    if (this.isMoving) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 5) {
        const moveX = (dx / distance) * this.config.moveSpeed * (delta / 1000);
        const moveY = (dy / distance) * this.config.moveSpeed * (delta / 1000);
        this.x += moveX;
        this.y += moveY;

        this.bobTimer += delta;
        const stretchFactor = Math.sin(this.bobTimer * 0.015) * 0.05;
        this.setScale(1.8 - stretchFactor, 1.8 + stretchFactor);

        this.dustTimer += delta;
        if (this.dustTimer > 200 && distance > 20) {
          this.dustTimer = 0;
          this.spawnDustPuff();
        }

        if (Math.abs(dx) > 2) this.setFlipX(dx < 0);
      } else {
        this.isMoving = false;
      }
    } else {
      this.bobTimer += delta;
      const currentScaleX = this.scaleX;
      const currentScaleY = this.scaleY;
      if (Math.abs(currentScaleX - 1.8) > 0.01 || Math.abs(currentScaleY - 1.8) > 0.01) {
        this.setScale(
          currentScaleX + (1.8 - currentScaleX) * 0.1,
          currentScaleY + (1.8 - currentScaleY) * 0.1
        );
      }
    }

    if (this.shieldAura && this.shieldAura.active) {
      this.shieldAura.x = this.x;
      this.shieldAura.y = this.y;
      this.shieldAura.setAlpha(0.4 + Math.sin(this.bobTimer * 0.005) * 0.2);
    }

    if (this.config.hpRegen > 0 && this.config.hp < this.config.maxHp) {
      if (this.scene.time.now - this.lastRegenTime >= 1000) {
        this.heal(this.config.hpRegen);
        this.lastRegenTime = this.scene.time.now;
      }
    }
  }

  private spawnDustPuff(): void {
    const dust = this.scene.add.image(
      this.x + Phaser.Math.Between(-5, 5),
      this.y + 8,
      'vfx-dust'
    ).setScale(0.8).setAlpha(0.5).setDepth(5);
    this.scene.tweens.add({
      targets: dust,
      y: dust.y - 8, alpha: 0, scale: 1.5,
      duration: 400,
      onComplete: () => dust.destroy()
    });
  }

  destroy(fromScene?: boolean): void {
    if (this.shieldAura) this.shieldAura.destroy();
    super.destroy(fromScene);
  }
}

export default Player;
