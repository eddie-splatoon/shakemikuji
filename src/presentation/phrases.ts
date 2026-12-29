// 入口（'budoux'）から読み込むと、使わない言語のデータまで入って 400KB ほど増えるので、必要なものだけを直接読み込む
import { model } from '../../node_modules/budoux/module/data/models/ja.js';
import { Parser } from '../../node_modules/budoux/module/parser.js';

const parser = new Parser(model);

// BudouX が途中で分けてしまう言葉。文章を直して変なところで折れるようになったら、ここに足す
const UNBREAKABLE = ['落として', 'やっても', 'うまく', 'どおり', '笑顔', '1か所'];

/**
 * 文章を、折り返してよい文節に分ける。文節で折り返す CSS（word-break: auto-phrase）は Safari などが
 * 対応していないので、自分で分ける（画面と結果の画像で共通）
 */
export function splitPhrases(text: string): string[] {
  const isInsideWord = (position: number) =>
    UNBREAKABLE.some((word) => {
      const start = text.indexOf(word);
      return start >= 0 && start < position && position < start + word.length;
    });
  const breaks = parser.parseBoundaries(text).filter((position) => !isInsideWord(position));
  return [0, ...breaks].map((start, i) => text.slice(start, breaks[i]));
}
