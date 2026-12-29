import type { Fortune } from '../domain/fortune.ts';
import { splitPhrases } from './phrases.ts';
import { THEMES } from './themes.ts';

export const DISPLAY_FONT = '"Dela Gothic One", sans-serif';
export const TEXT_FONT = '"Zen Maru Gothic", sans-serif';

const WIDTH = 1080;
const HEIGHT = 1350;
const SITE_LABEL = 'eddie-splatoon.github.io/shakemikuji';
const MESSAGE_SIZE = 58;

/** maxWidth に収まるように文節で折り返す（Canvas には折り返しの機能が無い）。文節だけで幅を超えるときは、文字で折る */
export function wrapText(
  text: string,
  maxWidth: number,
  measure: (text: string) => number,
): string[] {
  const lines: string[] = [];
  let line = '';
  const add = (part: string) => {
    if (line && measure(line + part) > maxWidth) {
      lines.push(line);
      line = '';
    }
    line += part;
  };
  for (const phrase of splitPhrases(text)) {
    if (measure(phrase) > maxWidth) Array.from(phrase).forEach(add);
    else add(phrase);
  }
  if (line) lines.push(line);
  return lines;
}

function drawScales(ctx: CanvasRenderingContext2D, color: string) {
  const radius = 60;
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  for (let row = 0; row * radius < HEIGHT + radius; row++) {
    for (let x = row % 2 ? 0 : radius; x < WIDTH + radius; x += radius * 2) {
      ctx.beginPath();
      ctx.arc(x, (row - 1) * radius, radius, 0, Math.PI);
      ctx.stroke();
    }
  }
}

/** 結果の画像（PNG）。TikTok など、文字とリンクを渡せないところへの投稿に使う。名前は入れない */
export async function renderResultImage(fortune: Fortune): Promise<Blob> {
  const theme = THEMES[fortune.id];
  // フォントは文字の範囲ごとに分かれているので、使う文字を渡して読み込む。読めなければ端末のフォントで描く
  await Promise.allSettled([
    document.fonts.load(`100px ${DISPLAY_FONT}`, `シャケみくじ${fortune.label}`),
    document.fonts.load(`700 40px ${TEXT_FONT}`, `今日の運勢は${fortune.message}${SITE_LABEL}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawScales(ctx, theme.scale);

  ctx.fillStyle = theme.fg;
  ctx.font = `92px ${DISPLAY_FONT}`;
  ctx.fillText('シャケみくじ', WIDTH / 2, 130);

  const card = { x: 110, y: 230, width: WIDTH - 220, height: 950 };
  ctx.fillStyle = theme.card;
  ctx.fillRect(card.x, card.y, card.width, card.height);
  ctx.strokeStyle = theme.label;
  ctx.lineWidth = 10;
  ctx.strokeRect(card.x + 28, card.y + 28, card.width - 56, card.height - 56);
  ctx.lineWidth = 3;
  ctx.strokeRect(card.x + 44, card.y + 44, card.width - 88, card.height - 88);

  ctx.fillStyle = theme.text;
  ctx.font = `700 44px ${TEXT_FONT}`;
  ctx.fillText('今日の運勢は', WIDTH / 2, card.y + 120);

  ctx.fillStyle = theme.label;
  ctx.font = `${fortune.label.length === 1 ? 320 : 280}px ${DISPLAY_FONT}`;
  ctx.fillText(fortune.label, WIDTH / 2, card.y + 335);

  ctx.fillStyle = theme.text;
  ctx.font = `700 ${MESSAGE_SIZE}px ${TEXT_FONT}`;
  const lines = wrapText(fortune.message, card.width - 180, (text) => ctx.measureText(text).width);
  const lineHeight = MESSAGE_SIZE * 1.5;
  const top = card.y + 720 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, WIDTH / 2, top + i * lineHeight);
  });

  ctx.fillStyle = theme.fg;
  ctx.font = `700 38px ${TEXT_FONT}`;
  ctx.fillText(SITE_LABEL, WIDTH / 2, 1265);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to create the image'))),
      'image/png',
    );
  });
}
