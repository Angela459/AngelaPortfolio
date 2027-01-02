import { initLanguage, lang, t } from './i18n.js?v=pop1';

const list = document.querySelector('#list');
const genres = [...list.querySelectorAll('.genre')];
const sheets = [...list.querySelectorAll('.sheet')];
const pager = document.querySelector('.library-pages');
const buttons = [...pager.querySelectorAll('button')];
const status = document.querySelector('.page-status');
const summary = document.querySelector('.library-totals');
const share = document.querySelector('#share');
const homeLinks = document.querySelectorAll('a[href^="./#"]');
const count = list.querySelectorAll('li').length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let page = 0;
let notice;

function markPage(index) {
  page = index;
  // Drop the old genre anchor after a page turn, so switching languages stays here.
  const target = document.getElementById(location.hash.slice(1))?.closest('.genre');
  if (target && !sheets[page].contains(target)) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  buttons.forEach((button, i) => {
    if (i === index) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  status.textContent = pager.hidden ? '' : t('Page ' + (index + 1) + ' of 2', '第 ' + (index + 1) + ' 页，共 2 页');
}

function goTo(index, animate = true) {
  const target = pager.hidden ? 0 : index;
  const smooth = animate && !reduced.matches;
  list.scrollTo({ left: target * list.clientWidth, top: 0, behavior: smooth ? 'smooth' : 'instant' });
  // During a slide, the scroll listener announces the new page once it crosses halfway.
  if (!smooth) markPage(target);
}

function fits(size) {
  list.style.setProperty('--type', size / 16 + 'rem');
  return sheets.every(sheet => sheet.hidden || sheet.offsetHeight <= list.clientHeight);
}

// Split only between genres. Use measured line wrapping, so language changes and
// new titles don't require hand-edited page breaks.
function paginate() {
  const anchor = document.getElementById(location.hash.slice(1))?.closest('.genre');
  const min = 13;
  let low = min;
  let high = list.clientWidth < 540 ? 16 : 20;
  sheets[0].append(...sheets[1].children);
  sheets[1].hidden = pager.hidden = true;
  list.classList.remove('compact');
  // Prefer inline labels to squeezing the columns into very small text.
  if (!fits(14)) list.classList.add('compact');

  if (!fits(min) && genres.length > 1) {
    const heights = genres.map(genre => genre.offsetHeight);
    const half = heights.reduce((sum, height) => sum + height, 0) / 2;
    let cut = 1;
    let used = heights[0];
    while (cut < genres.length - 1 && used + heights[cut] / 2 < half) used += heights[cut++];
    sheets[1].append(...genres.slice(cut));
    sheets[1].hidden = pager.hidden = false;
    list.classList.remove('compact');
    if (!fits(min)) list.classList.add('compact');
    low = list.clientWidth >= 640 && list.clientHeight >= 430 ? min : 10.5;
    if (list.clientWidth < 640 && list.clientHeight < 300) low = 10;
  }

  // Keep the largest readable type that fits. At high browser zoom, allow
  // vertical scrolling inside either sheet instead of shrinking or hiding text.
  while (high - low >= .25) {
    const size = Math.ceil((low + high) * 2) / 4;
    if (fits(size)) low = size;
    else high = size - .25;
  }
  fits(low);
  list.dataset.pages = pager.hidden ? '1' : '2';
  const target = anchor ? sheets.findIndex(sheet => sheet.contains(anchor)) : page;
  goTo(target, false);
  if (anchor && list.scrollHeight > list.clientHeight) {
    list.scrollTop = anchor.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }
}

function updateLanguage() {
  document.title = t('Games I’ve played | Snowelle', '我玩过的游戏｜Snowelle');
  document.querySelector('meta[name="description"]').content =
    t('Snowelle’s game list, grouped by genre.', 'Snowelle 玩过的游戏，按游戏类型整理。');
  summary.textContent = t(count + ' entries · ' + genres.length + ' categories', count + ' 项 · ' + genres.length + ' 类');
  for (const link of homeLinks) link.search = '?lang=' + lang();
  for (const genre of genres) {
    const last = genre.querySelector('li:last-child');
    if (!last) continue;
    const more = last.querySelector('.more') || document.createElement('span');
    more.className = 'more';
    more.textContent = t(',\u00a0etc.', '\u2060等');
    last.append(more);
  }
  paginate();
}

document.addEventListener('languagechange', updateLanguage);
initLanguage();
document.fonts.ready.then(paginate);
let frame;
window.addEventListener('resize', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(paginate);
});

buttons.forEach((button, i) => button.addEventListener('click', () => goTo(i)));
list.addEventListener('scroll', () => {
  if (pager.hidden) return;
  const current = list.scrollLeft > list.clientWidth / 2 ? 1 : 0;
  if (page !== current) markPage(current);
}, { passive: true });
// A text search can select a match on the other sheet without scrolling to it.
document.addEventListener('selectionchange', () => {
  if (pager.hidden) return;
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return;
  const other = 1 - page;
  if (sheets[other].contains(selection.anchorNode) && sheets[other].contains(selection.focusNode)) {
    goTo(other, false);
  }
});
document.addEventListener('keydown', event => {
  if (pager.hidden || event.altKey || event.metaKey || event.ctrlKey) return;
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'ArrowRight' ? 1 : 0;
  goTo(next);
  if (pager.contains(document.activeElement)) buttons[next].focus({ preventScroll: true });
});
document.querySelector('.nav-link[aria-current]').addEventListener('click', event => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(history.state, '', location.pathname + location.search);
  goTo(0);
});
window.addEventListener('hashchange', paginate);

share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang());
  const section = document.getElementById(url.hash.slice(1));
  if (!section?.closest('.genre') || !sheets[page].contains(section)) {
    url.hash = page ? sheets[1].firstElementChild.id : '';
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
