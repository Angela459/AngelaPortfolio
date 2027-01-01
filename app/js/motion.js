import { preference, t } from './i18n.js?v=pop1';

const motionKey = 'Snowelle.motion';
const system = matchMedia('(prefers-reduced-motion: reduce)');
const control = document.querySelector('#motion-switch');
const hero = document.querySelector('.hero');
const mage = document.querySelector('.mascot');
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
  replay.title = t('Home · replay the title', '回到首页 · 重播字效');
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

export function toss(x, y, count, power = 1) {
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

// Cover the jump with a star-shaped page turn. This avoids racing the browser
// through every lazy-loaded spread when the reader returns from the footer.
let stopReturn;
export function bringStarHome() {
  stopReturn?.();
  if (reduced || !hero.animate || scrollY < innerHeight) return false;
  const comet = document.querySelector('#comet');
  const target = comet.getBoundingClientRect();
  const from = document.querySelector('.peep').getBoundingClientRect();
  const sky = document.createElement('div');
  sky.className = 'return-sky';
  const star = comet.querySelector('img').cloneNode();
  star.className = 'return-star';
  star.style.width = target.width + 'px';
  sky.setAttribute('aria-hidden', 'true');
  star.setAttribute('aria-hidden', 'true');
  const x = from.left, y = from.top + from.height * .25;
  const tx = target.left + target.width / 2;
  const ty = target.top + scrollY + target.height / 2;
  const cx = innerWidth / 2, cy = innerHeight / 2;
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const cut = (x, y, r) => 'polygon(' + Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 5 - .5) * Math.PI;
    const length = i % 2 ? r * .54 : r;
    return (x + Math.cos(angle) * length) + 'px ' + (y + Math.sin(angle) * length) + 'px';
  }).join(',') + ')';
  const full = cut(cx, cy, Math.hypot(innerWidth, innerHeight));
  const place = (x, y, a, s) => 'translate(' + x + 'px,' + y +
    'px) translate(-50%,-50%) rotate(' + a + 'deg) scale(' + s + ')';
  const timing = { duration: 460, easing: 'cubic-bezier(.4,0,.24,1)', fill: 'both' };
  const middle = place(cx, cy, -185, 1.55);
  let curtain, flight;
  function clear() {
    events.abort();
    stopReturn = null;
    curtain.cancel();
    flight.cancel();
    sky.remove();
    star.remove();
    comet.classList.remove('returning');
  }
  stopReturn = clear;
  document.body.append(sky, star);
  comet.classList.add('returning');
  for (const event of ['wheel', 'pointerdown', 'keydown', 'resize', 'pagehide']) {
    window.addEventListener(event, clear, options);
  }
  document.addEventListener('motionchange', clear, options);
  curtain = effect(sky, [{ clipPath: cut(x, y, 0) }, { clipPath: full }], timing);
  flight = effect(star, [
    { transform: place(x, y, -24, .14) }, { transform: middle }
  ], timing);
  curtain.onfinish = () => {
    if (events.signal.aborted) return;
    curtain.cancel();
    flight.cancel();
    window.scrollTo({ top: 0, behavior: 'instant' });
    const landing = { ...timing, delay: 70 };
    curtain = effect(sky, [{ clipPath: full }, { clipPath: cut(tx, ty, 0) }], landing);
    flight = effect(star, [
      { transform: middle }, { transform: place(tx, ty, -366, 1) }
    ], landing);
    curtain.onfinish = () => {
      if (events.signal.aborted) return;
      clear();
      toss(tx, ty, 12, .6);
    };
  };
  return true;
}

export function bounce(letter, delay, step, intro = false) {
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
  if (intro) {
    // Book and rider share the same soft landing. The title carries the bounce.
    effect(mage.querySelector('.mage-world'), [
      { translate: '0 7%', opacity: 0 },
      { translate: '0 -1%', opacity: 1, offset: .7 },
      { translate: '0 0' }
    ], { duration: 880, easing: 'ease-out', fill: 'backwards' });
    effect(document.querySelector('.lead'), [
      { transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }
    ], { delay: 210, duration: 520, easing: 'ease-out', fill: 'backwards' });
  } else {
    cheer();
    const bounds = replay.getBoundingClientRect();
    toss(bounds.left + bounds.width * .5, bounds.top, 19);
    effect(hero, [
      { backgroundColor: '#ffb114' }, { backgroundColor: '#ff8763' },
      { backgroundColor: '#ffcb40' }, { backgroundColor: '#ffb114' }
    ], { duration: 1400, easing: 'ease-in-out' });
  }
}

// Pose changes are drawn cels. If a secondary drawing fails to arrive, keep
// the greeting visible. The crystal and two expanding rings take the impact.
function prepareCels() {
  for (const img of document.querySelectorAll('.blink, .wish, .postkeeper img + img')) {
    const show = () => { if (img.naturalWidth) img.classList.add('inked'); };
    if (img.complete) show();
    else img.addEventListener('load', show, { once: true });
  }
}

export function cheer() {
  if (reduced) return;
  const glow = mage.querySelector('.wand-light');
  effect(glow, [
    { scale: '1' }, { scale: '2.4', offset: .32 }, { scale: '1' }
  ], { duration: 720, easing: 'ease-out' });
  effect(mage.querySelector('.star-ring'), [
    { strokeDashoffset: 0 }, { strokeDashoffset: -160 }
  ], { duration: 980, easing: 'ease-out' });
  for (const circle of mage.querySelectorAll('.echo')) {
    effect(circle, [
      { scale: '.14', opacity: 0 },
      { opacity: 1, offset: .26 },
      { scale: '1.4', opacity: 0 }
    ], { delay: Number(circle.dataset.delay), duration: 820, easing: 'ease-out' });
  }
}

function observeSections() {
  if (!window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const node = entry.target;
      node.classList.toggle('offstage', !entry.isIntersecting);
      if (!entry.isIntersecting || node.classList.contains('seen')) continue;
      node.classList.add('seen');
      if (node.matches('.title, .quote, .board')) {
        effect(node, [
          { transform: 'translateY(38px) scale(.92)', opacity: 0 },
          { transform: 'translateY(-4px) scale(1.01)', opacity: 1, offset: .75 },
          { transform: 'none' }
        ], { duration: 530, easing: 'ease-out', fill: 'backwards' });
        observer.unobserve(node);
      }
    }
  }, { rootMargin: '35px' });
  document.querySelectorAll('.hero, .marquee, .title, .about, .quote, .profile, .footer')
    .forEach(node => observer.observe(node));
}

export function initMotion() {
  const ribbon = document.querySelector('.ribbon');
  ribbon.after(ribbon.cloneNode(true));
  setMotion(!reduced);
  control.addEventListener('click', toggleMotion);
  document.addEventListener('languagechange', labelControl);
  system.addEventListener?.('change', () => { if (!choice) setMotion(!system.matches); });
  replay.addEventListener('click', event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !reduced) playTitle();
  });
  prepareCels();
  observeSections();
  if (!document.querySelector('#home').hidden && !location.hash && window.scrollY < 20) playTitle(true);
}
