import type { DrawFortune } from '../application/draw-fortune.ts';
import type { ShareSheet } from '../application/ports.ts';
import type { SoundControl } from '../application/sound-control.ts';
import type { Fortune } from '../domain/fortune.ts';
import { byId } from './dom.ts';
import { rainIkura } from './ikura.ts';
import { setUpSharePanel } from './share-panel.ts';
import { createSlip } from './slip.ts';
import { setUpSoundButton } from './sound-button.ts';
import { IDLE_THEME, THEMES, type Theme } from './themes.ts';

/** みくじ箱を振る時間。この後に結果を見せる（style.css の --shake と同じ） */
export const SHAKE_MS = 2600;

function applyTheme(theme: Theme) {
  for (const [name, color] of Object.entries(theme)) {
    document.documentElement.style.setProperty(`--${name}`, color);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);
}

export interface AppDependencies {
  drawFortune: DrawFortune;
  sound: SoundControl;
  shareSheet: ShareSheet;
}

export function startApp({ drawFortune, sound, shareSheet }: AppDependencies) {
  const form = byId<HTMLFormElement>('draw');
  const nameInput = byId<HTMLInputElement>('name');
  const stage = byId('stage');
  const result = byId('result');
  const submit = byId<HTMLButtonElement>('submit');
  const share = setUpSharePanel(shareSheet);
  const support = byId('support');
  setUpSoundButton(sound);

  const reveal = (fortune: Fortune, name: string) => {
    applyTheme(THEMES[fortune.id]);
    stage.dataset.state = 'revealed';
    result.replaceChildren(createSlip(fortune, name));
    submit.textContent = 'もう一度引く';
    submit.setAttribute('aria-disabled', 'false');
    share.show(fortune);
    support.hidden = false;
    if (fortune.id === 'daikichi') rainIkura();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (stage.dataset.state === 'shaking') return;
    const fortune = drawFortune();
    const name = nameInput.value.trim();
    // スマホのキーボードを閉じて、箱を見せる
    nameInput.blur();
    applyTheme(IDLE_THEME);
    stage.dataset.state = 'shaking';
    result.replaceChildren();
    share.hide();
    support.hidden = true;
    submit.textContent = '引いています…';
    submit.setAttribute('aria-disabled', 'true');
    sound.play(fortune.id, SHAKE_MS);
    setTimeout(() => reveal(fortune, name), SHAKE_MS);
  });

  // 箱を押しても引ける（キーボードでは下のボタンを使う）
  stage.addEventListener('click', () => {
    if (stage.dataset.state === 'idle') form.requestSubmit();
  });
}
