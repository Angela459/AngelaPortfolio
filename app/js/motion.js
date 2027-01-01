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
  if (!intro) cheer();
  effect(mage.querySelector('.mage-world'), [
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

let wave = () => {};
export function cheer() {
  if (!reduced) wave();
}

// Each atlas contains six columns of transparent frames from Snowelle's rig.
// A still image is always available, including before decode and with motion off.
function animateMage() {
  const canvas = mage.querySelector('canvas');
  const still = mage.querySelector('.stand-in');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sources = document.querySelector('#mage-frames').content;
  const sheets = new Map();
  let timer = 0;
  let active = false;
  let waving = 0;
  let previous = '';
  let bow = 0;

  function sheet(pose) {
    if (!sheets.has(pose)) {
      const img = sources.querySelector('[data-pose="' + pose + '"]').cloneNode();
      img.decoding = 'async';
      sheets.set(pose, img);
      img.addEventListener('load', paint, { once: true });
    }
    return sheets.get(pose);
  }

  function paint() {
    clearTimeout(timer);
    if (!active || reduced || document.hidden) return;
    const now = performance.now();
    if (waving && now - waving >= 2400) waving = 0;
    let pose = waving ? 'wave' : bow ? 'bow' : 'idle';
    let img = sheet(pose);
    if (pose === 'wave' && !img.complete) waving = now;
    if (pose === 'wave' && img.complete && !img.naturalWidth) waving = 0;
    if (!img.complete || !img.naturalWidth) {
      pose = 'idle';
      img = sheet(pose);
    }
    const index = pose === 'wave' ? Math.floor((now - waving) * .015)
      : pose === 'bow' ? bow : Math.floor(now / 125) % 24;
    if (img.complete && img.naturalWidth && previous !== pose + index) {
      previous = pose + index;
      ctx.clearRect(0, 0, 640, 640);
      ctx.drawImage(img, index % 6 * 640, Math.floor(index / 6) * 640, 640, 640, 0, 0, 640, 640);
      still.hidden = true;
      canvas.hidden = false;
    }
    if (pose !== 'bow') timer = setTimeout(paint, pose === 'idle' ? 124 : 62);
  }

  // The bow is scrubbed by the scroll position. Reverse scroll also reverses the gesture.
  function scrub() {
    if (!active || reduced) return;
    const next = Math.min(17, Math.max(0, Math.round(37 * scrollY / Math.max(1, hero.offsetHeight))));
    if (bow === next) return;
    bow = next;
    if (bow > 3) waving = 0;
    paint();
  }
  function refresh() {
    if (reduced) {
      still.hidden = false;
      canvas.hidden = true;
      previous = '';
      waving = 0;
    }
    scrub();
    paint();
  }
  wave = () => {
    if (!active) return;
    waving = performance.now();
    paint();
  };
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      refresh();
    }).observe(mage);
  } else {
    active = true;
    refresh();
  }
  window.addEventListener('scroll', scrub, { passive: true });
  window.addEventListener('resize', scrub);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('motionchange', refresh);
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
  animateMage();
  observeSections();
  if (!document.querySelector('#home').hidden && !location.hash && window.scrollY < 20) playTitle(true);
}
