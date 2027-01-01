import { t } from './i18n.js?v=pop1';
import { effect, motionEnabled, scrollBehavior, toss } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';

// The courier doubles as a bookmark. A long route can be browsed with one
// thumb by holding at an edge. Only the three nearest stamps need rendering.
export function mountNavigator(traveler, getStops) {
  const pass = document.querySelector('.flight-ticket');
  const reel = pass.querySelector('.ticket-reel');
  const destination = pass.querySelector('.destination');
  const prompt = pass.querySelector('.sky-label');
  const mail = document.querySelector('.mail-strip');
  const courier = traveler.querySelector('.courier');
  const nap = traveler.querySelector('.doze');
  let grip, selected, origin, repeat, sleep;
  let edge = 0;
  let keyboard = false;
  let dragged = false;
  let landing;

  function wake() {
    clearTimeout(sleep);
    traveler.classList.remove('napping');
    if (motionEnabled() && !grip && !keyboard && !traveler.matches(':focus-visible')) {
      sleep = setTimeout(() => {
        if (nap.complete && nap.naturalWidth) traveler.classList.add('napping');
      }, 9600);
    }
  }

  function name(station) {
    return station?.card.querySelector('h3').textContent || t('Sticker post', '贴纸邮局');
  }

  function nearby() {
    const { center, stops } = getStops();
    let next = stops.findIndex(stop => stop.y > center + Math.min(86, stop.height * .21));
    if (next < 0) next = stops.length;
    const prev = stops[next - 1];
    const upcoming = stops[next];
    const closest = !prev || (upcoming && upcoming.y - center < center - prev.y) ? next : next - 1;
    return { next, closest };
  }

  function update() {
    const { stops } = getStops();
    if (!stops.length) return;
    const { next } = nearby();
    const target = name(stops[next]);
    const label = t('Fly to ', '飞往') + target;
    if (traveler.getAttribute('aria-label') !== label) traveler.setAttribute('aria-label', label);
    wake();
  }

  function preview(index) {
    const { stops } = getStops();
    index = clamp(index, 0, stops.length);
    if (index === selected) return;
    const direction = index > selected ? 1 : -1;
    selected = index;
    const station = stops[selected];
    const number = station ? [index + 1, stops.length].map(n => String(n).padStart(2, '0')).join(' / ') : '✦';
    destination.textContent = number + ' · ' + name(station);
    reel.replaceChildren();
    for (let i = index - 1; i <= index + 1; i++) {
      const holder = document.createElement('span');
      if (i >= 0 && i <= stops.length) {
        const badge = stops[i]?.card.querySelector('.token') || mail.querySelector('img');
        const img = badge.cloneNode();
        img.className = '';
        img.loading = 'eager';
        holder.append(img);
      }
      reel.append(holder);
    }
    prompt.textContent = keyboard ? t('Enter to fly', '回车出发') : t('Release to fly', '松手出发');
    pass.hidden = false;
    traveler.classList.add('choosing');
    effect(reel, [
      { transform: 'translateX(' + direction * 20 + 'px) scale(.9)' },
      { transform: 'none' }
    ], { duration: 210, easing: 'ease-out' });
  }

  function reset() {
    edge = 0;
    clearInterval(repeat);
    pass.hidden = true;
    const id = grip?.id;
    grip = selected = undefined;
    keyboard = false;
    traveler.classList.remove('choosing');
    traveler.style.translate = '';
    if (id != null && traveler.hasPointerCapture(id)) traveler.releasePointerCapture(id);
    wake();
  }

  function go(index) {
    const { stops, top } = getStops();
    const station = stops[index];
    const r = traveler.getBoundingClientRect();
    reset();
    toss(r.x + r.width * .5, r.y + r.height * .5, 12, .53);
    const behavior = scrollBehavior();
    if (station) {
      const dest = top + station.y - innerHeight * .54;
      window.scrollTo({ top: Math.max(0, dest), behavior });
    } else {
      mail.scrollIntoView({ block: 'center', behavior });
      mail.focus({ preventScroll: true });
    }
    clearTimeout(landing);
    traveler.classList.add('swoop');
    landing = setTimeout(() => traveler.classList.remove('swoop'), 830);
    effect(courier.querySelector('.rune'), [
      { scale: '1' }, { scale: '1.55', rotate: '150deg', offset: .38 },
      { scale: '1', rotate: '360deg' }
    ], { duration: 670, easing: 'ease-in-out' });
  }

  function edgeTurn(dir) {
    if (edge === dir) return;
    clearInterval(repeat);
    edge = dir;
    if (dir) repeat = setInterval(() => {
      preview(selected + dir);
      grip.y = grip.lastY;
      origin = selected;
    }, 260);
  }

  traveler.addEventListener('pointerdown', e => {
    if (e.button || grip) return;
    reset();
    dragged = false;
    origin = nearby().closest;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, initialY: e.clientY };
    traveler.setPointerCapture(e.pointerId);
    wake();
  });
  traveler.addEventListener('pointermove', e => {
    if (!grip || grip.id !== e.pointerId) return;
    grip.lastY = e.clientY;
    const delta = e.clientY - grip.initialY;
    if (!dragged && Math.abs(delta) < 8) return;
    dragged = true;
    const step = clamp(innerHeight / Math.max(12, getStops().stops.length * 2), 27, 60);
    preview(origin + Math.round((e.clientY - grip.y) / step));
    const border = Math.max(42, innerHeight * .095);
    edgeTurn(e.clientY < border ? -1 : e.clientY > innerHeight - border ? 1 : 0);
    if (motionEnabled()) traveler.style.translate = clamp(e.clientX - grip.x, -36, 36) + 'px ' + delta + 'px';
  });
  traveler.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    if (selected != null) go(selected);
    else {
      // Let the browser synthesize a click for a tap.
      grip = undefined;
      wake();
    }
  });
  traveler.addEventListener('lostpointercapture', () => { if (grip) reset(); });
  traveler.addEventListener('click', e => {
    if (!dragged || !e.detail) go(selected ?? nearby().next);
    dragged = false;
  });
  traveler.addEventListener('keydown', e => {
    const key = e.key;
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
    e.preventDefault();
    keyboard = true;
    wake();
    const dir = key === 'ArrowUp' ? -1 : 1;
    const index = key === 'Home' ? 0 : key === 'End' ? getStops().stops.length : (selected ?? nearby().closest) + dir;
    preview(index);
  });
  traveler.addEventListener('blur', () => { if (keyboard) reset(); });
  traveler.addEventListener('focus', wake);
  traveler.addEventListener('pointerenter', wake);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && (grip || keyboard)) reset(); });
  document.addEventListener('motionchange', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('resize', reset);
  return { update, reset };
}
