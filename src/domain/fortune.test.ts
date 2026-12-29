import { describe, expect, it } from 'vitest';
import { createDrawer, FORTUNES, fillMessage, MESSAGE_MAX_LENGTH, pickFortune } from './fortune.ts';
import { FORTUNE_MESSAGES } from './messages.ts';
import { BOSS_NAMES, COMMON_WEAPON_NAMES, GRIZZCO_WEAPON_NAMES } from './names.ts';

const longest = (names: readonly string[]) => Math.max(...names.map((name) => name.length));

describe('運勢', () => {
  it('良い順に並び、確率の合計は 100 で、中吉がいちばん出やすい', () => {
    expect(FORTUNES.map(({ label }) => label).join(' ')).toBe('大吉 吉 中吉 小吉 末吉 凶 大凶');
    expect(FORTUNES.reduce((sum, { weight }) => sum + weight, 0)).toBe(100);
    expect(FORTUNES.toSorted((a, b) => b.weight - a.weight)[0]?.id).toBe('chukichi');
  });

  it.each([
    [0, 'daikichi'],
    [0.0999, 'daikichi'],
    [0.1, 'kichi'],
    [0.27, 'chukichi'],
    [0.571, 'shokichi'],
    [0.9699, 'kyo'],
    [0.9701, 'daikyo'],
    [0.9999, 'daikyo'],
  ])('random が %f なら %s', (value, id) => {
    expect(pickFortune(() => value).id).toBe(id);
  });
});

describe('文章', () => {
  const all = Object.values(FORTUNE_MESSAGES).flat();

  it('運勢ごとに 20 本あり、重複しない', () => {
    for (const messages of Object.values(FORTUNE_MESSAGES)) expect(messages).toHaveLength(20);
    expect(new Set(all).size).toBe(140);
  });

  it('いちばん長い名前を入れても 50 文字に収まり、知らない置き換えの印が残らない', () => {
    const weapon = longest([...COMMON_WEAPON_NAMES, ...GRIZZCO_WEAPON_NAMES]);
    for (const message of all) {
      const filled = message
        .replace('{boss}', 'あ'.repeat(longest(BOSS_NAMES)))
        .replace('{weapon}', 'あ'.repeat(weapon));
      expect(filled).not.toMatch(/[{}]/);
      expect(filled.length, message).toBeLessThanOrEqual(MESSAGE_MAX_LENGTH);
    }
  });

  it('同じ文にもう出ているオオモノは選ばない', () => {
    const [first] = BOSS_NAMES;
    expect(fillMessage(`${first}と{boss}`, [], () => 0)).toBe(`${first}と${BOSS_NAMES[1]}`);
  });

  it('ラッキーブキは、渡した編成から選ぶ', () => {
    expect(fillMessage('{weapon}です', ['.96ガロン'], Math.random)).toBe('.96ガロンです');
  });
});

describe('createDrawer', () => {
  it('同じ運勢の文章は、20 本を使い切るまでくり返さず、使い切ったら最初から使う', () => {
    // {boss} などの置き換えにも乱数を使うので、運勢を選ぶ回（1 回の抽選の最初）だけ小吉（0.6）に固定する
    let first = true;
    const drawer = createDrawer(() => {
      if (!first) return Math.random();
      first = false;
      return 0.6;
    });
    const draw = () => {
      first = true;
      return drawer(['ブキ']);
    };
    // 置き換えた名前によらず、元の文章を言い当てる
    const templateOf = (message: string) =>
      FORTUNE_MESSAGES.shokichi.findIndex((template) => {
        const [head = '', tail = ''] = template.split(/\{\w+\}/);
        return message.startsWith(head) && message.endsWith(tail);
      });
    for (let round = 0; round < 2; round++) {
      const drawn = Array.from({ length: 20 }, draw);
      expect(drawn.every(({ id, label }) => id === 'shokichi' && label === '小吉')).toBe(true);
      expect(new Set(drawn.map(({ message }) => templateOf(message))).size).toBe(20);
    }
  });
});
