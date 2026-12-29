import { expect, it } from 'vitest';
import { FORTUNE_MESSAGES } from '../domain/messages.ts';
import { wrapText } from './result-image.ts';

const measure = (text: string) => text.length;

it('どの文章も、幅に収めて、文字を落とさずに折り返す。行の先頭に句読点を置かない', () => {
  for (const message of Object.values(FORTUNE_MESSAGES).flat()) {
    const lines = wrapText(message, 12, measure);
    expect(lines.join('')).toBe(message);
    for (const line of lines) {
      expect(measure(line)).toBeLessThanOrEqual(12);
      expect(line).not.toMatch(/^[、。！？」]/);
    }
  }
});

it('幅より長い言葉は、文字で折る', () => {
  expect(wrapText('ABCDEFGHIJ', 4, measure)).toEqual(['ABCD', 'EFGH', 'IJ']);
});
