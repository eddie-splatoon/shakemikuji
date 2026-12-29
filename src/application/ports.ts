// 外側（ブラウザの機能）に任せること。実装は infrastructure に置き、composition.ts でつなぐ
import type { FortuneId } from '../domain/fortune.ts';

export interface SoundPlayer {
  /** 1 回分の効果音を鳴らす。revealAfterMs は、押してから結果を見せるまでの時間 */
  play(fortune: FortuneId, revealAfterMs: number): void;
  /** 予約済みの音ごと止める */
  stop(): void;
}

/** 効果音を鳴らすかどうかの設定 */
export interface SoundPreference {
  load(): boolean;
  save(enabled: boolean): void;
}

export interface ShareSheet {
  /** 共有メニューに画像を渡す。渡せた・閉じられただけなら true、使えない・失敗したなら false */
  share(image: File): Promise<boolean>;
}
