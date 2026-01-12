export enum TagCategory {
  BOSS = 'BOSS',
  COLLEAGUE = 'COLLEAGUE',
  SYSTEM = 'SYSTEM',
  SELF = 'SELF'
}

export interface Tag {
  id: string;
  label: { cn: string; en: string };
  category: TagCategory;
  damage: number;
}

export interface AppState {
  san: number;
  maxSan: number;
  isHibernating: boolean;
  berserkerMode: boolean;
  combo: number;
}

export type SanityAction = 
  | { type: 'DAMAGE'; amount: number }
  | { type: 'HEAL'; amount: number }
  | { type: 'RESET' }
  | { type: 'BERSERK_START' }
  | { type: 'BERSERK_END' }
  | { type: 'COMBO_INC' };

export const MAX_SAN = 100;
export const HIBERNATE_THRESHOLD = 0;