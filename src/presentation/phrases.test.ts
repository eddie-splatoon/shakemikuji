import { expect, it } from 'vitest';
import { FORTUNE_MESSAGES } from '../domain/messages.ts';
import { BOSS_NAMES } from '../domain/names.ts';
import { splitPhrases } from './phrases.ts';

const all = Object.values(FORTUNE_MESSAGES).flat();

it('文節に分ける。BudouX が分けてしまう言葉はつなぐ', () => {
  expect(splitPhrases('全員そろって、笑顔でヘリに乗って帰れるでしょう')).toEqual([
    '全員',
    'そろって、',
    '笑顔で',
    'ヘリに',
    '乗って',
    '帰れるでしょう',
  ]);
  expect(splitPhrases('今日は何をやってもうまくいきます')).toContain('うまく');
});

it('文字を落とさず、オオモノの名前の途中では分けない', () => {
  for (const template of all) {
    for (const boss of template.includes('{boss}') ? BOSS_NAMES : ['']) {
      const message = template.replace('{boss}', boss);
      const phrases = splitPhrases(message);
      expect(phrases.join('')).toBe(message);
      expect(phrases.some((phrase) => phrase.includes(boss))).toBe(true);
    }
  }
});
