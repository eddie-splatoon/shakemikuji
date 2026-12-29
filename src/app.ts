import { siBluesky, siLine, siTiktok, siX } from 'simple-icons';
import { createDrawFortune } from './application/draw-fortune.ts';
import type { ShareSheet } from './application/ports.ts';
import { createSoundControl, type SoundControl } from './application/sound-control.ts';
import { type Fortune, SHAKE_MS } from './domain/fortune.ts';
import type { Shift } from './domain/shift.ts';
import { localStorageSoundPreference } from './infrastructure/local-storage-sound-preference.ts';
import { createWebAudioPlayer } from './infrastructure/web-audio-player.ts';
import { webShareSheet } from './infrastructure/web-share-sheet.ts';
import { splitPhrases } from './phrases.ts';
import { renderResultImage } from './result-image.ts';
import { shareUrls } from './share.ts';
import { IDLE_THEME, THEMES, type Theme } from './themes.ts';

const IKURA_COUNT = 36;

const DOWNLOAD_ICON = 'M11 3h2v9.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6zM4 18h16v2.4H4z';
const ICONS: Record<string, string> = {
  x: siX.path,
  bluesky: siBluesky.path,
  line: siLine.path,
  tiktok: siTiktok.path,
  image: DOWNLOAD_ICON,
};

const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} is missing`);
  return element as T;
};

function applyTheme(theme: Theme) {
  for (const [name, color] of Object.entries(theme)) {
    document.documentElement.style.setProperty(`--${name}`, color);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);
}

function paragraph(className: string, text: string): HTMLParagraphElement {
  const p = document.createElement('p');
  p.className = className;
  p.textContent = text;
  return p;
}

function createSlip({ id, label, message }: Fortune, name: string): HTMLElement {
  const slip = document.createElement('div');
  slip.className = 'slip';
  slip.dataset.fortune = id;
  const heading = paragraph('slip-label', label);
  heading.toggleAttribute('data-single', label.length === 1);
  const body = paragraph('slip-message', '');
  const text = document.createElement('span');
  for (const phrase of splitPhrases(message)) text.append(phrase, document.createElement('wbr'));
  body.append(text);
  slip.append(paragraph('slip-name', `${name ? `${name}さんの` : ''}今日の運勢は`), heading, body);
  return slip;
}

/** 大吉で金イクラを降らせる */
function rainIkura() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < IKURA_COUNT; i++) {
    const ikura = document.createElement('span');
    ikura.className = 'ikura';
    ikura.setAttribute('aria-hidden', 'true');
    ikura.style.setProperty('--x', `${Math.random() * 96}vw`);
    ikura.style.setProperty('--size', `${16 + Math.random() * 22}px`);
    ikura.style.setProperty('--duration', `${1.4 + Math.random() * 1.2}s`);
    ikura.style.setProperty('--delay', `${Math.random() * 1.6}s`);
    ikura.addEventListener('animationend', () => ikura.remove());
    document.body.append(ikura);
  }
}

function setUpSoundButton(sound: SoundControl) {
  const button = byId<HTMLButtonElement>('sound');
  const render = () => button.setAttribute('aria-pressed', String(sound.isEnabled()));
  render();
  button.addEventListener('click', () => {
    sound.toggle();
    render();
  });
}

function setUpShare(shareSheet: ShareSheet) {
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

export function startApp(shifts: readonly Shift[], random: () => number = Math.random) {
  const form = byId<HTMLFormElement>('draw');
  const nameInput = byId<HTMLInputElement>('name');
  const stage = byId('stage');
  const result = byId('result');
  const submit = byId<HTMLButtonElement>('submit');
  const drawFortune = createDrawFortune(shifts, () => Date.now(), random);
  const sound = createSoundControl(localStorageSoundPreference, createWebAudioPlayer());
  setUpSoundButton(sound);
  const share = setUpShare(webShareSheet);

  const reveal = (fortune: Fortune, name: string) => {
    applyTheme(THEMES[fortune.id]);
    stage.dataset.state = 'revealed';
    result.replaceChildren(createSlip(fortune, name));
    submit.textContent = 'もう一度引く';
    submit.setAttribute('aria-disabled', 'false');
    share.show(fortune);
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
