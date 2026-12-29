import type { Fortune } from '../domain/fortune.ts';
import { paragraph } from './dom.ts';
import { splitPhrases } from './phrases.ts';

/** 結果の札 */
export function createSlip({ id, label, message }: Fortune, name: string): HTMLElement {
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
