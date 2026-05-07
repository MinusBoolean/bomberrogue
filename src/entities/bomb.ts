import { Player } from './player';

export class Bomb extends Phaser.Physics.Arcade.Sprite {
  private target: Phaser.GameObjects.GameObject | null = null;
  private speed: number = 400;
  private range: number = 400;
  private startX: number = 0;
  private startY: number = 0;
  private isExploding: boolean = false;
  private sceneRef: Phaser.Scene;
  private config: { damage: number; range: number } = { damage: 25, range: 60 };
  private attackStyle: string = 'normal';
  private trailTimer: number = 0;
  private bombTrail: Phaser.GameObjects.Image[] = [];
  private hitEnemies: Set<number> = new Set();

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.sceneRef = scene;
    this.startX = x;
    this.startY = y;

    scene.add.existing(this);
  }

  setConfig(damage: number, range: number): this {
    this.config = { damage, range };
    this.range = range * 5;
    return this;
  }

  setAttackStyle(style: string): this {
    this.attackStyle = style;
    this.applyStyleVisual();
    return this;
  }

  setTarget(target: Phaser.GameObjects.GameObject): this {
    this.target = target;
    return this;
  }

  private applyStyleVisual(): void {
    switch (this.attackStyle) {
      case 'pierce':
        // Warrior: larger, golden-tinted bomb
        this.setScale(1.3);
        this.setTint(0xfbbf24);
        break;
      case 'normal':
        // Rogue: smaller, faster-looking
        this.setScale(0.9);
        this.setTint(0xa855f7);
        break;
      case 'chain':
        // Mage: glowing blue orb
        this.setTexture('vfx-magic-orb');
        this.setScale(1.2);
        this.setTint(0x60a5fa);
        break;
      case 'mine':
        // Tank: heavy, dark bomb that stays put
        this.setScale(1.5);
        this.setTint(0x22c55e);
        break;
    }
  }

  update(delta: number): void {
    if (!this.active || !this.visible || this.isExploding) return;

    if (this.attackStyle === 'mine') {
      // Mines stay on the ground and pulse
      this.trailTimer += delta;
      const pulse = 1.0 + Math.sin(this.trailTimer * 0.005) * 0.15;
      this.setScale(1.5 * pulse);

      // Mine danger zone indicator
      if (this.trailTimer > 500) {
        this.showMineRange();
      }
      return;
    }

    if (this.target && (this.target as any).active) {
      const targetX = (this.target as any).x;
      const targetY = (this.target as any).y;
      const dx = targetX - this.x;
      const dy = targetY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 10) {
        this.x += (dx / dist) * this.speed * (delta / 1000);
        this.y += (dy / dist) * this.speed * (delta / 1000);

        // Rotation while flying
        this.rotation += 0.15;

        // Style-specific trail
        this.trailTimer += delta;
        if (this.trailTimer > 50) {
          this.trailTimer = 0;
          this.spawnTrail();
        }
      } else {
        this.explode();
      }
    }

    const distFromStart = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (distFromStart >= this.range) {
      this.explode();
    }

    if (this.x < 0 || this.x > 1600 || this.y < 0 || this.y > 1200) {
      this.explode();
    }
  }

  private spawnTrail(): void {
    let tint = 0xffffff;
    let scale = 0.4;
    let alpha = 0.5;

    switch (this.attackStyle) {
      case 'pierce':
        tint = 0xfbbf24;
        scale = 0.5;
        alpha = 0.6;
        break;
      case 'normal':
        tint = 0xa855f7;
        scale = 0.3;
        alpha = 0.4;
        break;
      case 'chain':
        tint = 0x60a5fa;
        scale = 0.35;
        alpha = 0.5;
        break;
    }

    const trail = this.sceneRef.add.image(this.x, this.y, 'vfx-dust')
      .setScale(scale)
      .setAlpha(alpha)
      .setTint(tint)
      .setDepth(8);

    this.sceneRef.tweens.add({
      targets: trail,
      alpha: 0,
      scale: scale * 2,
      duration: 200,
      onComplete: () => trail.destroy()
    });
  }

  private showMineRange(): void {
    // Red danger circle around mine
    const dangerZone = this.sceneRef.add.image(this.x, this.y, 'vfx-mine-glow')
      .setScale(0.5)
      .setAlpha(0.3)
      .setDepth(7);

    this.sceneRef.tweens.add({
      targets: dangerZone,
      alpha: 0.1,
      scale: 1.0,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    // Auto-explode after delay if no enemy nearby
    this.sceneRef.time.delayedCall(5000, () => {
      if (this.active && !this.isExploding) {
        this.explode();
      }
    });
  }

  explode(): void {
    if (this.isExploding || !this.active) return;
    this.isExploding = true;

    const style = this.attackStyle;
    let explosionScale = 0.6;
    let explosionTint = 0xffffff;
    let explosionDuration = 250;

    switch (style) {
      case 'pierce':
        // Piercing explosion: elongated in one direction
        explosionScale = 0.8;
        explosionTint = 0xfbbf24;
        this.createDirectionalExplosion();
        break;
      case 'normal':
        // Fast small explosion
        explosionScale = 0.5;
        explosionTint = 0xa855f7;
        explosionDuration = 150;
        break;
      case 'chain':
        // Chain explosion: wider area, blue
        explosionScale = 1.0;
        explosionTint = 0x60a5fa;
        this.createChainExplosion();
        break;
      case 'mine':
        // Heavy mine explosion: big screen shake
        explosionScale = 1.2;
        explosionTint = 0x22c55e;
        explosionDuration = 350;
        this.sceneRef.cameras.main.shake(200, 0.015);
        break;
      default:
        explosionScale = 0.6;
        break;
    }

    const explosion = this.sceneRef.add.image(this.x, this.y, 'explosion')
      .setScale(0.1)
      .setAlpha(0.9)
      .setDepth(20)
      .setTint(explosionTint);

    this.sceneRef.tweens.add({
      targets: explosion,
      scale: explosionScale,
      alpha: 0,
      duration: explosionDuration,
      onComplete: () => explosion.destroy()
    });

    this.setActive(false);
    this.setVisible(false);

    const scene = this.sceneRef as any;
    if (scene.player && typeof scene.player.decrementActiveBombs === 'function') {
      scene.player.decrementActiveBombs();
    }
  }

  private createDirectionalExplosion(): void {
    // Warrior: elongated explosion in movement direction
    const angle = Math.atan2(this.y - this.startY, this.x - this.startX);
    for (let i = 0; i < 3; i++) {
      const offset = (i + 1) * 20;
      const ex = this.x + Math.cos(angle) * offset;
      const ey = this.y + Math.sin(angle) * offset;

      const spark = this.sceneRef.add.image(ex, ey, 'explosion')
        .setScale(0.3)
        .setAlpha(0.7)
        .setDepth(20)
        .setTint(0xfbbf24);

      this.sceneRef.tweens.add({
        targets: spark,
        scale: 0.5,
        alpha: 0,
        duration: 200,
        delay: i * 50,
        onComplete: () => spark.destroy()
      });
    }
  }

  private createChainExplosion(): void {
    // Mage: chain lightning effect to nearby enemies
    const scene = this.sceneRef as any;
    if (scene.enemies) {
      let chainDelay = 50;
      let chainCount = 0;
      for (const enemy of scene.enemies) {
        if (!enemy.active || chainCount >= 2) break;
        const dist = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y);
        if (dist < 100) {
          chainCount++;
          const chainVfx = this.sceneRef.add.image(this.x, this.y, 'vfx-chain-lightning')
            .setScale(0.8)
            .setAlpha(0.8)
            .setDepth(15);

          this.sceneRef.tweens.add({
            targets: chainVfx,
            x: enemy.x,
            y: enemy.y,
            alpha: 0,
            duration: 200,
            delay: chainDelay,
            onComplete: () => {
              chainVfx.destroy();
              // Small explosion at chain target
              const miniExp = this.sceneRef.add.image(enemy.x, enemy.y, 'explosion')
                .setScale(0.3)
                .setAlpha(0.6)
                .setDepth(20)
                .setTint(0x60a5fa);
              this.sceneRef.tweens.add({
                targets: miniExp,
                scale: 0.5,
                alpha: 0,
                duration: 200,
                onComplete: () => miniExp.destroy()
              });
            }
          });
          chainDelay += 100;
        }
      }
    }
  }

  destroy(fromScene?: boolean): void {
    super.destroy(fromScene);
  }
}

export default Bomb;
