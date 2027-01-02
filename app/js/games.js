import { initLanguage, lang, t, preference } from './i18n.js?v=pop1';
import { collection, games, hideGames, shelfKey } from './collection.js?v=stamp1';
import { ticketRoom } from './ticket.js?v=stamp1';
import { scrollBehavior } from './motion.js?v=motion2';

const list = document.querySelector('#list');
const genres = [...list.querySelectorAll('.genre')];
const sheets = [...list.querySelectorAll('.sheet')];
const pager = document.querySelector('.library-pages');
const buttons = [...pager.querySelectorAll('button')];
const status = document.querySelector('.page-status');
const share = document.querySelector('#share');
const count = list.querySelectorAll('li').length;
const secretShelf = collection('games', games);
const room = ticketRoom();
const dialog = document.querySelector('#play-room');
let page = 0;
let notice, frame;

function anchor() {
  return document.getElementById(location.hash.slice(1))?.closest('.genre');
}

function markPage(index) {
  page = index;
  if (anchor() && !sheets[page].contains(anchor())) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  buttons.forEach((button, i) => {
    if (i === index) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  status.textContent = t('Page ' + (index + 1) + ' of 2', '第 ' + (index + 1) + ' 页，共 2 页');
}

function goTo(index, animate = true) {
  const target = Math.min(1, Math.max(0, index));
  const behavior = animate ? scrollBehavior() : 'instant';
  list.scrollTo({ left: target * list.clientWidth, behavior });
  if (behavior === 'instant') markPage(target);
}

// Both pages have a stable reading order. Increase the type together when
// space permits, keeping a comfortable minimum even on a short phone.
function layout() {
  const section = anchor();
  const min = 15;
  const fits = size => {
    list.style.setProperty('--type', size / 16 + 'rem');
    return sheets.every(sheet => sheet.firstElementChild.offsetHeight <= sheet.clientHeight);
  };
  list.classList.remove('compact');
  if (!fits(min) && list.clientWidth >= 560) list.classList.add('compact');
  let low = min, high = list.clientWidth < 600 ? 18 : 23;
  while (high - low >= .25) {
    const size = Math.ceil((low + high) * 2) / 4;
    if (fits(size)) low = size;
    else high = size - .25;
  }
  fits(low);
  const index = section ? sheets.findIndex(sheet => sheet.contains(section)) : page;
  goTo(index, false);
  if (section) {
    const sheet = sheets[index];
    const top = section.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
    sheet.scrollTop += top;
  }
  list.dataset.pages = sheets.length;
}

function updateLanguage() {
  document.title = t('Games I’ve played | Snowelle', '我玩过的游戏｜Snowelle');
  document.querySelector('meta[name="description"]').content =
    t('Snowelle’s game list, grouped by genre.', 'Snowelle 玩过的游戏，按游戏类型整理。');
  document.querySelector('.library-totals').textContent =
    t(count + ' entries · ' + genres.length + ' categories', count + ' 项 · ' + genres.length + ' 类');
  for (const link of document.querySelectorAll('.back,.nav a:not([aria-current])')) {
    link.search = '?lang=' + lang();
  }
  for (const genre of genres) {
    const last = genre.querySelector('li:last-child');
    if (!last) continue;
    const more = last.querySelector('.more') || document.createElement('span');
    more.className = 'more';
    more.textContent = t(',\u00a0etc.', '\u2060等');
    last.append(more);
  }
  layout();
}

document.addEventListener('languagechange', updateLanguage);
initLanguage();
hideGames(secretShelf, (game, fresh, button) => {
  preference(shelfKey, 'games');
  room.ticket(secretShelf, game, fresh, button.getBoundingClientRect());
});
document.fonts.ready.then(layout);
window.addEventListener('resize', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(layout);
});
window.addEventListener('hashchange', layout);
buttons.forEach((button, i) => button.addEventListener('click', () => goTo(i)));
list.addEventListener('scroll', () => {
  const current = list.scrollLeft > list.clientWidth / 2 ? 1 : 0;
  if (page !== current) markPage(current);
}, { passive: true });

// Touch and horizontal trackpads use native snap scrolling. A vertical wheel
// turns a page only if the current page doesn't need it for reading.
let wheelAt = -Infinity, direction, sum = 0;
list.addEventListener('wheel', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const current = sheets[page];
  if (current.scrollHeight > current.clientHeight + 1) return;
  if (event.cancelable) event.preventDefault();
  const now = performance.now(), dir = Math.sign(event.deltaY);
  if (dir !== direction || now - wheelAt > 180) sum = 0;
  direction = dir;
  wheelAt = now;
  sum += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? 220 : 1);
  if (sum >= 36) {
    sum = -Infinity;
    goTo(page + dir);
  }
}, { passive: false });

let grip;
list.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button || event.shiftKey || event.target.closest('button')) return;
  grip = { x: event.clientX, y: event.clientY, page, left: list.scrollLeft };
});
window.addEventListener('pointermove', event => {
  if (!grip || event.pointerType !== 'mouse') return;
  const dx = event.clientX - grip.x;
  if (!grip.dragging) {
    if (Math.abs(event.clientY - grip.y) > Math.abs(dx) + 5) { grip = null; return; }
    if (Math.abs(dx) < 9) return;
    grip.dragging = true;
    list.classList.add('dragging');
    list.setPointerCapture(event.pointerId);
    window.getSelection()?.removeAllRanges();
  }
  list.scrollLeft = grip.left - dx;
});
function release(event) {
  const drag = grip;
  grip = null;
  if (!drag?.dragging) return;
  const dx = event.clientX - drag.x;
  const turn = event.type === 'pointerup' && Math.abs(dx) >= Math.min(64, list.clientWidth * .13);
  list.classList.remove('dragging');
  goTo(drag.page - (turn ? Math.sign(dx) : 0));
}
for (const name of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(name, release);

document.addEventListener('selectionchange', () => {
  if (grip || dialog.open) return;
  const selected = window.getSelection();
  const other = sheets[1 - page];
  if (selected && !selected.isCollapsed && other.contains(selected.anchorNode) && other.contains(selected.focusNode)) {
    goTo(1 - page, false);
  }
});
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'ArrowRight' ? 1 : 0;
  goTo(next);
  if (pager.contains(document.activeElement) || list.contains(document.activeElement)) buttons[next].focus({ preventScroll: true });
});
document.querySelector('.nav-link[aria-current]').addEventListener('click', event => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(history.state, '', location.pathname + location.search);
  sheets[0].scrollTop = 0;
  goTo(0);
});

share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang());
  const section = document.getElementById(url.hash.slice(1));
  if (!section?.closest('.genre') || !sheets[page].contains(section)) {
    url.hash = page ? sheets[1].querySelector('.genre').id : '';
  }
  try {
    await navigator.clipboard.writeText(url.href);
  } catch {
    window.prompt(t('Copy this link', '复制下面的链接'), url.href);
    return;
  }
  const label = share.querySelector('span');
  share.classList.add('copied');
  status.textContent = label.textContent = t('Link copied!', '链接已复制！');
  clearTimeout(notice);
  notice = setTimeout(() => {
    label.textContent = t('Copy link', '复制链接');
    share.classList.remove('copied');
  }, 1800);
});
