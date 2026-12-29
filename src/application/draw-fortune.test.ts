import { expect, it } from 'vitest';
import { createDrawFortune } from './draw-fortune.ts';

it('ラッキーブキは、引いたときのシフトの編成から選ぶ', () => {
  const shifts = [
    { start: 0, end: 100, weapons: ['ブキA'] },
    { start: 100, end: 200, weapons: ['ブキB'] },
  ];
  let now = 0;
  const draw = createDrawFortune(shifts, () => now, Math.random);
  const drawMany = () => Array.from({ length: 1000 }, () => draw().message).join('\n');

  const first = drawMany();
  expect(first).toContain('ブキA');
  expect(first).not.toContain('ブキB');

  now = 100;
  const second = drawMany();
  expect(second).toContain('ブキB');
  expect(second).not.toContain('ブキA');
});
