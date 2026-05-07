import Phaser from 'phaser';
import { CharacterType, CHARACTERS, getCharacterDef } from '../characters';
import { getSaves, getMaxSlots, SaveSlot } from '../save-manager';

export interface GameSettings {
  difficulty: 'easy' | 'normal' | 'hard';
  sfxVolume: number;
  musicVolume: number;
  selectedCharacter: CharacterType;
}

const SETTINGS_KEY = 'bomberrogue_settings';

export const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'normal',
  sfxVolume: 0.4,
  musicVolume: 0.3,
  selectedCharacter: 'warrior'
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

export class MenuScene extends Phaser.Scene {
  private settings: GameSettings;
  private menuObjects: Phaser.GameObjects.GameObject[] = [];
  private slotSelectObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: 'MenuScene' });
    this.settings = loadSettings();
  }

  create(): void {
    this.menuObjects = [];

    this.add.rectangle(400, 300, 800, 600, 0x1a1a2e);

    const title = this.add.text(400, 50, 'BomberRogue', {
      fontSize: '40px',
      color: '#fbbf24',
      fontFamily: 'monospace',
      stroke: '#000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(400, 85, 'Roguelike Bomber Game', {
      fontSize: '12px',
      color: '#94a3b8',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    // Character selection
    this.add.text(400, 115, '选择角色', {
      fontSize: '16px',
      color: '#60a5fa',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    CHARACTERS.forEach((ch, i) => {
      const x = 100 + i * 170;
      const y = 165;
      const isSelected = this.settings.selectedCharacter === ch.id;

      const cardBg = this.add.rectangle(x, y, 150, 80, isSelected ? 0x334155 : 0x1e293b, 0.95)
        .setInteractive({ useHandCursor: true });
      const cardBorder = this.add.rectangle(x, y, 154, 84)
        .setStrokeStyle(isSelected ? 3 : 1, isSelected ? 0x60a5fa : 0x475569)
        .setFillStyle(0x000000, 0);

      const avatar = this.add.circle(x, y - 18, 14, ch.color);

      const nameText = this.add.text(x, y + 2, ch.name, {
        fontSize: '14px',
        color: '#fff',
        fontFamily: 'monospace',
        stroke: '#000',
        strokeThickness: 2
      }).setOrigin(0.5);

      const descText = this.add.text(x, y + 18, ch.desc, {
        fontSize: '9px',
        color: '#94a3b8',
        fontFamily: 'monospace',
        wordWrap: { width: 140 }
      }).setOrigin(0.5);

      cardBg.on('pointerdown', () => {
        this.settings.selectedCharacter = ch.id;
        saveSettings(this.settings);
        this.scene.restart();
      });

      cardBg.on('pointerover', () => {
        if (!isSelected) cardBg.setFillStyle(0x2d3a50);
      });

      cardBg.on('pointerout', () => {
        if (!isSelected) cardBg.setFillStyle(0x1e293b);
      });

      this.menuObjects.push(cardBg, cardBorder, avatar, nameText, descText);
    });

    // Difficulty selection
    this.add.text(400, 225, '难度选择', {
      fontSize: '16px',
      color: '#60a5fa',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    const difficulties: { key: GameSettings['difficulty']; label: string; desc: string }[] = [
      { key: 'easy', label: '简单', desc: '伤害减半，敌人较少' },
      { key: 'normal', label: '普通', desc: '标准难度' },
      { key: 'hard', label: '困难', desc: '伤害翻倍，敌人更多' }
    ];

    difficulties.forEach((d, i) => {
      const x = 180 + i * 220;
      const y = 260;
      const isSelected = this.settings.difficulty === d.key;

      const btn = this.add.rectangle(x, y, 180, 50, isSelected ? 0x22c55e : 0x334155, 0.9)
        .setInteractive({ useHandCursor: true });

      const label = this.add.text(x, y - 8, d.label, {
        fontSize: '16px',
        color: '#fff',
        fontFamily: 'monospace',
        stroke: '#000',
        strokeThickness: 2
      }).setOrigin(0.5);

      const desc = this.add.text(x, y + 10, d.desc, {
        fontSize: '9px',
        color: '#cbd5e1',
        fontFamily: 'monospace'
      }).setOrigin(0.5);

      btn.on('pointerdown', () => {
        this.settings.difficulty = d.key;
        saveSettings(this.settings);
        this.scene.restart();
      });

      btn.on('pointerover', () => {
        if (!isSelected) btn.setFillStyle(0x475569);
      });

      btn.on('pointerout', () => {
        if (!isSelected) btn.setFillStyle(0x334155);
      });

      this.menuObjects.push(btn, label, desc);
    });

    // Volume settings
    this.add.text(400, 310, '音量设置', {
      fontSize: '16px',
      color: '#60a5fa',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.createVolumeSlider(400, 340, '音效', this.settings.sfxVolume, (val) => {
      this.settings.sfxVolume = val;
      saveSettings(this.settings);
    });

    this.createVolumeSlider(400, 370, '音乐', this.settings.musicVolume, (val) => {
      this.settings.musicVolume = val;
      saveSettings(this.settings);
    });

    // Buttons
    const saves = getSaves();
    const hasSaves = saves.some(s => s !== null);

    const startBtn = this.add.rectangle(400, 430, 280, 45, 0x22c55e, 0.9)
      .setInteractive({ useHandCursor: true });

    const startLabel = this.add.text(400, 430, '新游戏', {
      fontSize: '20px',
      color: '#fff',
      fontFamily: 'monospace',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0x16a34a));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0x22c55e));
    startBtn.on('pointerdown', () => {
      this.showSlotSelect(false);
    });

    this.menuObjects.push(startBtn, startLabel);

    if (hasSaves) {
      const contBtn = this.add.rectangle(400, 490, 280, 45, 0x3b82f6, 0.9)
        .setInteractive({ useHandCursor: true });

      const contLabel = this.add.text(400, 490, '继续游戏', {
        fontSize: '20px',
        color: '#fff',
        fontFamily: 'monospace',
        stroke: '#000',
        strokeThickness: 3
      }).setOrigin(0.5);

      contBtn.on('pointerover', () => contBtn.setFillStyle(0x2563eb));
      contBtn.on('pointerout', () => contBtn.setFillStyle(0x3b82f6));
      contBtn.on('pointerdown', () => {
        this.showSlotSelect(true);
      });

      this.menuObjects.push(contBtn, contLabel);
    }
  }

  private showSlotSelect(isLoad: boolean): void {
    for (const obj of this.menuObjects) {
      if ('setVisible' in obj) (obj as any).setVisible(false);
    }
    this.slotSelectObjects = [];

    const blocker = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7)
      .setInteractive().setDepth(10);
    this.slotSelectObjects.push(blocker);

    const bg = this.add.rectangle(400, 300, 600, 480, 0x0f172a, 0.95)
      .setDepth(11);
    this.slotSelectObjects.push(bg);

    const title = this.add.text(400, 75, isLoad ? '选择存档' : '新游戏 - 选择档位', {
      fontSize: '24px',
      color: '#fbbf24',
      fontFamily: 'monospace',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(12);
    this.slotSelectObjects.push(title);

    const saves = getSaves();
    const charColors: Record<string, string> = { warrior: '#ef4444', rogue: '#a855f7', mage: '#3b82f6', tank: '#22c55e' };

    for (let i = 0; i < getMaxSlots(); i++) {
      const slot = saves[i];
      const y = 130 + i * 50;

      if (slot) {
        const cardBg = this.add.rectangle(400, y, 520, 42, 0x1e293b, 0.9)
          .setInteractive({ useHandCursor: true })
          .setDepth(12);
        this.slotSelectObjects.push(cardBg);

        const dateText = this.add.text(120, y - 8, slot.date, {
          fontSize: '11px', color: '#64748b', fontFamily: 'monospace'
        }).setDepth(13);
        this.slotSelectObjects.push(dateText);

        const infoText = this.add.text(120, y + 6, `${slot.charName} | 波次 ${slot.wave} | HP ${slot.hp}/${slot.maxHp}`, {
          fontSize: '12px', color: charColors[slot.charType] || '#fff', fontFamily: 'monospace'
        }).setDepth(13);
        this.slotSelectObjects.push(infoText);

        const waveText = this.add.text(580, y, `${slot.difficulty === 'easy' ? '简单' : slot.difficulty === 'hard' ? '困难' : '普通'}`, {
          fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace'
        }).setOrigin(1, 0.5).setDepth(13);
        this.slotSelectObjects.push(waveText);

        cardBg.on('pointerover', () => cardBg.setFillStyle(0x334155));
        cardBg.on('pointerout', () => cardBg.setFillStyle(0x1e293b));
        cardBg.on('pointerdown', (p: any, lx: any, ly: any, ev: any) => {
          ev.stopPropagation();
          if (isLoad) {
            this.scene.start('GameScene', { settings: this.settings, loadSave: true, slotId: i });
          } else {
            this.scene.start('GameScene', { settings: this.settings, slotId: i });
          }
        });
      } else {
        const cardBg = this.add.rectangle(400, y, 520, 42, 0x1e293b, isLoad ? 0.3 : 0.6)
          .setInteractive({ useHandCursor: true })
          .setDepth(12);
        this.slotSelectObjects.push(cardBg);

        const emptyText = this.add.text(400, y, `空档位 ${i + 1}`, {
          fontSize: '13px', color: isLoad ? '#334155' : '#64748b', fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(13);
        this.slotSelectObjects.push(emptyText);

        if (!isLoad) {
          cardBg.on('pointerover', () => cardBg.setFillStyle(0x334155));
          cardBg.on('pointerout', () => cardBg.setFillStyle(0x1e293b, 0.6));
          cardBg.on('pointerdown', (p: any, lx: any, ly: any, ev: any) => {
            ev.stopPropagation();
            this.scene.start('GameScene', { settings: this.settings, slotId: i });
          });
        }
      }
    }

    const backBtn = this.add.rectangle(400, 445, 200, 36, 0x1e293b, 0.9)
      .setInteractive({ useHandCursor: true }).setDepth(12);
    const backTxt = this.add.text(400, 445, '返回', {
      fontSize: '16px', color: '#94a3b8', fontFamily: 'monospace', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(13);
    backBtn.on('pointerover', () => backBtn.setFillStyle(0x334155));
    backBtn.on('pointerout', () => backBtn.setFillStyle(0x1e293b));
    backBtn.on('pointerdown', (p: any, lx: any, ly: any, ev: any) => {
      ev.stopPropagation();
      for (const obj of this.slotSelectObjects) obj.destroy();
      this.slotSelectObjects = [];
      for (const obj of this.menuObjects) {
        if ('setVisible' in obj) (obj as any).setVisible(true);
      }
    });
    this.slotSelectObjects.push(backBtn, backTxt);
  }

  private createVolumeSlider(x: number, y: number, label: string, value: number, onChange: (val: number) => void): void {
    this.add.text(x - 130, y, label, {
      fontSize: '13px',
      color: '#fff',
      fontFamily: 'monospace'
    }).setOrigin(0, 0.5);

    const barWidth = 160;
    const barBg = this.add.rectangle(x + 40, y, barWidth, 10, 0x334155);
    const barFill = this.add.rectangle(x + 40 - barWidth / 2, y, barWidth * value, 10, 0x22c55e)
      .setOrigin(0, 0.5);

    const volText = this.add.text(x + 40 + barWidth / 2 + 12, y, `${Math.round(value * 100)}%`, {
      fontSize: '11px',
      color: '#94a3b8',
      fontFamily: 'monospace'
    }).setOrigin(0, 0.5);

    barBg.setInteractive({ useHandCursor: true });

    barBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const localX = pointer.x - (x + 40 - barWidth / 2);
      const newVal = Phaser.Math.Clamp(localX / barWidth, 0, 1);
      onChange(newVal);
      barFill.width = barWidth * newVal;
      volText.setText(`${Math.round(newVal * 100)}%`);
    });
  }
}

export default MenuScene;
