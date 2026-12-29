import type { ShareSheet } from '../application/ports.ts';

/** スマホの共有メニュー（Web Share API）。パソコンでは使わない */
export const webShareSheet: ShareSheet = {
  share: async (image) => {
    const data = { files: [image] };
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch || !navigator.canShare?.(data)) return false;
    try {
      await navigator.share(data);
      return true;
    } catch (error) {
      // 共有メニューを閉じただけなら、渡せたときと同じ扱いにする
      return error instanceof DOMException && error.name === 'AbortError';
    }
  },
};
