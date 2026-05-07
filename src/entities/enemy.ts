export type EnemyType = 'normal' | 'fast' | 'tank' | 'ranged' | 'boss';

export interface EnemyStats {
  hp: number;
  speed: number;
  damage: number;
  size: number;
  textureKey: string;
}

const ENEMY_STATS: Record<EnemyType, EnemyStats> = {
  normal: { hp: 30, speed: 60, damage: 10, size: 24, textureKey: 'enemy-tile_0000' },
  fast: { hp: 20, speed: 120, damage: 8, size: 24, textureKey: 'enemy-tile_0004' },
  tank: { hp: 80, speed: 40, damage: 20, size: 24, textureKey: 'enemy-tile_0008' },
  ranged: { hp: 25, speed: 50, damage: 12, size: 24, textureKey: 'enemy-tile_0012' },
  boss: { hp: 300, speed: 30, damage: 30, size: 36, textureKey: 'enemy-tile_0006' }
};

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  private enemyType: EnemyType;
  private stats: EnemyStats;
  private currentHp: number;
  private wave: number;
  private flashTimer: number = 0;

  // Combat status effects
  private isStunned: boolean = false;
  private stunTimer: number = 0;
  private bleedDamage: number = 0;
  private bleedDuration: number = 0;
  private bleedTick: number = 0;
  private bleedTimer: number = 0;
  private bleedParticles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private knockbackVx: number = 0;
  private knockbackVy: number = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, type: EnemyType, wave: number) {
    const textureKey = ENEMY_STATS[type].textureKey;
    super(scene, x, y, textureKey);
    this.enemyType = type;
    this.wave = wave;
    this.stats = { ...ENEMY_STATS[type] };

    this.stats.hp *= (1 + wave * 0.15);
    this.currentHp = this.stats.hp;

    if (type === 'boss') {
      this.setScale(1.5);
    }

    this.setDepth(5);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCircle(this.stats.size / 2);
  }

  update(_time: number, delta: number, playerX: number, playerY: number): void {
    if (!this.active) return;

    // Stun: cannot move or act
    if (this.isStunned) {
      this.stunTimer -= delta;
      if (this.stunTimer <= 0) {
        this.isStunned = false;
        this.clearTint();
      }
      return;
    }

    // Knockback: slide away from hit direction
    if (Math.abs(this.knockbackVx) > 1 || Math.abs(this.knockbackVy) > 1) {
      this.x += this.knockbackVx * (delta / 1000);
      this.y += this.knockbackVy * (delta / 1000);
      this.knockbackVx *= 0.85;
      this.knockbackVy *= 0.85;
    } else {
      // Normal movement toward player
      const dx = playerX - this.x;
      const dy = playerY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0) {
        this.x += (dx / dist) * this.stats.speed * (delta / 1000);
        this.y += (dy / dist) * this.stats.speed * (delta / 1000);
      }
    }

    // Bleed DoT
    if (this.bleedDuration > 0) {
      this.bleedTimer += delta;
      if (this.bleedTimer >= this.bleedTick) {
        this.bleedTimer -= this.bleedTick;
        this.bleedDuration -= this.bleedTick;
        this.currentHp -= this.bleedDamage;
        this.flashTimer = 60;
        this.setTint(0xff0000);
        this.scene.time.delayedCall(60, () => { if (this.active) this.clearTint(); });
        // Floating damage number
        if (this.scene) {
          const dmgText = this.scene.add.text(this.x, this.y - 16, `-${this.bleedDamage}`, {
            fontSize: '11px', color: '#ef4444', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 2
          }).setOrigin(0.5).setDepth(30);
          this.scene.tweens.add({
            targets: dmgText, y: dmgText.y - 20, alpha: 0,
            duration: 600, onComplete: () => dmgText.destroy()
          });
        }
        if (this.currentHp <= 0) return;
      }
    } else if (this.bleedParticles) {
      this.bleedParticles.stop();
      this.bleedParticles = null;
    }

    if (this.flashTimer > 0) {
      this.flashTimer -= delta;
      if (this.flashTimer <= 0) {
        this.setAlpha(1);
        this.clearTint();
      }
    }
  }

  takeDamage(amount: number): void {
    this.currentHp -= amount;
    this.flashTimer = 100;
    this.setAlpha(0.5);

    this.scene.tweens.add({
      targets: this,
      x: this.x + Phaser.Math.Between(-5, 5),
      y: this.y + Phaser.Math.Between(-5, 5),
      duration: 50,
      yoyo: true
    });
  }

  applyKnockback(angle: number, force: number): void {
    this.knockbackVx = Math.cos(angle) * force;
    this.knockbackVy = Math.sin(angle) * force;
  }

  applyStun(duration: number): void {
    this.isStunned = true;
    this.stunTimer = duration;
    this.setTint(0xffff00);
  }

  applyBleed(damagePerTick: number, duration: number, tickInterval: number = 500): void {
    this.bleedDamage = damagePerTick;
    this.bleedDuration = duration;
    this.bleedTick = tickInterval;
    this.bleedTimer = 0;
    // Spawn bleed particle emitter on this enemy
    if (!this.bleedParticles) {
      this.bleedParticles = this.scene.add.particles(this.x, this.y, 'circle_03', {
        follow: this, followOffset: { x: 0, y: -8 },
        speed: { min: 10, max: 30 },
        angle: { min: 70, max: 110 },
        scale: { start: 0.15, end: 0.05 },
        alpha: { start: 0.8, end: 0 },
        tint: [0xcc0000, 0xff0000, 0x990000],
        lifespan: 400,
        frequency: 120,
        emitting: true
      }).setDepth(15);
    }
  }

  isStunnedState(): boolean {
    return this.isStunned;
  }

  isDead(): boolean {
    return this.currentHp <= 0;
  }

  getEnemyType(): EnemyType {
    return this.enemyType;
  }

  destroy(fromScene?: boolean): void {
    if (this.bleedParticles) {
      this.bleedParticles.destroy();
      this.bleedParticles = null;
    }
    if (this.active) {
      const particles = this.scene.add.particles(this.x, this.y, 'spark_02', {
        quantity: 8,
        speed: { min: 40, max: 100 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.6, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 400,
        tint: 0xff4444
      }).setDepth(30);

      this.scene.time.delayedCall(400, () => particles.destroy());
    }
    super.destroy(fromScene);
  }
}

export default Enemy;
