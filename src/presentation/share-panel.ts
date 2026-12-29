import { siBluesky, siLine, siTiktok, siX } from 'simple-icons';
import type { ShareSheet } from '../application/ports.ts';
import type { Fortune } from '../domain/fortune.ts';
import { byId } from './dom.ts';
import { renderResultImage } from './result-image.ts';
import { shareUrls } from './share.ts';

const DOWNLOAD_ICON = 'M11 3h2v9.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6zM4 18h16v2.4H4z';
const ICONS: Record<string, string> = {
  x: siX.path,
  bluesky: siBluesky.path,
  line: siLine.path,
  tiktok: siTiktok.path,
  image: DOWNLOAD_ICON,
};

export function setUpSharePanel(shareSheet: ShareSheet) {
  const section = byId('share');
  const dialog = byId<HTMLDialogElement>('image-dialog');
  const hint = byId('image-hint');
  const preview = byId<HTMLImageElement>('image-preview');
  const download = byId<HTMLAnchorElement>('image-download');
  const target = (name: string) =>
    section.querySelector(`[data-share="${name}"]`) as HTMLAnchorElement | HTMLButtonElement;
  let current: Fortune | null = null;
  let image: Promise<File> | null = null;
  let imageUrl = '';

  for (const [name, path] of Object.entries(ICONS)) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    shape.setAttribute('d', path);
    icon.append(shape);
    target(name).prepend(icon);
  }

  const createImage = (fortune: Fortune) =>
    renderResultImage(fortune).then(
      (blob) => new File([blob], 'shakemikuji.png', { type: 'image/png' }),
    );

  const openImage = (file: File, text: string) => {
    URL.revokeObjectURL(imageUrl);
    imageUrl = URL.createObjectURL(file);
    hint.textContent = text;
    preview.src = imageUrl;
    preview.alt = current ? `シャケみくじの結果: ${current.label}。${current.message}` : '';
    download.href = imageUrl;
    dialog.showModal();
  };

  const withImage = async (use: (file: File) => void | Promise<void>) => {
    if (!current) return;
    try {
      image ??= createImage(current);
      await use(await image);
    } catch (error) {
      image = null;
      console.warn('Failed to create the image:', error);
      window.alert('画像を作れませんでした。もう一度試してください。');
    }
  };

  target('image').addEventListener('click', () =>
    withImage((file) => openImage(file, 'スマホでは、画像を長押ししても保存できます。')),
  );

  // TikTok には、文字とリンクを入れた投稿画面を Web から開く方法が無い。スマホでは共有メニューに画像を渡して
  // TikTok を選んでもらい、共有メニューが使えなければ、画像を保存して投稿してもらう
  target('tiktok').addEventListener('click', () =>
    withImage(async (file) => {
      if (await shareSheet.share(file)) return;
      openImage(file, '画像を保存して、TikTokから投稿してください。');
    }),
  );

  byId('image-close').addEventListener('click', () => dialog.close());

  return {
    hide: () => {
      section.hidden = true;
    },
    show: (fortune: Fortune) => {
      current = fortune;
      for (const [name, url] of Object.entries(shareUrls(fortune))) {
        (target(name) as HTMLAnchorElement).href = url;
      }
      section.hidden = false;
      // 共有メニューは押した直後にしか開けないので、画像は先に作っておく（失敗したら、押したときに作り直す）
      const created = createImage(fortune);
      image = created;
      created.catch(() => {
        if (image === created) image = null;
      });
    },
  };
}
