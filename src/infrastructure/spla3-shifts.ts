import { COMMON_WEAPON_NAMES, GRIZZCO_WEAPON_NAMES } from '../domain/names.ts';
import type { Shift } from '../domain/shift.ts';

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
