import { FORTUNE_MESSAGES } from './messages.ts';
import { BOSS_NAMES, COMMON_WEAPON_NAMES } from './names.ts';

export type FortuneId = keyof typeof FORTUNE_MESSAGES;

export interface FortuneDefinition {
  id: FortuneId;
  label: string;
  /** 出る確率（%）。合計 100 */
  weight: number;
}

/** 運勢（良い順）。中吉がいちばん出やすく、両端に行くほど出にくい */
export const FORTUNES: readonly FortuneDefinition[] = [
  { id: 'daikichi', label: '大吉', weight: 10 },
  { id: 'kichi', label: '吉', weight: 17 },
  { id: 'chukichi', label: '中吉', weight: 30 },
  { id: 'shokichi', label: '小吉', weight: 20 },
  { id: 'suekichi', label: '末吉', weight: 12 },
  { id: 'kyo', label: '凶', weight: 8 },
  { id: 'daikyo', label: '大凶', weight: 3 },
];

/** 引いた結果 */
export interface Fortune {
  id: FortuneId;
  label: string;
  message: string;
}

/** みくじ箱を振る時間。この後に結果を見せる（効果音・style.css の --shake と同じ） */
export const SHAKE_MS = 2600;
/** 文章の長さ（{boss} / {weapon} を置き換えた後） */
export const MESSAGE_MAX_LENGTH = 50;

type Random = () => number;

const pickOne = <T>(items: readonly T[], random: Random): T =>
  items[Math.min(items.length - 1, Math.floor(random() * items.length))] as T;

/** 確率に従って運勢を選ぶ。random は 0 以上 1 未満 */
export function pickFortune(random: Random = Math.random): FortuneDefinition {
  let rest = random() * FORTUNES.reduce((sum, fortune) => sum + fortune.weight, 0);
  for (const fortune of FORTUNES) {
    rest -= fortune.weight;
    if (rest < 0) return fortune;
  }
  return FORTUNES.at(-1) as FortuneDefinition;
}

/** 文章の {boss} / {weapon} を名前に置き換える。{boss} には、同じ文にもう出ているオオモノを選ばない */
export const fillMessage = (
  template: string,
  weaponNames: readonly string[] = COMMON_WEAPON_NAMES,
  random: Random = Math.random,
): string =>
  template
    .replace('{boss}', () =>
      pickOne(
        BOSS_NAMES.filter((name) => !template.includes(name)),
        random,
      ),
    )
    .replace('{weapon}', () => pickOne(weaponNames, random));

/** おみくじを引く関数を作る。同じ運勢の文章は、使い切るまでくり返さない */
export function createDrawer(random: Random = Math.random) {
  const unused = new Map<FortuneId, string[]>();
  return (weaponNames: readonly string[]): Fortune => {
    const { id, label } = pickFortune(random);
    let rest = unused.get(id) ?? [];
    if (rest.length === 0) rest = [...FORTUNE_MESSAGES[id]];
    const template = pickOne(rest, random);
    unused.set(
      id,
      rest.filter((message) => message !== template),
    );
    return { id, label, message: fillMessage(template, weaponNames, random) };
  };
}
