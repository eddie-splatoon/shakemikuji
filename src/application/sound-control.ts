import type { FortuneId } from '../domain/fortune.ts';
import type { SoundPlayer, SoundPreference } from './ports.ts';

export interface SoundControl {
  isEnabled(): boolean;
  toggle(): void;
  play(fortune: FortuneId, revealAfterMs: number): void;
}

/** 効果音のオン・オフを覚え、オンのときだけ鳴らす。鳴っている途中でオフにしたら止める */
export function createSoundControl(preference: SoundPreference, player: SoundPlayer): SoundControl {
  let enabled = preference.load();
  return {
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      preference.save(enabled);
      if (!enabled) player.stop();
    },
    // ブラウザは、押した直後にしか音を始められない。ここで何かを待ってから鳴らさない
    play: (fortune, revealAfterMs) => {
      if (enabled) player.play(fortune, revealAfterMs);
    },
  };
}
