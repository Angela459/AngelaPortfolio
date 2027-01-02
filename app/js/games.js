import { initLanguage, lang, t } from './i18n.js?v=pop1';
import { initHunt } from './hunt.js?v=plum1';
import { collection, games } from './collection.js?v=plum1';
import { ticketRoom } from './ticket.js?v=plum1';
import { motionEnabled, scrollBehavior } from './motion.js?v=motion2';

const list = document.querySelector('#list');
const genres = [...list.querySelectorAll('.genre')];
const bookmark = document.querySelector('.bookmark');
const path = bookmark.querySelector('.flight-path');
const percent = bookmark.querySelector('.percent');
const rider = bookmark.querySelector('.rider');
const horizontal = matchMedia('(max-width: 940px), (max-height: 510px)');
const status = document.querySelector('.page-status');
const share = document.querySelector('#share');
const count = list.querySelectorAll('li').length;
const secretShelf = collection('games', games);
const room = ticketRoom();
let notice, frame, resting, nap, grip, beforeSwitch;

const clamp = value => Math.max(0, Math.min(1, value));
const length = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
const progress = () => clamp(scrollY / (length() || 1));

function update() {
  frame = 0;
  const ratio = progress();
  const value = Math.round(ratio * 100);
  bookmark.style.setProperty('--at', ratio * 100 + '%');
  bookmark.setAttribute('aria-orientation', horizontal.matches ? 'horizontal' : 'vertical');
  bookmark.setAttribute('aria-valuenow', value);
  percent.textContent = value + '%';
}

function wake() {
  bookmark.classList.remove('napping');
  clearTimeout(nap);
  if (!motionEnabled()) return;
  nap = setTimeout(() => {
    if (!grip && bookmark.querySelector('.doze').naturalWidth) bookmark.classList.add('napping');
  }, 14000);
}

function scrolling() {
  if (!frame) frame = requestAnimationFrame(update);
  wake();
  bookmark.classList.add('swoop');
  clearTimeout(resting);
  resting = setTimeout(() => bookmark.classList.remove('swoop'), 230);
}

function seek(ratio) {
  window.scrollTo({ top: Math.round(clamp(ratio) * length()), behavior: 'instant' });
  update();
}

function point(event) {
  const box = path.getBoundingClientRect();
  return horizontal.matches ? (event.clientX - box.left) / box.width
    : (event.clientY - box.top) / box.height;
}

// Keep the initial grab offset. The rider and its label are wider than the track.
bookmark.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button || grip) return;
  wake();
  const box = rider.getBoundingClientRect();
  const onBook = horizontal.matches ? event.clientX >= percent.getBoundingClientRect().left && event.clientX <= box.right
    : event.clientY >= box.top && event.clientY <= box.bottom;
  grip = { id: event.pointerId, offset: onBook ? point(event) - progress() : 0 };
  bookmark.setPointerCapture(event.pointerId);
  if (!onBook) seek(point(event));
});
bookmark.addEventListener('pointermove', event => {
  if (grip?.id === event.pointerId) seek(point(event) - grip.offset);
});
bookmark.addEventListener('lostpointercapture', () => { grip = null; wake(); });
bookmark.addEventListener('pointerenter', wake);
bookmark.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const ratio = progress(), delta = innerHeight * .8 / (length() || 1);
  const moves = {
    Home: 0, End: 1, PageDown: ratio + delta, PageUp: ratio - delta,
    ArrowRight: ratio + .05, ArrowLeft: ratio - .05,
    ArrowDown: ratio + .05, ArrowUp: ratio - .05
  };
  if (!(event.key in moves)) return;
  event.preventDefault();
  seek(moves[event.key]);
});
window.addEventListener('scroll', scrolling, { passive: true });
window.addEventListener('pageshow', update);
window.addEventListener('resize', update);
if (window.ResizeObserver) new ResizeObserver(update).observe(list);

// Retain the same row under the header when the title lengths change.
function visibleGenre() {
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  const anchored = document.getElementById(location.hash.slice(1))?.closest('.genre');
  if (anchored && Math.abs(anchored.getBoundingClientRect().top - top) < 4) return anchored;
  return genres.find(genre => genre.getBoundingClientRect().bottom > top + 15) || genres.at(-1);
}

document.getElementById('language-switch').addEventListener('click', () => {
  const row = visibleGenre();
  beforeSwitch = { row, y: row.getBoundingClientRect().top, ratio: progress() };
}, true);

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
  if (beforeSwitch) {
    const { row, y, ratio } = beforeSwitch;
    if (ratio === 0 || ratio === 1) seek(ratio);
    else window.scrollBy({ top: row.getBoundingClientRect().top - y, behavior: 'instant' });
    beforeSwitch = null;
  }
  update();
}

document.addEventListener('languagechange', updateLanguage);
initLanguage();
initHunt(secretShelf, room);
wake();
document.fonts.ready.then(update);
document.querySelector('.nav-link[aria-current]').addEventListener('click', event => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
});

share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang());
  const target = document.getElementById(location.hash.slice(1))?.closest('.genre');
  url.hash = target && target.getBoundingClientRect().bottom > 0 && target.getBoundingClientRect().top < innerHeight
    ? target.id : scrollY > 0 ? visibleGenre().id : '';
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
