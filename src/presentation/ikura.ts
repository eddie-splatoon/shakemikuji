const IKURA_COUNT = 36;

/** 大吉で金イクラを降らせる */
export function rainIkura() {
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
