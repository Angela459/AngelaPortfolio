import { preference, t, translate } from './i18n.js?v=pop1';
import { effect, motionEnabled } from './motion.js?v=ink2';
import { clamp, smooth } from './kinetics.js?v=ink2';
import { mountNavigator } from './flight.js?v=ink2';
import { charmParticle } from './spells.js?v=ink2';

const viewKey = 'Snowelle.worksView';
const $ = s => document.querySelector(s);
const works = $('#works');
const field = $('.journey-field');
const plate = $('#pop-book');
const traveler = $('.traveler');
const trail = $('.route-trail');
const stops = $('.flight-stops');
const path = $('.route');
const ribbon = $('.route-shine');
const controls = [...document.querySelectorAll('[data-view-mode]')];

function makeBook(card, index, openProject) {
  const entry = card.closest('.entry');
  const cover = card.querySelector('.cover > img:not(.token)');
  // A book has a drawn cover and, optionally, a four-layer puppet scene.
  // The real media stays in the inert detail template until the project opens.
  const scene = card.dataset.scene;
  if (!card.querySelector('.token')) {
    const badge = cover.cloneNode();
    badge.className = 'token';
    badge.draggable = false;
    badge.loading = 'eager';
    card.querySelector('.cover').append(badge);
  }
  const title = card.querySelector('h3').textContent;
  const number = String(index + 1).padStart(2, '0');
  card.querySelector('.sticker').textContent = number;
  entry.style.setProperty('--accent', getComputedStyle(card).getPropertyValue('--accent').trim() || '#ffd057');
  entry.style.setProperty('--slant', card.style.getPropertyValue('--lean') || '-2deg');
  entry.prepend(plate.content.cloneNode(true));
  const count = document.createElement('span');
  count.className = 'chapter';
  count.textContent = number;
  count.setAttribute('aria-hidden', 'true');
  card.querySelector('.kind').prepend(count);
  const cta = document.createElement('span');
  cta.className = 'see-story';
  cta.innerHTML = '<span data-zh="看作品">View project</span><svg class="icon" aria-hidden="true"><use href="#i-diagonal"/></svg>';
  card.append(cta);
  const book = entry.querySelector('.pop-book');
  const art = book.querySelector('.chapter-art');
  if (scene) {
    book.dataset.set = scene.split('/').at(-1).replace(/\.svg$/, '');
    art.querySelector('use').setAttribute('href', scene + '#pin');
  } else art.remove();
  const link = book.querySelector('.scene-link');
  const image = book.querySelector('.scene-image');
  const turn = book.querySelector('.turn-page');
  const action = turn.querySelector('.page-action');
  const page = turn.querySelector('.page-number');
  const total = scene ? 2 : 1;
  let current = 0;
  let flipping = false;
  let grip;
  let swiped = false;
  link.href = card.href;
  link.setAttribute('aria-label', title);
  turn.hidden = total < 2;
  translate(entry);

  function spread(side, eager) {
    const stack = document.createElement('span');
    stack.className = 'spread';
    if (side === 0) {
      const print = cover.cloneNode();
      print.draggable = false;
      print.loading = eager ? 'eager' : 'lazy';
      if (Number(cover.getAttribute('height')) > Number(cover.getAttribute('width'))) stack.classList.add('upright');
      stack.append(print);
    } else {
      const drawing = $('#puppet-stage').content.cloneNode(true);
      for (const layer of drawing.querySelectorAll('[data-layer]')) {
        layer.setAttribute('href', scene + '#' + layer.dataset.layer);
      }
      stack.append(drawing);
    }
    return stack;
  }

  function numberPage() {
    action.textContent = current ? t('Cover', '回封面') : t('Scene', '小剧场');
    turn.classList.toggle('to-cover', Boolean(current));
    page.textContent = (current + 1) + ' / ' + total;
    const reveal = current ? t('Show the cover', '回到封面') : t('Reveal the moving scene', '翻到小剧场');
    turn.setAttribute('aria-label', reveal + ' · ' + title + ' · ' + page.textContent);
    turn.title = reveal;
  }
  image.append(spread(0, false));
  numberPage();

  async function flip(direction = 1) {
    if (flipping || total < 2) return;
    flipping = true;
    const next = (current + direction + total) % total;
    const outgoing = image.lastElementChild;
    const incoming = spread(next, true);
    turn.setAttribute('aria-busy', 'true');
    const print = incoming.querySelector('img');
    if (print?.decode) await print.decode().catch(() => {});
    turn.removeAttribute('aria-busy');
    current = next;
    numberPage();
    image.append(incoming);
    outgoing.style.zIndex = '2';
    outgoing.style.transformOrigin = direction === 1 ? '6% 62%' : '94% 62%';
    const fold = effect(outgoing, [
      { transform: 'perspective(780px) rotateY(0)', opacity: 1 },
      { transform: 'perspective(780px) rotateY(' + -direction * 48 + 'deg) rotate(-3deg)', opacity: .94, offset: .47 },
      { transform: 'perspective(780px) rotateY(' + -direction * 102 + 'deg)', opacity: 0 }
    ], { duration: 410, easing: 'ease-in-out' });
    effect(incoming, [
      { transform: 'scale(.89) rotate(4deg)', filter: 'brightness(.7)' },
      { transform: 'scale(1.035) rotate(-1deg)', filter: 'brightness(1)', offset: .77 },
      { transform: 'none' }
    ], { duration: 500, easing: 'ease-out' });
    if (fold) await fold.finished.catch(() => {});
    outgoing.remove();
    flipping = false;
  }

  turn.addEventListener('click', () => flip());
  turn.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    flip(e.key === 'ArrowLeft' ? -1 : 1);
  });
  link.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || total < 2 || flipping) return;
    swiped = false;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY };
    link.setPointerCapture(e.pointerId);
  });
  link.addEventListener('pointermove', e => {
    // The cutouts move on different planes. Touch keeps its native vertical scroll.
    if (!grip && current && e.pointerType === 'mouse' && motionEnabled()) {
      const box = link.getBoundingClientRect();
      const x = clamp((e.clientX - box.left) / box.width * 2 - 1, -1, 1);
      const y = clamp((e.clientY - box.top) / box.height * 2 - 1, -1, 1);
      image.style.setProperty('--look-x', x.toFixed(3));
      image.style.setProperty('--look-y', y.toFixed(3));
    }
    if (grip?.id !== e.pointerId) return;
    const dx = e.clientX - grip.x;
    const dy = e.clientY - grip.y;
    if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy)) return;
    swiped = true;
    if (motionEnabled()) image.style.transform = 'perspective(840px) rotateY(' + clamp(dx / 4, -26, 26) + 'deg)';
  });
  link.addEventListener('pointerleave', () => {
    image.style.removeProperty('--look-x');
    image.style.removeProperty('--look-y');
  });
  link.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    const dx = e.clientX - grip.x;
    if (swiped && Math.abs(dx) > 28) flip(dx < 0 ? 1 : -1);
  });
  link.addEventListener('lostpointercapture', () => {
    grip = null;
    image.style.transform = '';
  });
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    if (!swiped) openProject(card, true, book.querySelector('.cutout').getBoundingClientRect());
    swiped = false;
  });
  return { entry, card, book, numberPage };
}

function sparkle(x, y, count = 1) {
  if (!motionEnabled() || !trail.animate || trail.childElementCount > 28) return;
  for (let i = 0; i < count; i++) {
    const particle = charmParticle();
    const size = clamp(field.clientWidth / 57, 10, 23);
    particle.style.width = size + 'px';
    particle.style.left = x - size / 2 + 'px';
    particle.style.top = y - size / 2 + 'px';
    trail.append(particle);
    const dx = (Math.random() - .5) * size * (count > 1 ? 9 : 5);
    const dy = (Math.random() - .7) * size * 6;
    const dust = effect(particle, [
      { transform: 'scale(.45)' },
      { transform: 'translate(' + dx * .8 + 'px,' + dy + 'px) scale(1.22) rotate(35deg)', offset: .4 },
      { transform: 'translate(' + dx + 'px,' + (dy + 36) + 'px) scale(.15) rotate(165deg)', opacity: 0 }
    ], { duration: 560 + Math.random() * 245, easing: 'ease-out' });
    dust.onfinish = dust.oncancel = () => particle.remove();
  }
}

// Pick Bézier controls with linearly spaced y so both the ink and the courier
// can follow the same curve with no per-frame SVG length queries.
function drawRoute(points) {
  let d = 'M' + points[0].x + ' ' + points[0].y;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const third = (b.y - a.y) / 3;
    d += 'C' + [a.x, a.y + third, b.x, b.y - third, b.x, b.y].join(' ');
  }
  path.querySelectorAll('path').forEach(line => line.setAttribute('d', d));
}

export function initJourney(cards, openProject) {
  const books = cards.map((card, i) => makeBook(card, i, openProject));
  let mode = preference(viewKey) === 'grid' ? 'grid' : 'journey';
  const reading = () => mode === 'journey' && books.length > 0;
  let visible = [];
  let route = [];
  let target = 0;
  let position = 0;
  let lastDust = 0;
  let lastFrame = 0;
  let frame = 0;
  let sectionTop = 0;
  let measuring = 0;
  let lastStop = -1;
  const bookmark = mountNavigator(traveler, () => ({ stops: visible, center: target, top: sectionTop }));
  const start = () => {
    if (!frame) frame = requestAnimationFrame(fly);
  };

  function read() {
    if (!route.length || document.querySelector('#home').hidden) return;
    const center = scrollY - sectionTop + innerHeight * .54;
    const prev = target;
    target = clamp(center, route[0].y, route.at(-1).y);
    if (prev !== target || lastStop < 0) bookmark.update();
    const animated = motionEnabled();
    for (const p of visible) {
      // At rest the current book stays open. Reverse the fold when it leaves the viewport.
      const delta = p.y - center;
      const range = innerHeight * .43 + p.height * .3;
      const entered = animated ? clamp((range - Math.abs(delta)) /
        Math.min(innerHeight * .5, p.height * .74), 0, 1) : 1;
      const progress = smooth(entered);
      const value = Math.round(progress * 1000);
      const wind = animated ? Math.round(clamp(delta / range, -1, 1) * 100) : 0;
      p.book.classList.toggle('onstage', entered > 0 && Math.abs(delta) < range);
      if (wind !== p.wind) {
        p.book.style.setProperty('--wind', wind / 100);
        p.wind = wind;
      }
      if (p.last === value) continue;
      p.last = value;
      p.entry.classList.toggle('unfolded', value === 1000);
      p.book.style.setProperty('--fold', (1 - progress) * -74 + 'deg');
      p.book.style.setProperty('--lift', (1 - progress) * 14 + '%');
      p.book.style.setProperty('--open', progress);
      p.book.style.setProperty('--fan', (1 - progress) * 14 + 'deg');
    }
    if (position !== target) start();
  }

  function fly(now) {
    frame = 0;
    if (!route.length) return;
    const elapsed = clamp(now - lastFrame, 7, 52);
    lastFrame = now;
    const delta = target - position;
    const snap = !motionEnabled() || Math.abs(delta) > innerHeight * 1.6 || Math.abs(delta) < .5;
    const travel = snap ? delta : delta * (1 - Math.exp(-elapsed / 88));
    position = snap ? target : position + travel;
    const end = route.findIndex((p, i) => i && position <= p.y);
    const a = route[end - 1], b = route[end];
    const x = a.x + (b.x - a.x) * smooth((position - a.y) / (b.y - a.y));
    const tilt = snap ? 0 : clamp((b.x - a.x) * travel * .008 + travel * .28, -14, 14);
    traveler.style.transform = 'translate3d(' + x + 'px,' + position + 'px,0) translate(-50%,-55%) rotate(' + tilt + 'deg)';
    ribbon.style.clipPath = 'inset(0 0 calc(100% - ' + position + 'px) 0)';
    const passed = position + 2 >= b.y ? end : end - 1;
    if (lastStop !== passed) {
      for (const [i, stop] of [...stops.children].entries()) stop.classList.toggle('lit', i < passed);
      if (!snap && lastStop >= 0) sparkle(x, position, 10);
      lastStop = passed;
    }
    if (Math.abs(lastDust - position) > 24) {
      if (!snap) sparkle(x, position);
      lastDust = position;
    }
    if (!snap) start();
  }

  function measure() {
    measuring = 0;
    route = [];
    stops.replaceChildren();
    trail.replaceChildren();
    if (!reading() || !visible.length || !field.offsetWidth) return;
    const box = field.getBoundingClientRect();
    const width = box.width;
    sectionTop = scrollY + box.top;
    const slim = matchMedia('(max-width: 760px)').matches;
    // Keep the swinging wing tips inside even a 320px-wide screen.
    const middle = width * (slim ? .077 : .5);
    const edge = slim ? 34 : Math.min(83, width * .067);
    route.push({ x: middle, y: edge });
    visible.forEach((p, i) => {
      const rect = p.entry.getBoundingClientRect();
      const side = i % 2 ? -1 : 1;
      p.x = middle + width * side * (slim ? .009 : .046);
      p.y = rect.top - box.top + rect.height * (slim ? .43 : .5);
      p.height = rect.height;
      p.last = -1;
      route.push(p);
      const stop = document.createElement('span');
      stop.className = 'waypoint';
      stop.style.cssText = 'left:' + p.x + 'px;top:' + p.y + 'px;';
      stop.innerHTML = '<svg viewBox="0 0 64 64"><use href="#sd-gem"/></svg>';
      stops.append(stop);
    });
    route.push({ x: middle, y: box.height - edge });
    drawRoute(route);
    lastStop = -1;
    read();
    position = target;
    lastDust = position;
    start();
  }

  function resize() {
    if (!measuring) measuring = requestAnimationFrame(measure);
  }

  function refresh() {
    bookmark.reset();
    works.dataset.layout = reading() ? 'journey' : 'grid';
    for (const btn of controls) btn.setAttribute('aria-pressed', String(btn.dataset.viewMode === mode));
    visible = books.filter(item => !item.card.hidden);
    visible.forEach(({ entry }, i) => entry.classList.toggle('reverse', i % 2 === 1));
    resize();
  }

  for (const btn of controls) {
    btn.addEventListener('click', () => {
      if (mode === btn.dataset.viewMode) return;
      mode = btn.dataset.viewMode;
      preference(viewKey, mode);
      refresh();
    });
  }
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    observer.observe($('.hero'));
    observer.observe(works);
  }
  document.fonts?.ready.then(resize);
  document.addEventListener('motionchange', resize);
  document.addEventListener('languagechange', () => {
    for (const book of books) book.numberPage();
    bookmark.update();
    resize();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', read, { passive: true });
  refresh();
  return { reading, refresh };
}
