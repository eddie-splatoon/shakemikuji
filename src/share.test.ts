import { expect, it } from 'vitest';
import type { Fortune } from './fortune/fortune.ts';
import { SITE_URL, shareText, shareUrls } from './share.ts';

const fortune: Fortune = {
  id: 'daikichi',
  label: '大吉',
  message: '今日 & 明日は 100% うまくいく #1',
};

it('X と LINE は文とリンクを分けて、Bluesky は文の中にリンクを入れて渡す', () => {
  const urls = Object.entries(shareUrls(fortune)).map(([name, url]) => [name, new URL(url)]);
  const { x, bluesky, line } = Object.fromEntries(urls) as Record<string, URL>;

  expect(x?.origin).toBe('https://x.com');
  expect(x?.searchParams.get('text')).toBe(shareText(fortune));
  expect(x?.searchParams.get('url')).toBe(SITE_URL);

  expect(bluesky?.origin).toBe('https://bsky.app');
  expect(bluesky?.searchParams.get('text')).toBe(`${shareText(fortune)}\n${SITE_URL}`);

  expect(line?.origin).toBe('https://social-plugins.line.me');
  expect(line?.searchParams.get('text')).toBe(shareText(fortune));
  expect(line?.searchParams.get('url')).toBe(SITE_URL);
});

it('いちばん長い文章でも、X の文字数（全角 140 文字）に収まる', () => {
  // リンクは 23 文字（半角）として数えられる
  const text = shareText({ ...fortune, message: 'あ'.repeat(50) });
  expect(text.length * 2 + 1 + 23).toBeLessThanOrEqual(280);
});
