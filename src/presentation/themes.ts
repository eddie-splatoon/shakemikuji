import type { FortuneId } from '../domain/fortune.ts';

/** 色。ページ（CSS の変数）と、結果の画像（Canvas）で同じものを使う */
export interface Theme {
  /** ページの地と、うろこの線 */
  bg: string;
  scale: string;
  /** 地の上の文字 */
  fg: string;
  /** 札の地と、運勢の文字・枠 */
  card: string;
  label: string;
  /** 札の文章 */
  text: string;
}

const NAVY = '#1B2145';
const CREAM = '#FFF6E3';

export const IDLE_THEME: Theme = {
  bg: '#FF8F6B',
  scale: '#F97F58',
  fg: NAVY,
  card: CREAM,
  label: '#C73A1D',
  text: NAVY,
};

export const THEMES: Record<FortuneId, Theme> = {
  daikichi: { ...IDLE_THEME, bg: '#FFC928', scale: '#F7B90F', card: '#FFFBEA', label: '#C4122F' },
  kichi: { ...IDLE_THEME, bg: '#FF9A3D', scale: '#F78A27', label: '#D93A20' },
  chukichi: { ...IDLE_THEME, bg: '#FFA3C2', scale: '#F792B4', card: '#FFF5F8', label: '#CE2F70' },
  shokichi: { ...IDLE_THEME, bg: '#74D9A8', scale: '#62CB99', card: '#F3FCF6', label: '#137A51' },
  suekichi: { ...IDLE_THEME, bg: '#86BFF7', scale: '#73B0EC', card: '#F2F8FF', label: '#2060A8' },
  kyo: {
    bg: '#5B4888',
    scale: '#67549A',
    fg: '#F4EEFF',
    card: '#E4DFEE',
    label: '#4B3878',
    text: '#2B2142',
  },
  daikyo: {
    bg: '#1C1020',
    scale: '#2C1B31',
    fg: '#FFE6EA',
    card: '#33182C',
    label: '#FF5F72',
    text: '#FFE6EA',
  },
};
