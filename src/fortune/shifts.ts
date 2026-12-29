import { COMMON_WEAPON_NAMES, GRIZZCO_WEAPON_NAMES } from './names.ts';

/** サーモンランのシフト（ラッキーブキに使う分だけ） */
export interface Shift {
  /** エポックミリ秒 */
  start: number;
  end: number;
  weapons: string[];
}

const KNOWN_WEAPONS = new Set([...COMMON_WEAPON_NAMES, ...GRIZZCO_WEAPON_NAMES]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Spla3 API の応答をシフトに変換する。非公式 API なので、形が想定と違う要素は捨てる。
 * 知らない名前（「ランダム」など）のブキは除く
 */
export function parseShifts(body: unknown): Shift[] {
  const results = isRecord(body) && Array.isArray(body.results) ? body.results : [];
  return results.flatMap((result) => {
    if (!isRecord(result) || !Array.isArray(result.weapons)) return [];
    const start = Date.parse(String(result.start_time));
    const end = Date.parse(String(result.end_time));
    if (Number.isNaN(start) || Number.isNaN(end)) return [];
    const weapons = result.weapons.flatMap((weapon) =>
      isRecord(weapon) && typeof weapon.name === 'string' && KNOWN_WEAPONS.has(weapon.name)
        ? [weapon.name]
        : [],
    );
    return [{ start, end, weapons }];
  });
}

/**
 * ラッキーブキの候補。いまのシフトの編成のブキ（同じ時間帯に複数あれば、先に並んでいるもの）。
 * シフトがわからない・すべてランダムの編成なら、クマサン印を除いたすべてのブキ
 */
export function luckyWeapons(shifts: readonly Shift[], now: number): readonly string[] {
  const current = shifts.find(({ start, end }) => start <= now && now < end);
  return current?.weapons.length ? current.weapons : COMMON_WEAPON_NAMES;
}
