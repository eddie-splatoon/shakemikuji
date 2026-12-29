import { describe, expect, it } from 'vitest';
import { COMMON_WEAPON_NAMES } from './names.ts';
import { luckyWeapons } from './shift.ts';

describe('luckyWeapons', () => {
  const shifts = [
    { start: 0, end: 100, weapons: ['A'] },
    { start: 100, end: 200, weapons: ['B'] },
    { start: 200, end: 300, weapons: [] },
  ];

  it('いまのシフトの編成を返す（終わりの時刻は次のシフト）', () => {
    expect(luckyWeapons(shifts, 99)).toEqual(['A']);
    expect(luckyWeapons(shifts, 100)).toEqual(['B']);
  });

  it('同じ時間帯に複数あれば、先に並んでいるほうを使う', () => {
    expect(luckyWeapons([{ start: 0, end: 200, weapons: ['C'] }, ...shifts], 50)).toEqual(['C']);
  });

  it.each([
    ['ランダムの編成', 250],
    ['取得した範囲の外', 999],
  ])('%sなら、クマサン印を除いた全ブキ', (_, now) => {
    expect(luckyWeapons(shifts, now)).toBe(COMMON_WEAPON_NAMES);
  });
});
