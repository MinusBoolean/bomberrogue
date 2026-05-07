export type CharacterType = 'warrior' | 'rogue' | 'mage' | 'tank';

export type AttackStyle = 'melee' | 'ranged' | 'aoe' | 'slam';

export interface CharacterDef {
  id: CharacterType;
  name: string;
  desc: string;
  color: number;
  hp: number;
  speed: number;
  attackDamage: number;
  attackCooldown: number;
  attackRange: number;
  pickupRange: number;
  attackStyle: AttackStyle;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'warrior',
    name: '战士',
    desc: '近战剑击，穿透敌人',
    color: 0xef4444,
    hp: 130,
    speed: 150,
    attackDamage: 35,
    attackCooldown: 600,
    attackRange: 45,
    pickupRange: 35,
    attackStyle: 'melee'
  },
  {
    id: 'rogue',
    name: '刺客',
    desc: '远程飞刀，单体高伤',
    color: 0xa855f7,
    hp: 80,
    speed: 200,
    attackDamage: 25,
    attackCooldown: 900,
    attackRange: 200,
    pickupRange: 45,
    attackStyle: 'ranged'
  },
  {
    id: 'mage',
    name: '法师',
    desc: '法术在敌人位置爆炸',
    color: 0x3b82f6,
    hp: 90,
    speed: 150,
    attackDamage: 20,
    attackCooldown: 1500,
    attackRange: 250,
    pickupRange: 40,
    attackStyle: 'aoe'
  },
  {
    id: 'tank',
    name: '坦克',
    desc: '重剑横扫，大范围伤害',
    color: 0x22c55e,
    hp: 200,
    speed: 110,
    attackDamage: 45,
    attackCooldown: 1800,
    attackRange: 55,
    pickupRange: 30,
    attackStyle: 'slam'
  }
];

export function getCharacterDef(id: CharacterType): CharacterDef {
  return CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
}
