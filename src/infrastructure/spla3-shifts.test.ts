import { describe, expect, it } from 'vitest';
import { parseShifts } from './spla3-shifts.ts';

const result = (overrides: Record<string, unknown> = {}) => ({
  start_time: '2026-12-28T09:00:00+09:00',
  end_time: '2026-12-30T01:00:00+09:00',
  stage: { name: '難破船ドン・ブラコ', image: 'https://example.com/stage.png' },
  weapons: [{ name: 'ワイドローラー' }, { name: '.96ガロン' }],
  is_big_run: false,
  ...overrides,
});
const start = Date.parse('2026-12-28T09:00:00+09:00');
const end = Date.parse('2026-12-30T01:00:00+09:00');

describe('parseShifts', () => {
  it('API の応答を、ラッキーブキに使う分だけにする', () => {
    expect(parseShifts({ results: [result()] })).toEqual([
      { start, end, weapons: ['ワイドローラー', '.96ガロン'] },
    ]);
  });

  it('知らない名前のブキ（ランダムなど）は除く', () => {
    const weapons = [{ name: 'ランダム' }, { name: 'ワイドローラー' }, null, { name: 1 }];
    expect(parseShifts({ results: [result({ weapons })] })[0]?.weapons).toEqual(['ワイドローラー']);
  });

  it.each([
    ['時刻が読めない', { start_time: 'x' }],
    ['ブキが無い', { weapons: undefined }],
  ])('%s要素は捨てる', (_, overrides) => {
    expect(parseShifts({ results: [result(overrides), null, result()] })).toHaveLength(1);
  });

  it.each([null, {}, { results: 'x' }, 'text'])('%j からは何も返さない', (body) => {
    expect(parseShifts(body)).toEqual([]);
  });
});
