import { preference, t } from './i18n.js?v=pop1';
import { effect, motionEnabled, cheer, toss, bounce } from './motion.js?v=motion2';
import { nearestLetter, starArc, pointOnArc, clamp } from './kinetics.js?v=stamp1';

const $ = s => document.querySelector(s);
const stage = $('.stage');
const comet = $('#comet');
const orbit = $('#orbit');
const note = $('.target-name');
const dialog = $('#play-room');
const key = 'Snowelle.spell.v1';

// The rune atlas belongs to the wordmark. No part of the catalogue is needed to play.
const spells = [
  ['crystal', 0, '#bc95ff', 'Crystal rain', '水晶雨'],
  ['luna', 1, '#8bd5ff', 'Crescent moon', '新月'],
  ['snow', 2, '#97ebff', 'Snowfall', '初雪'],
  ['petal', 3, '#ffaccb', 'Cherry blossom', '花吹雪'],
  ['leaf', 4, '#99e997', 'Forest breeze', '林间风'],
  ['sun', 5, '#ffdc4a', 'Sunrise', '日出'],
  ['rings', 6, '#d7abff', 'Saturn’s rings', '星环'],
  ['wing', 9, '#ff95c9', 'Butterfly waltz', '蝶舞']
];

function rune(node, cell, color) {
  node.style.setProperty('--rx', cell % 4 * 100 / 3 + '%');
  node.style.setProperty('--ry', Math.floor(cell / 4) * 50 + '%');
  node.style.setProperty('--charm', color);
}

let current;
export function charmParticle() {
  const particle = document.createElement('span');
  particle.className = 'wisp ' + (current?.name || 'crystal');
  particle.setAttribute('aria-hidden', 'true');
  if (['snow', 'sun', 'crystal', 'rings', 'wing'].includes(current?.name)) {
    particle.classList.add('rune');
    rune(particle, current.cell, current.color);
  }
  return particle;
}

// Each spell leaves its own wake along the flight path, even far below the title.
function atmosphere({ name }, x, y) {
  const field = $('.cast-field');
  field.replaceChildren();
  if (!motionEnabled() || !field.animate) return;
  const bounds = stage.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  const count = width < 600 ? 19 : 35;
  const rising = ['luna', 'sun', 'wing'].includes(name);
  const spiral = ['rings', 'sun', 'wing'].includes(name);
  for (let i = 0; i < count; i++) {
    const p = charmParticle();
    const size = clamp(width / 38, 15, 44) * (.5 + Math.random());
    const fromX = (i + .5) * width / count;
    const phase = i * 2.4;
    const fromY = rising ? height + size : -size;
    const radius = .12 + .36 * Math.random();
    p.style.width = size + 'px';
    const frames = [];
    for (let j = 0; j <= 16; j++) {
      const k = j / 16;
      const a = phase + k * Math.PI * 2;
      let u = fromX + Math.sin(a) * size * 2 + k * (name === 'leaf' ? 120 : 0);
      let v = fromY + (height + size * 2) * k * (rising ? -1 : 1);
      if (spiral) {
        const r = radius * (name === 'sun' ? k * 1.7 : k + .1);
        u = x - bounds.x + width * r * Math.cos(a);
        v = y - bounds.y + height * (k * .35 + r * Math.sin(a) * (name === 'rings' ? .42 : 1));
      }
      const flip = ['wing', 'petal', 'leaf'].includes(name) ? Math.cos(a * 2) : 1;
      frames.push({
        transform: 'translate3d(' + u + 'px,' + v + 'px,0) rotate(' + (phase * 41 + k * 310) + 'deg) scaleX(' + flip + ')',
        opacity: Math.min(1, k * 6, 4 * (1 - k)) * .9
      });
    }
    field.append(p);
    const fall = effect(p, frames, { duration: 2200 + Math.random() * 1310, delay: Math.random() * 700, fill: 'backwards' });
    fall.oncancel = fall.onfinish = () => p.remove();
  }
}

export function initSpells(onCast) {
  const items = [...document.querySelectorAll('#word [data-letter]')].map((letter, index) => {
    const [name, cell, color, en, zh] = spells[index % spells.length];
    const badge = document.createElement('span');
    badge.className = 'pin rune';
    badge.setAttribute('aria-hidden', 'true');
    rune(badge, cell, color);
    letter.append(badge);
    letter.style.setProperty('--accent', color);
    return { name, cell, color, index, letter, badge, get title() { return t(en, zh); } };
  });
  const announcement = $('#spell-announcement');
  const tag = document.createElement('span');
  tag.className = 'spell-tag';
  tag.setAttribute('aria-hidden', 'true');
  tag.hidden = true;
  $('.mage-world').append(tag);
  let timeout;

  function label() {
    for (const item of items) {
      item.letter.setAttribute('aria-label', item.letter.dataset.letter + ' · ' + item.title);
      item.letter.setAttribute('aria-pressed', String(current === item));
    }
    tag.textContent = current?.title;
  }

  function dress(item) {
    current = item;
    rune(document.body, item.cell, item.color);
    document.body.dataset.spell = item.name;
    label();
  }

  function cast(item, x, y) {
    dress(item);
    preference(key, item.name);
    onCast(item.name);
    announcement.textContent = item.title + '!';
    atmosphere(item, x, y);
    clearTimeout(timeout);
    tag.hidden = false;
    timeout = setTimeout(() => { tag.hidden = true; }, 2600);
    effect(tag, [
      { transform: 'scale(.24) rotate(-16deg)' },
      { transform: 'scale(1.13) rotate(5deg)' },
      { transform: 'none' }
    ], { duration: 410, easing: 'ease-out' });
  }

  const stored = preference(key);
  const saved = items.find(item => item.name === stored);
  if (saved) dress(saved);
  else label();
  const choose = () => items[(1 + (current?.index ?? -1) +
    Math.floor(Math.random() * (items.length - (current ? 1 : 0)))) % items.length];
  const launcher = placeStar(items, choose, cast);
  document.addEventListener('languagechange', () => { launcher.reset(); label(); });
  return launcher;
}

function placeStar(items, choose, cast) {
  const line = orbit.querySelector('.dots');
  const tail = orbit.querySelector('.comet-trail');
  const string = orbit.querySelector('.thread');
  const palm = stage.querySelector('.palm-light');
  const dust = orbit.querySelector('.dust');
  const sky = $('.night-sky');
  let hold = null;
  let hover = -1;
  let frame = 0;
  let timer;
  let origin, bounds, targets, hand, face, clearance, labelWidth, labelHeight;
  let flying = false;
  let keyboard = false;

  function measure() {
    bounds = stage.getBoundingClientRect();
    const center = node => {
      const box = node.getBoundingClientRect();
      return { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top };
    };
    origin = center(comet);
    hand = center(palm);
    clearance = comet.offsetWidth * .82 + 9;
    const actor = palm.parentElement.getBoundingClientRect();
    face = {
      x: actor.left - bounds.left + actor.width * .49,
      y: actor.top - bounds.top + actor.height * .33,
      width: actor.width * .34,
      height: actor.height * .24
    };
    targets = items.map(item => center(item.letter));
  }

  function move(p, angle = 0, scale = 1) {
    comet.style.translate = (p.x - origin.x) + 'px ' + (p.y - origin.y) + 'px';
    comet.style.rotate = angle + 'deg';
    comet.style.scale = scale;
  }

  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (hold && comet.hasPointerCapture(hold.id)) comet.releasePointerCapture(hold.id);
    hold = null;
    keyboard = false;
    flying = false;
    hover = -1;
    document.body.classList.remove('skyward');
    dust.setAttribute('visibility', 'hidden');
    stage.classList.remove('aiming', 'pulling', 'firing');
    for (const p of [line, tail, string]) p.removeAttribute('d');
    for (const { letter } of items) letter.classList.remove('target');
    note.hidden = true;
    comet.style.cssText = '';
  }

  function night(index) {
    document.body.classList.add('skyward');
    const x = targets[index].x;
    sky.style.setProperty('--guide-x', bounds.left + x + 'px');
    sky.style.setProperty('--drift', (x / bounds.width - .5) * -38 + 'px');
  }

  // The string trails low when pulled across Snowelle, leaving her face clear.
  function tether(p) {
    const dx = p.x - hand.x;
    const distance = Math.hypot(dx, p.y - hand.y);
    const lift = clamp(distance * .3, 14, bounds.height * .11);
    const wrap = clamp((hand.y - p.y) / face.height, 0, 1) *
      clamp(1 + dx / face.width, 0, 1);
    // Sweep left of the hair on vertical pulls, relaxing to a short bow at rest.
    const bend = Math.max(16, hand.x - face.width * 1.06);
    const elbow = Math.min(hand.x - lift, hand.x + dx * .34);
    const endY = Math.min(p.y, face.y - face.height * 1.08);
    string.setAttribute('d', 'M' + hand.x + ' ' + hand.y +
      ' C' + [elbow + (bend - elbow) * wrap, hand.y + lift * (1 - wrap * .7),
        p.x + (bend - p.x) * wrap, hand.y + lift + (endY - hand.y - lift) * wrap, p.x, p.y]);
  }

  function positionHint(target, point) {
    const half = labelWidth / 2;
    const limit = half + 9;
    let y = target.y + .096 * bounds.width;
    const avoid = [face];
    if (hold) avoid.push({ ...point, width: clearance * 2, height: clearance * 2 });
    // Keep the label near its letter. If the star and the face fill the row,
    // dock it below both. All dimensions are cached before the drag moves.
    const options = [clamp(target.x, limit, bounds.width - limit)];
    const occupied = [];
    for (const box of avoid) {
      if (Math.abs(box.y - y - labelHeight / 2) > (labelHeight + box.height) / 2 + 6) continue;
      const gap = half + box.width / 2 + 4;
      options.push(box.x - gap, box.x + gap);
      occupied.push([box.x - gap, box.x + gap]);
    }
    let x = options.filter(v => v >= limit && v <= bounds.width - limit &&
      occupied.every(([lo, hi]) => v <= lo || v >= hi))
      .sort((a, b) => Math.abs(a - target.x) - Math.abs(b - target.x))[0];
    if (x === undefined) {
      x = options[0];
      y = Math.max(...avoid.map(box => box.y + box.height / 2)) + 9;
    }
    note.style.left = x + 'px';
    note.style.top = y + 'px';
  }

  function aim(index, point = origin) {
    if (flying || hold || keyboard) night(index);
    if (!flying && (hold || keyboard)) tether(point);
    if (index !== hover) {
      const item = items[index];
      hover = index;
      stage.classList.add('aiming');
      items.forEach(({ letter }, i) => letter.classList.toggle('target', i === index));
      const mini = item.badge.cloneNode();
      mini.className = 'rune';
      note.replaceChildren(mini, document.createTextNode(item.title));
      note.hidden = false;
      labelWidth = note.offsetWidth;
      labelHeight = note.offsetHeight;
    }
    if (!flying) positionHint(targets[index], point);
    const [a, b, c] = starArc(point, targets[index]);
    line.setAttribute('d', 'M' + a.x + ' ' + a.y + 'Q' + b.x + ' ' + b.y + ' ' + c.x + ' ' + c.y);
  }

  function fire(item, start) {
    if (dialog.open || flying || (hold && !start)) return;
    if (!hold) measure();
    const a = start || origin;
    const target = targets[item.index];
    const arc = starArc(a, target);
    const distance = Math.hypot(target.x - a.x, target.y - a.y);
    const duration = clamp(300 + distance * .48, 330, 680);
    const startTime = performance.now();
    hold = null;
    flying = true;
    stage.classList.remove('pulling');
    stage.classList.add('firing');
    aim(item.index, a);
    line.removeAttribute('d');
    string.removeAttribute('d');
    cheer();

    function land() {
      const x = bounds.left + target.x;
      const y = bounds.top + target.y;
      reset();
      if (!dialog.open && !$('#home').hidden && stage.getBoundingClientRect().bottom > 80) {
        cast(item, x, y);
      }
    }

    if (!motionEnabled()) return land();
    function flight(now) {
      const t = clamp((now - startTime) / duration, 0, 1);
      const r = 1 - (1 - t) ** 1.6;
      const point = pointOnArc(arc, r);
      move(point, r * 365, 1 + .29 * Math.sin(r * Math.PI));
      const path = [];
      for (let i = 0; i <= 14; i++) {
        const p = pointOnArc(arc, Math.max(0, r - (14 - i) * .029));
        path.push((i ? 'L' : 'M') + p.x + ' ' + p.y);
      }
      tail.setAttribute('d', path.join(' '));
      dust.removeAttribute('visibility');
      for (let i = 0; i < dust.children.length; i++) {
        const j = i + 1;
        const p = pointOnArc(arc, Math.max(0, r - j * .056));
        const spread = j * Math.sin(r * 7 + i * 1.6) * bounds.width * .006;
        const size = (.85 + (8 - i) * .08) * Math.min(bounds.width / 990, 1.4);
        dust.children[i].setAttribute('transform', 'translate(' + p.x + ' ' + (p.y + spread) +
          ') rotate(' + (j * 43 + t * 135) + ') scale(' + size + ')');
      }
      if (t < 1) {
        frame = requestAnimationFrame(flight);
      } else {
        tail.removeAttribute('d');
        dust.setAttribute('visibility', 'hidden');
        bounce(item.letter, 0, item.index);
        toss(bounds.left + point.x, bounds.top + point.y, 16);
        timer = setTimeout(land, 150);
      }
    }
    frame = requestAnimationFrame(flight);
  }

  items.forEach(item => {
    const preview = () => {
      if (hold || flying || dialog.open) return;
      measure();
      aim(item.index);
    };
    const clear = () => { if (!hold && !flying && hover === item.index) reset(); };
    item.letter.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') preview(); });
    item.letter.addEventListener('pointerleave', clear);
    item.letter.addEventListener('focus', () => { if (item.letter.matches(':focus-visible')) preview(); });
    item.letter.addEventListener('blur', clear);
    item.letter.addEventListener('click', () => fire(item));
  });

  comet.addEventListener('pointerdown', event => {
    if (event.button !== 0 || hold || flying) return;
    reset();
    measure();
    hold = { id: event.pointerId, x: event.clientX, y: event.clientY, position: origin };
    comet.setPointerCapture(event.pointerId);
    stage.classList.add('pulling');
    night(nearestLetter(origin.x, targets));
    tether(origin);
  });

  comet.addEventListener('pointermove', event => {
    if (!hold || hold.id !== event.pointerId) return;
    const dx = event.clientX - hold.x;
    const dy = event.clientY - hold.y;
    if (!hold.dragged && Math.hypot(dx, dy) < 6) return;
    hold.dragged = true;
    const x = clamp(event.clientX - bounds.x, 12, bounds.width - 12);
    const point = {
      x: origin.x + dx * .71,
      y: clamp(origin.y + dy * .71, bounds.height * .19, bounds.height * .91)
    };
    point.x = clamp(point.x, 25, bounds.width - 25);
    hold.position = point;
    move(point, clamp(dx * .14, -28, 28), 1.14);
    aim(nearestLetter(x, targets), point);
  });

  comet.addEventListener('pointerup', event => {
    if (!hold || event.pointerId !== hold.id) return;
    fire(hold.dragged ? items[hover] : choose(items), hold.position);
  });
  comet.addEventListener('lostpointercapture', () => { if (hold) reset(); });
  comet.addEventListener('click', event => {
    if (event.detail === 0 && !flying) fire(keyboard ? items[hover] : choose(items));
  });
  comet.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || flying || hold) return;
    event.preventDefault();
    if (stage.getBoundingClientRect().top < -24) {
      stage.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (!keyboard) measure();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const index = keyboard ? hover + step : step === 1 ? 0 : items.length - 1;
    keyboard = true;
    aim((items.length + index) % items.length);
  });
  comet.addEventListener('blur', () => { if (keyboard && !flying) reset(); });
  $('.mascot').addEventListener('click', () => fire(choose(items)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
  document.addEventListener('motionchange', reset);
  window.addEventListener('resize', reset);
  window.addEventListener('scroll', () => {
    if ((flying || hold) && Math.abs(stage.getBoundingClientRect().y - bounds.y) > 85) reset();
  }, { passive: true });
  return { reset };
}
