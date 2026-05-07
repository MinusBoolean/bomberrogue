import { CharacterType, getCharacterDef } from './characters';

export interface SaveSlot {
  id: number;
  timestamp: number;
  date: string;
  charType: CharacterType;
  charName: string;
  wave: number;
  enemiesKilled: number;
  weather: string;
  hp: number;
  maxHp: number;
  difficulty: string;
}

const SAVES_KEY = 'bomberrogue_saves';
const MAX_SLOTS = 6;

export function getSaves(): (SaveSlot | null)[] {
  try {
    const raw = localStorage.getItem(SAVES_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return new Array(MAX_SLOTS).fill(null);
}

export function saveToSlot(slotId: number, data: {
  wave: number;
  enemiesKilled: number;
  weather: string;
  charType: CharacterType;
  difficulty: string;
  hp: number;
  maxHp: number;
}): void {
  const saves = getSaves();
  const def = getCharacterDef(data.charType);
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  saves[slotId] = {
    id: slotId,
    timestamp: now.getTime(),
    date: dateStr,
    charType: data.charType,
    charName: def.name,
    wave: data.wave,
    enemiesKilled: data.enemiesKilled,
    weather: data.weather,
    hp: data.hp,
    maxHp: data.maxHp,
    difficulty: data.difficulty
  };

  localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
}

export function deleteSlot(slotId: number): void {
  const saves = getSaves();
  saves[slotId] = null;
  localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
}

export function getSlotRaw(slotId: number): any {
  try {
    const raw = localStorage.getItem(`bomberrogue_slot_${slotId}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export function saveSlotRaw(slotId: number, data: any): void {
  localStorage.setItem(`bomberrogue_slot_${slotId}`, JSON.stringify(data));
}

export function deleteSlotRaw(slotId: number): void {
  localStorage.removeItem(`bomberrogue_slot_${slotId}`);
}

export function getMaxSlots(): number {
  return MAX_SLOTS;
}
