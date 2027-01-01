import { preference, t } from './i18n.js?v=pop1';

const motionKey = 'Snowelle.motion';
const system = matchMedia('(prefers-reduced-motion: reduce)');
const control = document.querySelector('#motion-switch');
const hero = document.querySelector('.hero');
const cat = document.querySelector('.mascot');
const replay = document.querySelector('#replay');
const letters = [...document.querySelectorAll('#word [data-letter]')];
const effects = new Set();
let choice = preference(motionKey);
let reduced = choice ? choice === 'pause' : system.matches;

export const motionEnabled = () => !reduced;
export const scrollBehavior = () => reduced ? 'instant' : 'smooth';

// Keep an inventory of one-off effects so the pause control releases them immediately.
export function effect(element, frames, timing) {
  if (reduced || !element?.animate) return;
  const animation = element.animate(frames, timing);
  effects.add(animation);
  const clear = () => effects.delete(animation);
  animation.addEventListener('finish', clear);
  animation.addEventListener('cancel', clear);
  return animation;
}

function labelControl() {
  const label = reduced ? t('Enable motion', '开启动效') : t('Pause motion', '暂停动效');
  control.setAttribute('aria-label', label);
  control.title = label;
  replay.setAttribute('aria-label', reduced ? t('Play title and enable motion', '播放字效并开启动效') : t('Play title', '播放字效'));
}

function setMotion(allow) {
  reduced = !allow;
  document.documentElement.classList.toggle('still', reduced);
  document.documentElement.classList.toggle('motion-on', allow);
  labelControl();
  document.dispatchEvent(new Event('motionchange'));
  if (reduced) {
    for (const animation of effects) animation.cancel();
    document.querySelectorAll('.sprinkle').forEach(node => node.remove());
  }
}

function toggleMotion() {
  choice = reduced ? 'play' : 'pause';
  preference(motionKey, choice);
  setMotion(reduced);
}

const palette = ['#fffdf3', '#6d59e4', '#f55b5c', '#7ff5dc', '#fff682'];
const marks = ['sd-star', 'sd-burst', 'sd-snowflake'];
function sprinkle(shape, color, size) {
  const ns = 'http://www.w3.org/2000/svg';
  const node = document.createElementNS(ns, 'svg');
  const radius = [14,33,25][shape];
  node.setAttribute('viewBox', [-radius,-radius,radius*2,radius*2].join(' '));
  node.setAttribute('width', size);
  node.setAttribute('height', size);
  node.setAttribute('fill', color);
  node.setAttribute('color', color);
  node.setAttribute('aria-hidden', 'true');
  node.classList.add('sprinkle');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + marks[shape]);
  node.append(use);
  document.body.append(node);
  return node;
}

function toss(x, y, count, power = 1) {
  if (reduced || !hero.animate || document.querySelectorAll('.sprinkle').length > 52) return;
  const unit = Math.min(innerWidth / 960, 1.5) ** .5;
  for (let i = 0; i < count; i++) {
    const speed = (74 + Math.random() * 237) * unit * power;
    const a = Math.PI * (i / count + Math.random() * .08);
    const size = (14 + Math.random() * 22) * unit;
    const node = sprinkle(i % 3, palette[i % palette.length], size);
    const frames = [];
    for (let j = 0; j <= 12; j++) {
      const time = j / 12;
      const dx = x - size / 2 + speed * Math.cos(a) * time;
      const dy = y - size / 2 - (speed * Math.sin(a) + 106 * unit) * time + 300 * unit * time ** 2;
      frames.push({
        transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) rotate(' + time * speed * 2 + 'deg) scale(' + (1 - time ** 3) + ')',
        opacity: Math.min(1, 4 * (1 - time))
      });
    }
    const fall = effect(node, frames, { duration: 680 + Math.random() * 400, fill: 'backwards', delay: Math.random() * 65 });
    fall.onfinish = fall.oncancel = () => node.remove();
  }
}

function bounce(letter, delay, step, intro = false) {
  const side = step % 2 ? 1 : -1;
  const height = intro ? '-32%' : '-25%';
  return effect(letter, [
    { transform: intro ? 'translateY(44%) rotate(' + side * 18 + 'deg) scale(.46)' : 'none', opacity: intro ? 0 : 1 },
    { transform: 'translateY(6%) scale(1.12,.77)', opacity: 1, offset: .15 },
    { transform: 'translateY(' + height + ') rotate(' + side * 10 + 'deg) scale(.94,1.1)', offset: .41 },
    { transform: 'translateY(0) rotate(' + -side * 3 + 'deg) scale(1.06,.9)', offset: .69 },
    { transform: 'translateY(-6%) scale(.98,1.02)', offset: .84 },
    { transform: 'none' }
  ], { duration: intro ? 830 : 710, delay, easing: 'ease-in-out', fill: 'backwards' });
}

function playTitle(intro = false) {
  if (reduced) return;
  letters.forEach((letter, i) => bounce(letter, i * 68, i, intro));
  effect(cat.querySelector('.kitten'), [
    { transform: intro ? 'translate(17%,46%) rotate(15deg)' : 'rotate(-1deg)' },
    { transform: 'translateY(-7%) rotate(-10deg)', offset: .36 },
    { transform: 'translateY(1%) rotate(4deg) scale(1.04,.96)', offset: .68 },
    { transform: 'translateY(-3%) rotate(-3deg)', offset: .86 },
    { transform: 'none' }
  ], { delay: 250, duration: 820, fill: 'backwards', easing: 'ease-out' });
  if (intro) {
    effect(document.querySelector('.lead'), [
      { transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }
    ], { delay: 210, duration: 520, easing: 'ease-out', fill: 'backwards' });
  } else {
    const bounds = replay.getBoundingClientRect();
    toss(bounds.left + bounds.width * .5, bounds.top, 19);
    effect(hero, [
      { backgroundColor: '#ffb114' }, { backgroundColor: '#ff8763' },
      { backgroundColor: '#ffcb40' }, { backgroundColor: '#ffb114' }
    ], { duration: 1400, easing: 'ease-in-out' });
  }
}

// A star bounces from the gamepad over the word, one beat per letter.
function starJump() {
  if (reduced || !hero.animate) return;
  const rect = cat.getBoundingClientRect();
  const size = Math.min(innerWidth * .051, 72);
  const star = sprinkle(0, '#fff8a5', size);
  star.style.filter = 'drop-shadow(2px 3px #44328c)';
  let x = rect.x + rect.width * .54;
  let y = rect.y + rect.height * .7;
  toss(x, y, 14, .8);
  const frames = [];
  const point = (left, top, scale) => ({
    transform: 'translate(' + (left - size / 2) + 'px,' + (top - size / 2) + 'px) scale(' + scale + ')'
  });
  frames.push(point(x, y, .3));
  letters.slice().reverse().forEach((letter, i) => {
    const b = letter.getBoundingClientRect();
    const targetX = b.x + b.width / 2;
    const targetY = b.y + b.height * .47;
    const apex = Math.min(y, targetY) - size * (i ? 1.12 : .38);
    frames.push(point((x + targetX) * .5, apex, 1.16), point(targetX, targetY, .86));
    bounce(letter, 60 + i * 122, i);
    x = targetX;
    y = targetY;
  });
  frames.push(point(x - size, y - size, .1));
  const jump = effect(star, frames, { duration: (frames.length - 1) * 61 });
  jump.onfinish = () => {
    star.remove();
    if (hero.getBoundingClientRect().bottom > 0 && !document.querySelector('#home').hidden) toss(x, y, 10, .54);
  };
  jump.oncancel = () => star.remove();
}

function makeCatInteractive() {
  let timer;
  let lastPlay = 0;
  let combo = 0;
  cat.addEventListener('click', () => {
    const now = performance.now();
    combo = now - lastPlay < 2400 ? (combo + 1) % 3 : 0;
    const cheer = cat.querySelector('.meow');
    cheer.textContent = [t('Meow!', '喵！'), '1 UP!', '★ × 3'][combo];
    cat.classList.add('is-playing');
    clearTimeout(timer);
    timer = setTimeout(() => cat.classList.remove('is-playing'), 1300);
    if (lastPlay && now - lastPlay < 510) return;
    lastPlay = now;
    starJump();
    effect(cat.querySelector('.cat-art'), [
      { transform: 'rotate(-6deg)' }, { transform: 'rotate(1deg) scale(1.06,.92)' },
      { transform: 'translateY(-8%) rotate(-11deg) scale(.98,1.08)' },
      { transform: 'rotate(-2deg) scale(1.02,.98)' }, { transform: 'rotate(-6deg)' }
    ], { duration: 690, easing: 'ease-in-out' });
  });
  let frame;
  function look(x, y) {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      cat.style.setProperty('--look-x', x * 3 + 'px');
      cat.style.setProperty('--look-y', y * 2.6 + 'px');
      cat.style.setProperty('--tilt', x * 3.2 + 'deg');
    });
  }
  hero.addEventListener('pointermove', event => {
    if (reduced || event.pointerType === 'touch') return;
    const b = cat.getBoundingClientRect();
    const clamp = n => Math.max(-1, Math.min(1, n));
    look(clamp((event.clientX - b.x) / b.width * 1.6 - .72),
         clamp((event.clientY - b.y) / b.height * 1.6 - .58));
  });
  hero.addEventListener('pointerleave', () => look(0, 0));
  letters.forEach((letter, i) => {
    letter.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !reduced) bounce(letter, 0, i);
    });
  });
}

function observeSections() {
  if (!window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const node = entry.target;
      node.classList.toggle('offstage', !entry.isIntersecting);
      if (!entry.isIntersecting || node.classList.contains('seen')) continue;
      node.classList.add('seen');
      if (node.matches('.project-card, .title, .quote, .board')) {
        effect(node, [
          { transform: 'translateY(38px) scale(.92)', opacity: 0 },
          { transform: 'translateY(-4px) scale(1.01)', opacity: 1, offset: .75 },
          { transform: 'none' }
        ], { duration: 530, easing: 'ease-out', fill: 'backwards' });
        observer.unobserve(node);
      }
    }
  }, { rootMargin: '35px' });
  document.querySelectorAll('.hero, .marquee, .title, .project-card, .about, .quote, .profile, .footer')
    .forEach(node => observer.observe(node));
}

export function initMotion() {
  const ribbon = document.querySelector('.ribbon');
  ribbon.after(ribbon.cloneNode(true));
  setMotion(!reduced);
  control.addEventListener('click', toggleMotion);
  document.addEventListener('languagechange', labelControl);
  system.addEventListener?.('change', () => { if (!choice) setMotion(!system.matches); });
  replay.addEventListener('click', () => {
    if (reduced) toggleMotion();
    playTitle();
  });
  makeCatInteractive();
  observeSections();
  if (!document.querySelector('#home').hidden && !location.hash && window.scrollY < 20) playTitle(true);
}
