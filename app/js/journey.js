import { t, translate } from './i18n.js?v=pop1';
import { effect, motionEnabled, scrollBehavior } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';
import { mountHand, makeDeck } from './hand.js?v=atlas1';
import { mountFlight } from './flight.js?v=atlas1';
import { charmParticle } from './spells.js?v=motion2';

const $ = s => document.querySelector(s);
const works = $('#works');
const field = $('.journey-field');
const plate = $('#pop-book');
const traveler = $('.traveler');
const trail = $('.route-trail');
const gem = $('.waypoint');
const path = $('.route');
const flight = $('.page-flight');
const glider = flight.querySelector('.glider');
const tails = flight.querySelector('.flight-tails');
const reader = traveler.querySelector('.reader');
const stacked = matchMedia('(max-width: 623px)');

function makeBook(card, index, openProject, discover) {
  const entry = card.closest('.entry');
  const cover = card.querySelector('.cover > img:not(.token)');
  const story = entry.querySelector('template').content;
  const shots = [...story.querySelectorAll('.project-shots img')];
  // Featured pictures can lead the spread without changing the detailed gallery.
  const featured = (card.dataset.preview || '').split(',').map(n => shots[Number(n) - 1]).filter(Boolean);
  const pictures = [...new Set([...featured, ...shots])];
  if (!pictures.length) pictures.push(cover);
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
  const theme = getComputedStyle(card);
  const color = theme.getPropertyValue('--accent').trim() || '#ffd057';
  const sky = theme.getPropertyValue('--wash').trim() || '#ffeedd';
  entry.style.setProperty('--accent', color);
  entry.classList.toggle('long-title', title.length > 17);
  card.draggable = false;
  entry.style.setProperty('--slant', card.style.getPropertyValue('--lean') || '-2deg');
  entry.prepend(plate.content.cloneNode(true));
  const count = document.createElement('span');
  count.className = 'chapter';
  count.textContent = number;
  count.setAttribute('aria-hidden', 'true');
  card.querySelector('.kind').prepend(count);
  const cta = document.createElement('span');
  cta.className = 'see-story';
  cta.innerHTML = '<span data-zh="看作品">View project</span><svg class="icon" aria-hidden="true"><use href="#i-book"/></svg>';
  card.append(cta);
  const book = entry.querySelector('.pop-book');
  const art = book.querySelector('.chapter-art');
  if (card.dataset.scene && document.getElementById('paper-' + card.dataset.scene)) {
    art.querySelector('use').setAttribute('href', '#paper-' + card.dataset.scene);
  } else art.remove();
  const link = book.querySelector('.scene-link');
  const image = book.querySelector('.scene-image');
  const turn = book.querySelector('.turn-page');
  const page = turn.querySelector('.page-number');
  const total = pictures.length;
  let current = 0;
  let flipping = false;
  link.href = card.href;
  link.setAttribute('aria-label', title);
  turn.hidden = total < 2;
  translate(entry);

  function spread(start) {
    const stack = document.createElement('span');
    stack.className = 'spread';
    const big = pictures[start];
    const tall = +big.getAttribute('height') > +big.getAttribute('width');
    if (tall) stack.classList.add('upright');
    for (let i = 0; i < (tall ? Math.min(3, total) : 1); i++) {
      const shot = pictures[(start + i) % total];
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.loading = 'eager';
      img.addEventListener('error', () => {
        if (shot.dataset.pageSrc) img.src = shot.getAttribute('src');
        else {
          img.src = cover.src;
          stack.classList.add('upright');
        }
      }, { once: true });
      img.src = shot.dataset.pageSrc || shot.getAttribute('src');
      stack.append(img);
    }
    return stack;
  }

  function numberPage() {
    page.textContent = (current + 1) + ' / ' + total;
    turn.setAttribute('aria-label', t('Flip photo', '翻照片') + ' · ' + title + ' · ' + page.textContent);
  }
  function load() {
    if (!image.childElementCount) image.append(spread(0));
  }
  numberPage();

  async function flip(direction = 1) {
    if (flipping || total < 2) return;
    flipping = true;
    const next = (current + direction + total) % total;
    const outgoing = image.lastElementChild;
    const incoming = spread(next);
    turn.setAttribute('aria-busy', 'true');
    await Promise.allSettled([...incoming.children].map(img => img.decode?.()));
    turn.removeAttribute('aria-busy');
    current = next;
    numberPage();
    image.append(incoming);
    if (entry.matches('.current,.partner')) sendPage(book);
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

  turn.addEventListener('click', () => {
    discover(card);
    flip();
  });
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    openProject(card, true, book.querySelector('.cutout').getBoundingClientRect());
  });
  return { entry, card, book, link, cover, color, sky, number, title, load, flip, numberPage,
    popup: book.querySelector('.popup') };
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

// A flipped photo sends a paper plane back to the reader.
let trip;
function stopFlight() {
  trip?.cancel();
  trip = null;
  flight.hidden = true;
}

function sendPage(book) {
  if (!motionEnabled() || !glider.animate || !CSS.supports('offset-path', 'path("M0 0L1 1")')) return;
  const a = reader.getBoundingClientRect();
  const b = book.getBoundingClientRect();
  if (!a.width || !b.width || b.bottom < 0 || b.top > innerHeight || traveler.hidden) return;
  if (Math.abs(a.y - b.y) > b.height * 1.3) return;
  stopFlight();
  const base = field.getBoundingClientRect();
  const x = a.left + a.width * .46;
  const y = a.top + a.height * .65;
  const dx = b.left + b.width * (a.left < b.left ? .86 : .14) - x;
  const dy = b.top + b.height * .05 - y;
  const r = clamp(Math.abs(dx) * .08, 16, 38);
  const top = Math.min(0, dy) - r * .68;
  const mid = dx * .46;
  const curl = Math.sign(dx) * r * 1.8;
  const d = 'M0 0 C' + [dx * .2, 0, dx * .1, top, mid, top] +
    ' C' + [mid + curl, top, mid - curl, top - 2 * r, mid - curl * .4, top - .3 * r] +
    ' C' + [mid, top + r * .8, dx * .84, top - r, dx, dy];
  flight.style.left = x - base.left + 'px';
  flight.style.top = y - base.top + 'px';
  flight.style.setProperty('--trail', document.body.style.getPropertyValue('--charm') ||
    getComputedStyle(book).getPropertyValue('--accent'));
  for (const line of tails.children) line.setAttribute('d', d);
  glider.style.offsetPath = 'path("' + d + '")';
  glider.style.offsetRotate = 'reverse';
  // Apply the scale after the motion path, or the path itself shrinks at take-off.
  const mirror = dx >= 0 ? 'scaleY(-1) ' : '';
  flight.hidden = false;
  const timing = { duration: clamp(610 + Math.abs(dx) * .61, 760, 1100),
    direction: 'reverse', easing: 'ease-in-out' };
  const trace = effect(tails, [
    { strokeDashoffset: '0', opacity: 0 },
    { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 },
    { strokeDashoffset: '-1', opacity: 0 }
  ], timing);
  const plane = trip = effect(glider, [
    { offsetDistance: '0%', transform: mirror + 'scale(.12)' },
    { transform: mirror + 'scale(1)', offset: .18 },
    { transform: mirror + 'scale(1)', offset: .84 },
    { offsetDistance: '100%', transform: mirror + 'scale(.12)' }
  ], timing);
  plane.oncancel = () => trace.cancel();
  plane.onfinish = () => {
    if (trip !== plane) return;
    trip = null;
    flight.hidden = true;
    sparkle(x - base.left, y - base.top, 6);
  };
}

// Connect the courier to the selected card, including when the hand is scrolling.
function traceCard(x) {
  if (!field.offsetWidth || traveler.hidden || field.classList.contains('paired')) return;
  const w = field.clientWidth;
  const left = traveler.offsetLeft;
  const top = traveler.offsetTop + traveler.offsetHeight * .38;
  const card = field.querySelector('.hand-card[aria-pressed="true"]');
  if (!card) return;
  const rack = field.querySelector('.hand');
  const y = rack.offsetTop + card.offsetTop + 7;
  const bend = field.querySelector('.project-grid').offsetHeight;
  const end = clamp(x + rack.offsetLeft, -30, w + 30);
  let d, gemX, gemY;
  if (stacked.matches) {
    const edge = w * 1.034;
    d = 'M' + left + ' ' + top + ' C' + [edge, top + 5, edge, top + 17, edge, top + 62] +
      ' V' + (bend - 10) + ' Q' + [edge, bend + 15, edge - 30, bend + 15] +
      ' C' + [edge - 46, bend + 15, end, bend + 12, end, y];
    gemX = edge;
    gemY = top + 78;
  } else {
    const mid = bend - w * .026;
    const span = mid - top;
    d = 'M' + left + ' ' + top + ' C' + [left + w * .037, top + span * .36,
      left, top + span * .76, left, mid] +
      ' C' + [left, bend + w * .046, end, bend + 2, end, y];
    gemX = left + w * .009;
    gemY = top + span * .69;
  }
  path.querySelectorAll('path').forEach(line => line.setAttribute('d', d));
  gem.style.left = gemX + 'px';
  gem.style.top = gemY + 'px';
}

export function initJourney(cards, openProject, discover) {
  const books = cards.map((card, i) => makeBook(card, i, openProject, discover));
  const grid = field.querySelector('.project-grid');
  const rack = field.querySelector('.hand');
  const status = field.querySelector('.hand-status');
  const shuffle = $('#shuffle');
  const deck = makeDeck();
  const hand = mountHand(rack, books, traceCard);
  let visible = books;
  let active, partner;
  const controls = mountFlight({
    field, hand, deck, shuffle, traveler, getBooks: () => visible, current: () => active, choose, sparkle
  });

  function resize() {
    if (!active || !field.offsetWidth) return;
    traveler.style.top = (partner ? grid.offsetHeight * (stacked.matches ? .48 : .39) : stacked.matches
      ? active.book.offsetTop + active.book.offsetHeight * .39
      : grid.offsetHeight * .415) + 'px';
    hand.resize();
  }

  function present(book) {
    book.entry.classList.add('current');
    book.entry.inert = false;
    book.load();
    works.style.setProperty('--sky-color', book.sky);
    status.textContent = book.number + ' · ' + book.title;
    active = book;
  }

  // A linked play opens two live pages. Their galleries, bookmarks and detail
  // links stay attached to the same entries used for single-card browsing.
  function pairWith(other) {
    if (partner) {
      partner.entry.classList.remove('partner');
      partner.entry.inert = partner !== active;
      partner.thumb.setAttribute('aria-pressed', String(partner === active));
    }
    partner = other && other !== active && visible.includes(other) ? other : undefined;
    field.classList.toggle('paired', !!partner);
    if (partner) {
      partner.entry.classList.add('partner');
      partner.entry.inert = false;
      partner.load();
      partner.thumb.setAttribute('aria-pressed', 'true');
      status.textContent = active.title + ' × ' + partner.title;
    }
  }

  function choose(book, options = {}) {
    if (!book || !visible.includes(book)) return;
    // Only a deliberate draw or preview counts. Filtering and restoring the hand are passive.
    if (!options.fold) {
      discover(book.card);
      if (options.pair) discover(options.pair.card);
    }
    // A hand near the top of a small viewport can have its book offscreen.
    if (options.start || document.activeElement?.matches('.hand-card')) {
      const area = grid.getBoundingClientRect();
      if (area.top < $('.site-header').offsetHeight - 20 || area.top > innerHeight * .68) {
        works.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
      }
    }
    if (book === active && !partner && !options.pair) {
      if (options.start) controls.show(book, book, options);
      book.flip();
      return;
    }
    const old = active;
    const wasPaired = !!partner;
    pairWith();
    const keyboard = old?.entry.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    stopFlight();
    if (old) {
      old.entry.classList.remove('current');
      old.entry.inert = true;
    }
    present(book);
    hand.select(book);
    if (options.pair) pairWith(options.pair);
    if (wasPaired || partner) resize();
    if (keyboard) book.card.focus({ preventScroll: true });
    if (!options.fold) controls.show(old, book, options);
    else {
      controls.cancel();
      effect(book.popup, [{ scale: '.77', rotate: '-9deg' }, { scale: '1.05', rotate: '1deg', offset: .7 },
        { scale: '1', rotate: '0deg' }], { duration: 335, easing: 'ease-out' });
    }
    history.replaceState({ ...history.state, album: book.card.dataset.slug, companion: partner?.card.dataset.slug }, '', location.href);
  }

  // Filters, history navigation and returning from a detail all share this path.
  function refresh(preferred, animate = false) {
    controls.cancel();
    stopFlight();
    pairWith();
    const filtered = books.filter(book => !book.card.hidden);
    if (filtered.length !== visible.length || filtered.some((book, i) => book !== visible[i])) deck.reset();
    visible = filtered;
    field.hidden = !visible.length;
    shuffle.hidden = visible.length < 2;
    field.classList.toggle('single', visible.length < 2);
    const book = visible.find(b => b.card === preferred) ||
      (visible.includes(active) ? active : visible[0]);
    for (const p of books) {
      p.entry.inert = p !== book;
      p.entry.classList.toggle('current', p === book);
    }
    active = book;
    if (book) present(book);
    hand.filter(visible, book);
    if (preferred && !animate) pairWith(visible.find(p => p.card.dataset.slug === history.state?.companion));
    controls.update();
    resize();
    if (!animate || !book) return;
    controls.dealHand();
    effect(book.popup, [
      { transform: 'perspective(850px) rotateX(-39deg) scale(.93)' },
      { transform: 'perspective(850px) rotateX(3deg) rotate(var(--slant))', offset: .74 },
      { transform: 'perspective(850px) rotateX(0deg) rotate(var(--slant))' }
    ], { duration: 425, easing: 'ease-out' });
  }

  document.addEventListener('languagechange', () => {
    for (const book of books) book.numberPage();
    controls.update();
    resize();
  });
  document.fonts?.ready.then(resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(grid);
  window.addEventListener('resize', resize);
  works.dataset.layout = 'journey';
  refresh();
  if (window.IntersectionObserver) {
    const entrance = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .3)) return;
      entrance.disconnect();
      controls.dealHand();
    }, { threshold: .3 });
    entrance.observe(rack);
  }
  return { refresh, suspend() { controls.cancel(); stopFlight(); } };
}
