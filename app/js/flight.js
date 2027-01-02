import { t } from './i18n.js?v=pop1';
import { effect, motionEnabled } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';
import { cycle, gestureStep } from './hand.js?v=hand1';

const ease = 'cubic-bezier(.2,.78,.2,1)';
const bounds = node => node.getBoundingClientRect();
const middle = rect => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

export function mountFlight({ field, traveler, hand, getBooks, current, choose, sparkle }) {
  const grid = field.querySelector('.project-grid');
  const rack = field.querySelector('.hand');
  const air = field.querySelector('.dealing');
  const hint = traveler.querySelector('.tug');
  const nap = traveler.querySelector('.doze');
  const byButton = new Map(getBooks().map(item => [item.thumb, item]));
  const running = new Set();
  let grip, suppress, sleep, swoop, edgeTimer, preview;

  function animate(node, frames, duration, delay = 0, easing = ease) {
    const animation = effect(node, frames, { duration, delay, easing, fill: 'backwards' });
    if (!animation) return;
    running.add(animation);
    const clear = () => running.delete(animation);
    animation.addEventListener('finish', clear);
    animation.addEventListener('cancel', clear);
    return animation;
  }

  function clearFlight() {
    for (const anim of running) anim.cancel();
    running.clear();
    air.replaceChildren();
    grid.querySelector('.departing')?.classList.remove('departing');
  }

  function wake() {
    clearTimeout(sleep);
    traveler.classList.remove('napping');
    if (motionEnabled() && !grip && !traveler.matches(':focus-visible')) {
      sleep = setTimeout(() => {
        if (nap.naturalWidth) traveler.classList.add('napping');
      }, 9600);
    }
  }

  function update() {
    const items = getBooks();
    traveler.hidden = items.length < 2;
    if (items.length > 1) {
      traveler.setAttribute('aria-label', t('Fly to ', '飞往') + cycle(items, current()).title);
      hint.textContent = t('Swipe', '左右滑');
    }
    wake();
  }

  function drawHint(item, ready = false) {
    if (!item || item === current()) {
      hint.textContent = item && !item.book.querySelector('.turn-page').hidden
        ? t('Flip photo', '翻照片') : t('Swipe', '左右滑');
    } else {
      hint.textContent = ready ? t('Release!', '松手翻牌') : t('Pull up', '向上抽');
    }
  }

  function lift(item, start) {
    const ghost = item.paper.cloneNode(true);
    ghost.classList.add('in-air');
    const box = bounds(air);
    const { x, y } = middle(start);
    ghost.style.setProperty('--accent', item.color);
    ghost.style.setProperty('--slot', rack.style.getPropertyValue('--slot'));
    ghost.style.left = x - box.left + 'px';
    ghost.style.top = y - box.top + 'px';
    air.append(ghost);
    for (const img of ghost.querySelectorAll('img')) img.loading = 'eager';
    return ghost;
  }

  // One face leaves the hand. At the edge of the flip the real screenshot
  // takes over, so neither the cover nor a portrait app screen gets stretched.
  function deal(item, start) {
    const ghost = lift(item, start);
    const from = middle(start);
    const at = bounds(item.link);
    const to = middle(at);
    const dx = to.x - from.x, dy = to.y - from.y;
    const sign = dx > 0 ? 1 : -1;
    const bend = clamp(Math.abs(dx) * .09 + Math.abs(dy) * .1, 16, 85);
    const hingeX = dx * .54, hingeY = dy * .63 - bend;
    const opening = animate(ghost, [
      { transform: 'perspective(820px) rotateY(0) rotate(' + sign * -7 + 'deg)' },
      { transform: 'perspective(820px) translate(' + dx * .18 + 'px,' + (dy * .39 - bend) + 'px) rotateY(' + sign * -21 + 'deg) rotate(' + sign * 11 + 'deg) scale(1.28)', offset: .57 },
      { transform: 'perspective(820px) translate(' + hingeX + 'px,' + hingeY + 'px) rotateY(' + sign * -90 + 'deg) scale(1.44)' }
    ], 191, 0, 'cubic-bezier(.35,0,.76,.54)');
    if (opening) opening.onfinish = () => ghost.remove();
    else ghost.remove();
    animate(item.link, [
      { transform: 'perspective(1050px) translate(' + (hingeX - dx) + 'px,' + (hingeY - dy) + 'px) rotateY(' + sign * 90 + 'deg) rotate(-6deg) scale(.65)' },
      { transform: 'perspective(1050px) translate(0,-3%) rotateY(0deg) rotate(1.8deg) scale(1.025)', offset: .71 },
      { transform: 'none' }
    ], 300, 185);
    animate(item.book.querySelector('.folio'), [
      { scale: '.96', rotate: '4deg' }, { scale: '1.025', rotate: '-1deg', offset: .74 }, { scale: '1', rotate: '0deg' }
    ], 420);
    const point = bounds(field);
    const landing = animate(item.paper, [
      { opacity: .44, scale: '.94' }, { opacity: 1, scale: '1.025', offset: .8 }, { scale: '1' }
    ], 475);
    if (landing) landing.onfinish = () => sparkle(at.right - point.left, at.bottom - point.top - 28, 6);
  }

  function slide(old, item, dir, dx) {
    const distance = Math.min(field.clientWidth * .64, 790);
    old.entry.classList.add('departing');
    const release = animate(old.popup, [
      { translate: dx + 'px 0', rotate: clamp(dx / 23, -10, 10) + 'deg', opacity: 1 },
      { translate: (-dir * distance) + 'px -14%', rotate: -dir * 23 + 'deg', scale: '.78', opacity: 0 }
    ], 315);
    if (release) release.onfinish = () => old.entry.classList.remove('departing');
    else old.entry.classList.remove('departing');
    animate(item.popup, [
      { translate: dir * Math.max(60, distance * .76 - Math.abs(dx)) + 'px 6%', rotate: dir * 11 + 'deg', scale: '.82', opacity: 0 },
      { opacity: 1, offset: .3 },
      { translate: -dir * 5 + 'px -3px', rotate: -dir * .85 + 'deg', scale: '1.015', offset: .8 },
      { translate: '0 0', rotate: '0deg', scale: '1' }
    ], 382);
  }

  function show(old, item, { start, dir = 1, dx = 0, flight } = {}) {
    clearFlight();
    update();
    if (!motionEnabled() || !field.offsetWidth) return;
    if (start) deal(item, start);
    else if (old && old !== item) slide(old, item, dir, dx);
    const intro = [
      { translate: dir * (start ? 21 : 70) + 'px 0', opacity: 0 },
      { translate: '0 0', opacity: 1 }
    ];
    animate(item.card, intro, 300, start ? 75 : 0);
    animate(item.book.querySelector('.chapter-art'), [
      { scale: '.36', rotate: '-16deg' }, { scale: '1.08', rotate: '3deg', offset: .72 }, { scale: '1', rotate: '0deg' }
    ], 450);
    const flying = flight || { x: dir * -12, y: -8 };
    animate(traveler, [
      { translate: flying.x + 'px ' + flying.y + 'px' }, { translate: '0 -10px', offset: .66 }, { translate: '0 0' }
    ], 405);
    clearTimeout(swoop);
    traveler.classList.add('swoop');
    swoop = setTimeout(() => traveler.classList.remove('swoop'), 535);
  }

  function indicate(item) {
    if (preview === item) return;
    preview?.thumb.classList.remove('highlighted');
    preview = item;
    preview?.thumb.classList.add('highlighted');
  }

  function pointGuide(x) {
    const r = bounds(rack);
    const item = hand.atPointer(x);
    indicate(item);
    hint.textContent = item.number + ' · ' + item.title;
    const direction = x < r.left + 32 ? -1 : x > r.right - 32 ? 1 : 0;
    if (grip.edge !== direction) {
      clearInterval(edgeTimer);
      grip.edge = direction;
      if (direction) edgeTimer = setInterval(() => {
        rack.scrollLeft += direction * item.thumb.offsetWidth;
        pointGuide(grip.lastX);
      }, 230);
    }
  }

  function reset() {
    clearInterval(edgeTimer);
    const d = grip;
    grip = undefined;
    if (d) {
      d.ghost?.remove();
      if (d.el && field.hasPointerCapture(d.id)) field.releasePointerCapture(d.id);
      d.item?.thumb.classList.remove('lifting');
      if (d.book) {
        d.book.popup.style.translate = d.book.popup.style.rotate = '';
        d.book.card.style.translate = '';
      }
    }
    field.classList.remove('drawing', 'swiping', 'guiding');
    traveler.style.translate = '';
    indicate();
    update();
  }

  function begin(e) {
    suppress = false;
    if (grip || e.button || !e.isPrimary || getBooks().length < 2 || e.target.closest('.peel,.turn-page')) return;
    const thumb = e.target.closest('.hand-card');
    const area = e.target.closest('.project-grid,.traveler,.hand');
    if (!area || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    const kind = area === grid ? 'slide' : area === traveler ? 'guide' : 'hand';
    grip = {
      kind, item: byButton.get(thumb), book: current(), id: e.pointerId, el: area,
      x: e.clientX, y: e.clientY, lastX: e.clientX, lastTime: performance.now(),
      vx: 0, startScroll: rack.scrollLeft, touch: e.pointerType === 'touch'
    };
  }

  function move(e) {
    if (grip?.id !== e.pointerId) return;
    const d = grip;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const wide = Math.abs(dx) > Math.abs(dy);
    if (!d.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < (d.touch ? 9 : 6)) return;
      if (d.kind === 'hand') {
        if (!wide && dy < 0 && d.item) d.kind = 'lift';
        else if (wide && d.touch && rack.scrollWidth > rack.clientWidth + 1) {
          // Native momentum scrolling for longer hands.
          grip = undefined;
          return;
        } else if (!wide) { grip = undefined; return; }
      } else if (!wide && d.kind === 'slide') { grip = undefined; return; }
      d.active = suppress = true;
      field.setPointerCapture(d.id);
      clearFlight();
      if (d.kind === 'lift') {
        d.ghost = lift(d.item, bounds(d.item.paper));
        d.item.thumb.classList.add('lifting');
        field.classList.add('drawing');
      } else if (d.kind === 'guide') {
        wake();
        d.start = middle(bounds(traveler));
        field.classList.add('guiding');
      } else field.classList.add('swiping');
    }
    if (e.cancelable) e.preventDefault();
    const now = performance.now();
    if (now > d.lastTime) d.vx = (e.clientX - d.lastX) / (now - d.lastTime);
    d.lastTime = now;
    d.lastX = e.clientX;
    if (d.kind === 'guide') {
      const limit = Math.min(115, innerWidth * .29);
      d.flight = { x: clamp(dx, limit - d.start.x, innerWidth - limit - d.start.x), y: clamp(dy, -31, 36) };
      traveler.style.translate = d.flight.x + 'px ' + d.flight.y + 'px';
      pointGuide(e.clientX);
    } else if (d.kind === 'lift') {
      const ready = dy < -28;
      if (ready !== d.ready) {
        d.ready = ready;
        drawHint(d.item, ready);
        d.ghost.classList.toggle('ready', ready);
      }
      d.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + clamp(dx / 12, -14, 14) + 'deg) scale(1.08)';
    } else if (d.kind === 'hand') {
      if (rack.scrollWidth > rack.clientWidth + 1) rack.scrollLeft = d.startScroll - dx;
      else indicate(hand.atPointer(e.clientX));
    } else {
      const dir = dx < 0 ? 1 : -1;
      indicate(cycle(getBooks(), d.book, dir));
      if (!motionEnabled()) return;
      d.dx = clamp(dx, -field.clientWidth * .62, field.clientWidth * .62);
      d.book.popup.style.translate = d.dx + 'px 0';
      d.book.popup.style.rotate = clamp(d.dx / 23, -10, 10) + 'deg';
      d.book.card.style.translate = clamp(dx * .19, -49, 49) + 'px 0';
    }
  }

  function end(e) {
    if (e.pointerId !== grip?.id) return;
    const d = grip;
    if (!d.active) { grip = undefined; return; }
    const dx = e.clientX - d.x;
    const origin = d.ghost && bounds(d.ghost);
    const pick = preview;
    reset();
    if (d.kind === 'slide') {
      const velocity = performance.now() - d.lastTime > 95 ? 0 : d.vx;
      const dir = gestureStep(dx, Math.min(660, grid.clientWidth), velocity);
      if (dir) choose(cycle(getBooks(), d.book, dir), { dir, dx: d.dx });
      else animate(d.book.popup, [
        { translate: (d.dx || 0) + 'px 0', rotate: clamp(dx / 23, -10, 10) + 'deg' },
        { translate: '0 0', rotate: '0deg' }
      ], 235);
    } else if (origin && d.y - e.clientY > 28) {
      choose(d.item, { start: origin });
    } else if (pick && pick !== d.book) {
      choose(pick, { start: bounds(pick.paper), flight: d.flight });
    }
  }

  function cancel() {
    reset();
    clearFlight();
  }

  // Stop a completed swipe from following the project link under the pointer.
  field.addEventListener('click', e => {
    if (suppress && e.detail) {
      e.preventDefault();
      e.stopPropagation();
      suppress = false;
    }
  }, true);
  field.addEventListener('pointerdown', begin);
  field.addEventListener('pointermove', move);
  field.addEventListener('pointerup', end);
  field.addEventListener('pointercancel', e => { if (grip?.id === e.pointerId) reset(); });
  field.addEventListener('lostpointercapture', e => {
    if (grip?.id === e.pointerId && e.target === field) reset();
  });
  traveler.addEventListener('click', () => choose(cycle(getBooks(), current())));
  traveler.addEventListener('focus', wake);
  traveler.addEventListener('pointerenter', wake);
  rack.addEventListener('pointerover', e => {
    if (!grip && e.pointerType === 'mouse') drawHint(byButton.get(e.target.closest('.hand-card')));
  });
  rack.addEventListener('pointerleave', () => { if (!grip) drawHint(); });
  rack.addEventListener('click', e => {
    const item = byButton.get(e.target.closest('.hand-card'));
    if (item) choose(item, { start: bounds(item.paper) });
  });
  field.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const items = getBooks();
    if (e.key === 'Escape' && grip) { reset(); return; }
    if (items.length < 2) return;
    let target, dir = 1;
    const focused = byButton.get(e.target.closest('.hand-card'));
    if (e.key === 'Home') target = items[0];
    else if (e.key === 'End') target = items.at(-1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      dir = e.key === 'ArrowLeft' ? -1 : 1;
      target = cycle(items, focused || current(), dir);
    } else return;
    e.preventDefault();
    if (target !== current()) choose(target, { dir });
    if (focused) target.thumb.focus({ preventScroll: true });
  });
  let lastWheel = -Infinity, sum = 0, direction;
  grid.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || grip || getBooks().length < 2) return;
    const x = e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!x || (!e.shiftKey && Math.abs(x) < Math.abs(e.deltaY) * 1.2)) return;
    if (e.cancelable) e.preventDefault();
    const now = performance.now(), dir = Math.sign(x);
    if (now - lastWheel > 145 || dir !== direction) sum = 0;
    lastWheel = now;
    direction = dir;
    sum += Math.abs(x) * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 220 : 1);
    if (sum >= 34) {
      sum = -Infinity;
      choose(cycle(getBooks(), current(), dir), { dir });
    }
  }, { passive: false });
  window.addEventListener('blur', reset);
  document.addEventListener('motionchange', cancel);
  return { show, update, cancel };
}
