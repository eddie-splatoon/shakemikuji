import type { SoundControl } from '../application/sound-control.ts';
import { byId } from './dom.ts';

export function setUpSoundButton(sound: SoundControl) {
  const button = byId<HTMLButtonElement>('sound');
  const render = () => button.setAttribute('aria-pressed', String(sound.isEnabled()));
  render();
  button.addEventListener('click', () => {
    sound.toggle();
    render();
  });
}
