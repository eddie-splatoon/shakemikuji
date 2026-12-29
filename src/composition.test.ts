import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { startShakemikuji } from './composition.ts';
import { SHAKE_MS } from './presentation/app.ts';

vi.mock('./presentation/result-image.ts', () => ({
  renderResultImage: vi.fn(async () => new Blob(['png'], { type: 'image/png' })),
}));

const $ = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const page = readFileSync('index.html', 'utf8');

let touch = false;
const share = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  touch = false;
  share.mockReset().mockResolvedValue(undefined);
  localStorage.clear();
  document.body.innerHTML = new DOMParser().parseFromString(page, 'text/html').body.innerHTML;
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('coarse') ? touch : false,
  }));
  vi.stubGlobal('navigator', { canShare: () => true, share });
  URL.createObjectURL = () => 'blob:image';
  URL.revokeObjectURL = () => {};
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const draw = () => $('#submit').click();

it('箱を振り終わってから、名前と結果を出す', () => {
  startShakemikuji([], () => 0);
  $<HTMLInputElement>('#name').value = ' <b>エディ</b> ';
  draw();
  vi.advanceTimersByTime(SHAKE_MS - 1);
  expect($('#stage').dataset.state).toBe('shaking');
  expect($('#result').textContent).toBe('');

  vi.advanceTimersByTime(1);
  expect($('#stage').dataset.state).toBe('revealed');
  // 名前は文字として出す（タグとして扱わない）
  expect($('.slip-name').textContent).toBe('<b>エディ</b>さんの今日の運勢は');
  expect($('.slip-label').textContent).toBe('大吉');
  expect($('#share').hidden).toBe(false);
});

it('名前が無くても引ける。共有する文には名前を入れない', () => {
  startShakemikuji([], () => 0);
  draw();
  vi.advanceTimersByTime(SHAKE_MS);
  expect($('.slip-name').textContent).toBe('今日の運勢は');

  $<HTMLInputElement>('#name').value = 'エディ';
  draw();
  vi.advanceTimersByTime(SHAKE_MS);
  expect($('.slip-name').textContent).toBe('エディさんの今日の運勢は');
  const hrefs = [...document.querySelectorAll<HTMLAnchorElement>('#share a')].map(({ href }) =>
    decodeURIComponent(href),
  );
  expect(hrefs).toHaveLength(3);
  for (const href of hrefs) {
    expect(href).toContain('【大吉】');
    expect(href).not.toContain('エディ');
  }
});

it('振っている間に押しても、引き直さない。結果が出たら何度でも引ける', () => {
  startShakemikuji([], () => 0);
  draw();
  vi.advanceTimersByTime(SHAKE_MS / 2);
  draw();
  vi.advanceTimersByTime(SHAKE_MS / 2);
  expect($('#stage').dataset.state).toBe('revealed');
  const first = $('.slip-message').textContent;

  draw();
  expect($('#share').hidden).toBe(true);
  vi.advanceTimersByTime(SHAKE_MS);
  expect($('.slip-message').textContent).not.toBe(first);
});

it('投げ銭の案内は、結果が出ている間だけ見せる', () => {
  startShakemikuji([], () => 0);
  expect($('#support').hidden).toBe(true);
  draw();
  expect($('#support').hidden).toBe(true);
  vi.advanceTimersByTime(SHAKE_MS);
  expect($('#support').hidden).toBe(false);

  draw();
  expect($('#support').hidden).toBe(true);
});

it('投げ銭のリンクは、結果の下とフッターで同じ、作者の OFUSE のページを開く', () => {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href*="ofuse.me"]')];
  expect(links.map((link) => link.closest('#support, footer')?.tagName)).toEqual([
    'SECTION',
    'FOOTER',
  ]);
  expect(new Set(links.map(({ href }) => href)).size).toBe(1);
  // トップページ（URL を入れ忘れた状態）のまま公開しない
  expect(links[0]?.href).toMatch(/^https:\/\/ofuse\.me\/.+/);
  for (const link of links) {
    expect(link.target).toBe('_blank');
    expect(link.relList.contains('noopener')).toBe(true);
  }
});

it('箱を押しても引ける', () => {
  startShakemikuji([]);
  $('.box').click();
  expect($('#stage').dataset.state).toBe('shaking');
});

it('音の設定を覚える', () => {
  startShakemikuji([]);
  $('#sound').click();
  expect($('#sound').getAttribute('aria-pressed')).toBe('false');
  expect(localStorage.getItem('shakemikuji-sound')).toBe('off');
});

it('TikTok は、スマホでは共有メニューに画像を渡す', async () => {
  touch = true;
  startShakemikuji([], () => 0);
  draw();
  vi.advanceTimersByTime(SHAKE_MS);
  $('[data-share="tiktok"]').click();
  await vi.waitFor(() => expect(share).toHaveBeenCalledOnce());
  expect(share.mock.calls[0]?.[0].files[0].type).toBe('image/png');
  expect($<HTMLDialogElement>('#image-dialog').open).toBe(false);
});

it.each([
  ['パソコンでは', false, undefined],
  ['共有メニューが失敗したら', true, new DOMException('', 'NotAllowedError')],
])('TikTok は、%s画像を保存する画面を出す', async (_, isTouch, error) => {
  touch = isTouch;
  if (error) share.mockRejectedValue(error);
  startShakemikuji([], () => 0);
  draw();
  vi.advanceTimersByTime(SHAKE_MS);
  $('[data-share="tiktok"]').click();
  await vi.waitFor(() => expect($<HTMLDialogElement>('#image-dialog').open).toBe(true));
  expect($('#image-hint').textContent).toContain('TikTok');
});

it('共有メニューを閉じただけなら、何も出さない', async () => {
  touch = true;
  share.mockRejectedValue(new DOMException('', 'AbortError'));
  startShakemikuji([], () => 0);
  draw();
  vi.advanceTimersByTime(SHAKE_MS);
  $('[data-share="tiktok"]').click();
  await vi.waitFor(() => expect(share).toHaveBeenCalledOnce());
  await vi.advanceTimersByTimeAsync(0);
  expect($<HTMLDialogElement>('#image-dialog').open).toBe(false);
});
