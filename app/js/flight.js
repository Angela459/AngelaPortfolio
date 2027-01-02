import { t } from './i18n.js?v=pop1';
import { effect, motionEnabled } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';
import { createCast } from './cast.js?v=cast1';
import { cycle, gestureStep, charge } from './hand.js?v=cast1';

const ease = 'cubic-bezier(.2,.78,.2,1)';
const bounds = node => node.getBoundingClientRect();
const middle = rect => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

export function mountFlight({ field, traveler, hand, deck, shuffle, getBooks, current, choose, sparkle }) {
  const grid = field.querySelector('.project-grid');
  const rack = field.querySelector('.hand');
  const pile = shuffle.querySelector('.draw-stack i:last-child');
  const cast = createCast(field, animate);
  const hint = traveler.querySelector('.tug');
  const nap = traveler.querySelector('.doze');
  const byButton = new Map(getBooks().map(item => [item.thumb, item]));
  const running = new Set();
  let grip, suppress, sleep, swoop, edgeTimer, preview;
  let press, chargeFrame, draw, ignoreDraw;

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
    cast.clear();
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
      const pair = field.classList.contains('paired');
      traveler.setAttribute('aria-label', pair ? t('Separate the cards', '拆开双卡') : t('Fly to ', '飞往') + cycle(items, current()).title);
      hint.textContent = pair ? t('Split', '拆牌') : t('Swipe', '左右滑');
    }
    wake();
  }

  function drawHint(item) {
    if (field.classList.contains('paired')) return;
    hint.textContent = item ? t('Hold to cast', '按住蓄力') : t('Swipe', '左右滑');
  }

  function throwOut(old, dir, dx) {
    if (!old) return;
    old.entry.classList.add('departing');
    const distance = Math.min(670, field.clientWidth * .65);
    const release = animate(old.popup, [
      { translate: dx + 'px 0', rotate: clamp(dx / 23, -10, 10) + 'deg', opacity: 1 },
      { translate: (-dir * distance) + 'px -15%', rotate: -dir * 31 + 'deg', scale: '.61', opacity: 0 }
    ], 257);
    if (release) release.onfinish = () => old.entry.classList.remove('departing');
    else old.entry.classList.remove('departing');
  }

  function show(old, item, options = {}) {
    clearFlight();
    update();
    if (!motionEnabled() || !field.offsetWidth) return;
    const { start, dir = 1, dx = 0, flight } = options;
    if (!start && old !== item) throwOut(old, dir, dx);
    const impact = cast.play(item, options);
    const flying = flight || { x: dir * -12, y: -8 };
    const landing = animate(traveler, [
      { translate: flying.x + 'px ' + flying.y + 'px', rotate: '0deg' },
      { translate: '0 -18px', rotate: '-5deg', offset: .63 },
      { translate: '0 5px', rotate: '3deg', offset: .81 },
      { translate: '0 0', rotate: '0deg' }
    ], impact + 267);
    const at = bounds(item.book), base = bounds(field);
    if (landing) landing.onfinish = () => sparkle(at.right - base.left - 30, at.top - base.top + 13, 5);
    clearTimeout(swoop);
    traveler.classList.add('swoop');
    swoop = setTimeout(() => traveler.classList.remove('swoop'), impact + 267);
  }

  function clearDraw() {
    const d = draw;
    draw = undefined;
    if (!d) return;
    clearTimeout(d.timer);
    if (d.id != null && shuffle.hasPointerCapture(d.id)) shuffle.releasePointerCapture(d.id);
    shuffle.classList.remove('picking');
    if (d.fan) clearFlight();
  }

  function openFan(d) {
    if (draw !== d || d.fan) return;
    clearTimeout(d.timer);
    clearFlight();
    shuffle.classList.add('picking');
    d.fan = cast.fan(deck.offer(getBooks(), current()), pile);
  }

  function dealRandom() {
    const item = deck.draw(getBooks(), current());
    if (item) choose(item, { start: bounds(pile), faceDown: true, power: .87 });
  }

  function commitDraw() {
    if (!draw?.fan) return;
    const { item, start } = draw.fan.chosen();
    clearDraw();
    choose(deck.take(item), { start, faceDown: true, power: 1 });
  }

  shuffle.addEventListener('pointerdown', e => {
    if (e.button || draw || grip || !e.isPrimary || getBooks().length < 2) return;
    ignoreDraw = false;
    shuffle.setPointerCapture(e.pointerId);
    const d = draw = { id: e.pointerId, x: e.clientX, y: e.clientY };
    d.timer = setTimeout(() => openFan(d), 235);
  });
  shuffle.addEventListener('pointermove', e => {
    if (e.pointerId !== draw?.id) return;
    if (Math.hypot(e.clientX - draw.x, e.clientY - draw.y) > 12) openFan(draw);
    draw.fan?.point(e.clientX, e.clientY, draw.x);
  });
  shuffle.addEventListener('pointerup', e => {
    if (e.pointerId !== draw?.id) return;
    if (draw.fan) { ignoreDraw = true; commitDraw(); }
    else clearDraw();
  });
  shuffle.addEventListener('click', e => {
    if (!ignoreDraw || !e.detail) dealRandom();
    ignoreDraw = false;
  });
  for (const name of ['lostpointercapture', 'pointercancel']) {
    shuffle.addEventListener(name, e => { if (e.pointerId === draw?.id) clearDraw(); });
  }
  shuffle.addEventListener('keydown', e => {
    if (e.key === ' ' && !draw && !grip && !e.repeat) {
      e.preventDefault();
      openFan(draw = {});
    } else if (draw?.fan && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      draw.fan.step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  shuffle.addEventListener('keyup', e => {
    if (e.key === ' ') { e.preventDefault(); commitDraw(); }
  });
  shuffle.addEventListener('blur', clearDraw);

  function indicate(item) {
    if (preview === item) return;
    preview?.thumb.classList.remove('highlighted');
    preview = item;
    preview?.thumb.classList.add('highlighted');
  }

  // Pan only while the pointer dwells at an edge. A drag can reach the other
  // end of a long hand without losing the lifted card or requiring a second touch.
  function followEdge(d, enabled = true) {
    const r = bounds(rack);
    const dir = !enabled ? 0 : d.lastX < r.left + 32 ? -1 : d.lastX > r.right - 32 ? 1 : 0;
    if (dir === d.edge) return;
    clearTimeout(edgeTimer);
    d.edge = dir;
    if (!dir || rack.scrollWidth <= rack.clientWidth + 1) return;
    function advance() {
      if (grip !== d || d.edge !== dir) return;
      const old = rack.scrollLeft;
      rack.scrollLeft += dir * current().thumb.offsetWidth;
      if (old === rack.scrollLeft) return;
      if (d.lift) pointStack(d);
      else pointGuide(d);
      if (d.edge === dir) edgeTimer = setTimeout(advance, 230);
    }
    edgeTimer = setTimeout(advance, d.lift ? 345 : 230);
  }

  function pointGuide(d) {
    const x = d.lastX;
    const item = hand.atPointer(x);
    indicate(item);
    hint.textContent = item.number + ' · ' + item.title;
    followEdge(d);
  }

  function pointStack(d) {
    const other = hand.atPointer(d.lastX);
    const box = bounds(other.thumb);
    const alongHand = d.lastY > box.top - box.height * .31 && d.lastY < box.bottom + 16;
    const dx = d.lastX - d.x + rack.scrollLeft - d.startScroll;
    // At either end of a scrolling hand the last few pixels are just padding.
    const margin = rack.scrollWidth > rack.clientWidth + 1 ? 42 : 5;
    const near = alongHand && d.lastX > box.left - margin && d.lastX < box.right + margin;
    d.pair = near && other !== d.item && Math.abs(dx) > box.width * .48 ? other : undefined;
    indicate(d.pair);
    field.classList.toggle('linking', !!d.pair);
    followEdge(d, alongHand && Math.abs(d.lastX - d.x) > 18);
    cancelAnimationFrame(chargeFrame);
    energize(d);
  }

  function reset(returnCard = false) {
    clearTimeout(edgeTimer);
    clearTimeout(press);
    cancelAnimationFrame(chargeFrame);
    const d = grip;
    grip = undefined;
    if (d) {
      if (d.lift) {
        if (returnCard) {
          rack.scrollLeft = d.startScroll;
          d.lift.putBack();
        } else cast.clear();
      }
      if (field.hasPointerCapture(d.id)) field.releasePointerCapture(d.id);
      d.item?.thumb.classList.remove('lifting');
      if (d.book) {
        d.book.popup.style.translate = d.book.popup.style.rotate = '';
        d.book.card.style.translate = '';
      }
    }
    field.classList.remove('drawing', 'swiping', 'guiding', 'linking');
    traveler.style.translate = '';
    indicate();
    update();
  }

  function energize(d) {
    if (d !== grip) return;
    const pull = d.y - d.lastY;
    const held = performance.now() - d.time;
    const { power, armed } = charge(pull, held, d.distance, d.retracted || pull < -9);
    if (d.pair) hint.textContent = t('Link!', '双卡连携！');
    else if (armed !== d.armed || (power === 1) !== (d.power === 1) || d.lastPair) {
      hint.textContent = !armed ? t('Pull up', '向上抽') : power === 1
        ? t('Release!', '松手施法！') : t('Play!', '松手出牌');
    }
    d.armed = armed; d.power = power; d.lastPair = d.pair;
    d.lift.move(d.lastX - d.x, -pull, power, d.pair);
    if (held < 670) chargeFrame = requestAnimationFrame(() => energize(d));
  }

  function activate(d) {
    if (d !== grip || d.active) return;
    clearTimeout(press);
    d.active = suppress = true;
    field.setPointerCapture(d.id);
    clearFlight();
    if (d.kind === 'lift') {
      d.distance = clamp(grid.offsetHeight * .42, 100, 205);
      d.lift = cast.hold(d.item, d.book);
      d.item.thumb.classList.add('lifting');
      field.classList.add('drawing');
      energize(d);
    } else if (d.kind === 'guide') {
      wake();
      d.start = middle(bounds(traveler));
      field.classList.add('guiding');
    } else field.classList.add('swiping');
  }

  function begin(e) {
    suppress = false;
    if (grip || draw || e.button || !e.isPrimary || e.target.closest('.peel,.turn-page')) return;
    const thumb = e.target.closest('.hand-card');
    const area = e.target.closest('.project-grid,.traveler,.hand');
    if (!area || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || (!thumb && getBooks().length < 2)) return;
    const kind = area === grid ? 'slide' : area === traveler ? 'guide' : 'hand';
    if (kind === 'hand' && field.querySelector('.dealing .entering')) clearFlight();
    const now = performance.now();
    const d = grip = {
      kind, item: byButton.get(thumb), book: current(), id: e.pointerId, time: now,
      x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, lastTime: now,
      vx: 0, startScroll: rack.scrollLeft, touch: e.pointerType === 'touch'
    };
    // Release outside the field must still disarm a pending long press.
    if (d.item) d.item.thumb.setPointerCapture(e.pointerId);
    if (d.item) press = setTimeout(() => {
      d.kind = 'lift';
      activate(d);
    }, 272);
  }

  function move(e) {
    if (grip?.id !== e.pointerId) return;
    const d = grip;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const wide = Math.abs(dx) > Math.abs(dy);
    if (!d.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < (d.touch ? 9 : 6)) return;
      clearTimeout(press);
      if (d.kind === 'hand') {
        if (d.item && ((!wide && dy < 0) || (wide && !d.touch && rack.scrollWidth <= rack.clientWidth + 1))) d.kind = 'lift';
        else if (wide && d.touch && rack.scrollWidth > rack.clientWidth + 1) {
          grip = undefined; // Let a long hand scroll with native inertia.
          return;
        } else if (!wide) { grip = undefined; return; }
      } else if (!wide && d.kind === 'slide') { grip = undefined; return; }
      activate(d);
    }
    if (e.cancelable) e.preventDefault();
    const now = performance.now();
    if (now > d.lastTime) d.vx = (e.clientX - d.lastX) / (now - d.lastTime);
    d.lastTime = now;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    if (d.kind === 'guide') {
      const limit = Math.min(115, innerWidth * .29);
      d.flight = { x: clamp(dx, limit - d.start.x, innerWidth - limit - d.start.x), y: clamp(dy, -31, 36) };
      traveler.style.translate = d.flight.x + 'px ' + d.flight.y + 'px';
      pointGuide(d);
    } else if (d.kind === 'lift') {
      if (dy < -26) d.retracted = true;
      pointStack(d);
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
    clearTimeout(press);
    if (!d.active) { grip = undefined; return; }
    const dx = e.clientX - d.x;
    const origin = d.lift?.origin();
    const pairStart = d.pair && bounds(d.pair.paper);
    const pick = preview;
    reset(!d.armed && !d.pair);
    if (d.kind === 'slide') {
      const velocity = performance.now() - d.lastTime > 95 ? 0 : d.vx;
      const dir = gestureStep(dx, Math.min(660, grid.clientWidth), velocity);
      if (dir) choose(cycle(getBooks(), d.book, dir), { dir, dx: d.dx });
      else animate(d.book.popup, [
        { translate: (d.dx || 0) + 'px 0', rotate: clamp(dx / 23, -10, 10) + 'deg' },
        { translate: '0 0', rotate: '0deg' }
      ], 235);
    } else if (origin && d.pair) {
      choose(d.item, { start: origin, power: 1, pair: d.pair, pairStart });
    } else if (origin && d.armed) {
      choose(d.item, { start: origin, power: Math.max(.48, d.power) });
    } else if (pick && pick !== d.book) {
      choose(pick, { start: bounds(pick.paper), flight: d.flight });
    }
  }

  function cancel() {
    clearDraw();
    reset();
    clearFlight();
    clearTimeout(swoop);
    traveler.classList.remove('swoop');
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (draw) { ignoreDraw = true; clearDraw(); }
    else if (grip) { suppress = true; reset(true); }
    else if (field.classList.contains('paired') && field.contains(document.activeElement)) choose(current(), { fold: true });
  });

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
  // A press can turn into a sideways stack. Only claim that touch once the
  // card has been picked up, leaving normal swipes to the native scroll view.
  rack.addEventListener('touchmove', e => {
    if (grip?.lift && e.touches.length === 1 && e.cancelable) e.preventDefault();
  }, { passive: false });
  window.addEventListener('pointerup', end, true);
  window.addEventListener('pointercancel', e => { if (grip?.id === e.pointerId) reset(); }, true);
  field.addEventListener('lostpointercapture', e => {
    if (grip?.id === e.pointerId && e.target === field) reset();
  });
  traveler.addEventListener('click', () => {
    if (field.classList.contains('paired')) choose(current(), { fold: true });
    else choose(cycle(getBooks(), current()));
  });
  traveler.addEventListener('focus', wake);
  traveler.addEventListener('pointerenter', wake);
  rack.addEventListener('pointerover', e => {
    if (!grip && e.pointerType === 'mouse') drawHint(byButton.get(e.target.closest('.hand-card')));
  });
  rack.addEventListener('pointerleave', () => { if (!grip) drawHint(); });
  rack.addEventListener('click', e => {
    const item = byButton.get(e.target.closest('.hand-card'));
    if (item) choose(item, {
      start: bounds(item.paper), pair: e.shiftKey && current() !== item ? current() : undefined
    });
  });
  field.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const items = getBooks();
    if (grip || draw) return;
    if (items.length < 2) return;
    let target, dir = 1;
    const focused = byButton.get(e.target.closest('.hand-card'));
    if (e.shiftKey && e.key === 'Enter' && focused && focused !== current()) {
      e.preventDefault();
      choose(focused, { start: bounds(focused.paper), pair: current(), power: 1 });
      return;
    }
    if (e.key === 'Home') target = items[0];
    else if (e.key === 'End') target = items.at(-1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      dir = e.key === 'ArrowLeft' ? -1 : 1;
      target = cycle(items, focused || current(), dir);
    } else return;
    e.preventDefault();
    if (target !== current() || field.classList.contains('paired')) choose(target, { dir });
    if (focused) target.thumb.focus({ preventScroll: true });
  });
  let lastWheel = -Infinity, sum = 0, direction;
  grid.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || grip || draw || getBooks().length < 2) return;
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
  window.addEventListener('blur', cancel);
  window.addEventListener('resize', () => { if (grip || draw) cancel(); });
  rack.addEventListener('pointermove', e => {
    if (grip || e.pointerType !== 'mouse') return;
    const card = e.target.closest('.hand-card');
    if (!card) return;
    const box = bounds(card);
    const x = Math.round((e.clientX - box.left) * 100 / box.width);
    const y = Math.round((e.clientY - box.top) * 100 / box.height);
    card.style.setProperty('--light', x + '% ' + y + '%');
  });
  document.addEventListener('motionchange', cancel);
  return { show, update, cancel, dealHand() {
    if (!grip && !draw) cast.dealHand(getBooks(), pile);
  } };
}
