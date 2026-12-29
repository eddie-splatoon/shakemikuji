import type { Fortune } from '../domain/fortune.ts';

export const SITE_URL = 'https://eddie-splatoon.github.io/shakemikuji/';

/** 投稿する文。名前は入れない（入力した名前は、画面に出すだけにするため） */
export const shareText = ({ label, message }: Fortune): string =>
  `シャケみくじを引いたら【${label}】でした！\n「${message}」\n#シャケみくじ #サーモンラン`;

// URLSearchParams は空白を + にする。LINE・Bluesky で + のまま出ないように、encodeURIComponent でそろえる
const withParams = (base: string, params: Record<string, string>): string =>
  `${base}?${Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')}`;

/** 文字とリンクを入れた投稿画面を開く URL。TikTok には同じ仕組みが無いので、結果の画像を渡す（share-panel.ts） */
export function shareUrls(fortune: Fortune): Record<'x' | 'bluesky' | 'line', string> {
  const text = shareText(fortune);
  return {
    x: withParams('https://x.com/intent/tweet', { text, url: SITE_URL }),
    bluesky: withParams('https://bsky.app/intent/compose', { text: `${text}\n${SITE_URL}` }),
    line: withParams('https://social-plugins.line.me/lineit/share', { url: SITE_URL, text }),
  };
}
