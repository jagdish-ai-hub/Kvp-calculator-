export type Lang = 'en' | 'hi';
export interface Amount { slug: string; value: number; en: string; hi: string }
export interface Route { key: string; path: string; amount?: Amount }
