import { expect, it, vi } from 'vitest';
import { createSoundControl } from './sound-control.ts';

const setUp = (saved: boolean) => {
  const preference = { load: () => saved, save: vi.fn() };
  const player = { play: vi.fn(), stop: vi.fn() };
  return { preference, player, sound: createSoundControl(preference, player) };
};

it('オンなら、運勢と、結果を見せるまでの時間を渡して鳴らす', () => {
  const { player, sound } = setUp(true);
  sound.play('daikichi', 2600);
  expect(player.play).toHaveBeenCalledExactlyOnceWith('daikichi', 2600);
});

it('前回オフにしていたら鳴らさない。オンに戻すと鳴らす', () => {
  const { preference, player, sound } = setUp(false);
  expect(sound.isEnabled()).toBe(false);
  sound.play('kyo', 2600);
  expect(player.play).not.toHaveBeenCalled();

  sound.toggle();
  expect(preference.save).toHaveBeenLastCalledWith(true);
  expect(player.stop).not.toHaveBeenCalled();
  sound.play('kyo', 2600);
  expect(player.play).toHaveBeenCalledOnce();
});

it('オフにしたら、設定を覚えて、鳴っている音を止める', () => {
  const { preference, player, sound } = setUp(true);
  sound.toggle();
  expect(sound.isEnabled()).toBe(false);
  expect(preference.save).toHaveBeenLastCalledWith(false);
  expect(player.stop).toHaveBeenCalledOnce();
});
