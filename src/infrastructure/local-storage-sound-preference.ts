import type { SoundPreference } from '../application/ports.ts';

const SOUND_KEY = 'shakemikuji-sound';

// プライベートブラウズなどで localStorage が使えなくても、音の設定を覚えないだけで動くようにする
export const localStorageSoundPreference: SoundPreference = {
  load: () => {
    try {
      return localStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
      return true;
    }
  },
  save: (enabled) => {
    try {
      localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');
    } catch {
      // 覚えられないだけ
    }
  },
};
