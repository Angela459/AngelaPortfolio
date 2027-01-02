import { effect, motionEnabled } from './motion.js?v=motion2';

// The cartridges in the page are the catalogue. Read their translated labels
// after each language change, keeping the selected cover and its position.
export function initGames() {
  const section = document.querySelector('#games');
  const link = document.querySelector('.nav-link[href="#games"]');
  const shelf = section.querySelector('.game-carts');
  const carts = [...shelf.querySelectorAll('.cartridge')];
  const desk = section.querySelector('.game-desk');
  const display = desk.querySelector('.lcd .tape-art');
  const port = desk.querySelector('.inserted-tape');
  const pad = desk.querySelector('.handheld');
  const note = desk.querySelector('.game-info');
  const counter = section.querySelector('.tape-counter');
  const total = carts.length;
  let index = 0;
  const effects = new Set();
  const digits = value => String(value).padStart(2, '0');

  function describe() {
    const item = carts[index];
    if (!item) return;
    note.querySelector('h3').textContent = item.querySelector('.tape-name').textContent;
    note.querySelector('.game-genre').textContent = item.querySelector('.tape-genre')?.textContent || '';
    note.querySelector('p').textContent = item.querySelector('.tape-note')?.textContent || '';
    counter.textContent = digits(index + 1) + ' / ' + digits(total);
  }

  function move(node, frames, duration, delay = 0, easing = 'ease-out') {
    const playing = effect(node, frames, { duration, delay, easing, fill: 'backwards' });
    if (!playing) return;
    effects.add(playing);
    playing.onfinish = playing.oncancel = () => {
      effects.delete(playing);
      if (node.classList.contains('tape-flight')) node.remove();
    };
  }

  function stop() {
    for (const playing of effects) playing.cancel();
    effects.clear();
    section.querySelector('.tape-flight')?.remove();
  }

  function insert(item) {
    const from = item.getBoundingClientRect(), to = port.getBoundingClientRect();
    const base = section.getBoundingClientRect();
    const x = to.left - base.left + to.width / 2;
    const y = to.top - base.top;
    const dx = from.left + from.width / 2 - base.left - x;
    const dy = from.top + from.height / 2 - base.top - y;
    const unit = Math.min(165, from.width);
    const flying = item.cloneNode(true);
    flying.classList.add('tape-flight');
    flying.inert = true;
    flying.removeAttribute('aria-pressed');
    flying.setAttribute('aria-hidden', 'true');
    flying.style.width = unit + 'px';
    flying.style.left = x + 'px';
    flying.style.top = y + 'px';
    section.append(flying);
    const pose = (x, y, tilt, size) =>
      'translate(' + x + 'px,' + y + 'px) rotate(' + tilt + 'deg) scale(' + size + ')';
    // Drop the lower edge through the slot. The real cartridge remains
    // available on the shelf for a second selection throughout the move.
    const size = to.width / unit;
    move(flying, [
      { transform: pose(dx, dy, 0, from.width / unit), clipPath: 'inset(0)' },
      { transform: pose(dx * .62, Math.min(0, dy * .16) - unit * .2, -27, 1.16), offset: .35 },
      { transform: pose(0, -unit * .38, 4, size), clipPath: 'inset(0)', offset: .68 },
      { transform: pose(0, unit * .43, 0, size), clipPath: 'inset(0 0 100% 0)' }
    ], 508, 0, 'cubic-bezier(.26,.05,.25,1)');
    move(pad, [
      { translate: '0 0', rotate: '0deg' }, { translate: '0 9px', rotate: '1.9deg', offset: .28 },
      { translate: '0 -6px', rotate: '-1deg', offset: .63 }, { translate: '0 0', rotate: '0deg' }
    ], 375, 334);
    move(port, [{ translate: '0 110%' }, { translate: '0 -9%', offset: .69 }, { translate: '0 0' }], 250, 365);
    move(display, [
      { clipPath: 'inset(48% 50%)', filter: 'brightness(1.4)' },
      { clipPath: 'inset(48% 0)', offset: .24 },
      { clipPath: 'inset(0)', filter: 'brightness(1)' }
    ], 250, 360, 'steps(8, end)');
    move(note, [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], 210, 340);
    move(desk.querySelector('.pad-sparks'), [
      { scale: 0, rotate: '14deg' }, { scale: 1.46, rotate: '-10deg', offset: .62 }, { scale: 1, rotate: '0deg' }
    ], 395, 365);
  }

  function show(next, animate = true) {
    stop();
    carts[index].setAttribute('aria-pressed', 'false');
    index = (next + total) % total;
    const chosen = carts[index];
    chosen.setAttribute('aria-pressed', 'true');
    for (const el of [display, port]) el.dataset.tape = chosen.dataset.tape;
    describe();
    if (animate && motionEnabled() && chosen.animate && chosen.offsetWidth) insert(chosen);
  }

  if (!total) {
    section.hidden = true;
    link.hidden = true;
    return;
  }
  // Don't compete with the portfolio covers on a cold visit. A direct link
  // loads the sheet via :target, even before this module starts.
  if (window.IntersectionObserver) {
    const nearby = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      section.classList.add('nearby');
      nearby.disconnect();
    }, { rootMargin: '900px 0px' });
    nearby.observe(section);
  } else {
    section.classList.add('nearby');
  }
  for (const [i, cart] of carts.entries()) {
    cart.setAttribute('aria-pressed', 'false');
    cart.addEventListener('click', () => show(i));
  }
  for (const key of pad.querySelectorAll('button')) {
    key.disabled = total < 2;
    key.addEventListener('click', () => {
      const step = key.dataset.skip ? Number(key.dataset.skip) : 1 + Math.floor(Math.random() * (total - 1));
      show(index + step);
    });
  }
  shelf.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const i = carts.indexOf(event.target.closest('.cartridge'));
    if (i < 0) return;
    const columns = getComputedStyle(shelf).gridTemplateColumns.split(' ').length;
    const keys = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - columns, ArrowDown: i + columns,
      Home: 0, End: total - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    show(keys[event.key]);
    carts[index].focus();
  });
  document.addEventListener('languagechange', describe);
  document.addEventListener('motionchange', stop);
  window.addEventListener('resize', stop);
  show(0, false);
}
