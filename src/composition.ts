import { createDrawFortune } from './application/draw-fortune.ts';
import { createSoundControl } from './application/sound-control.ts';
import type { Random } from './domain/fortune.ts';
import type { Shift } from './domain/shift.ts';
import { localStorageSoundPreference } from './infrastructure/local-storage-sound-preference.ts';
import { createWebAudioPlayer } from './infrastructure/web-audio-player.ts';
import { webShareSheet } from './infrastructure/web-share-sheet.ts';
import { startApp } from './presentation/app.ts';

/** 各層の部品をつないで、アプリを始める */
export function startShakemikuji(shifts: readonly Shift[], random: Random = Math.random) {
  startApp({
    drawFortune: createDrawFortune(shifts, () => Date.now(), random),
    sound: createSoundControl(localStorageSoundPreference, createWebAudioPlayer()),
    shareSheet: webShareSheet,
  });
}
