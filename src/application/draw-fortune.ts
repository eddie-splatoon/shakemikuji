import { createDrawer, type Fortune, type Random } from '../domain/fortune.ts';
import { luckyWeapons, type Shift } from '../domain/shift.ts';

export type DrawFortune = () => Fortune;

/** おみくじを 1 回引く関数を作る。ラッキーブキは、引いたときのシフトの編成から選ぶ */
export function createDrawFortune(
  shifts: readonly Shift[],
  now: () => number,
  random: Random,
): DrawFortune {
  const draw = createDrawer(random);
  return () => draw(luckyWeapons(shifts, now()));
}
