import { COMMON_WEAPON_NAMES } from './names.ts';

/** サーモンランのシフト（ラッキーブキに使う分だけ） */
export interface Shift {
  /** エポックミリ秒 */
  start: number;
  end: number;
  weapons: string[];
}

/**
 * ラッキーブキの候補。いまのシフトの編成のブキ（同じ時間帯に複数あれば、先に並んでいるもの）。
 * シフトがわからない・すべてランダムの編成なら、クマサン印を除いたすべてのブキ
 */
export function luckyWeapons(shifts: readonly Shift[], now: number): readonly string[] {
  const current = shifts.find(({ start, end }) => start <= now && now < end);
  return current?.weapons.length ? current.weapons : COMMON_WEAPON_NAMES;
}
