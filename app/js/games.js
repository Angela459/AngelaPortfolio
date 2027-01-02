import { initLanguage, lang, t } from './i18n.js?v=pop1';

const index = document.querySelector('.genre-index');
const summary = document.querySelector('.library-totals');
const share = document.querySelector('#share');
const homeLinks = document.querySelectorAll('a[href^="./#"]');
let games = 0;
let notice;

// All titles stay in the document for browser search, printing and direct links.
const genres = [...document.querySelectorAll('.genre')].map(section => {
  const title = section.querySelector('h2 span');
  const count = section.querySelectorAll('li').length;
  games += count;
  const amount = document.createElement('small');
  amount.textContent = count;
  title.after(amount);
  const link = document.createElement('a');
  link.href = '#' + section.id;
  link.append(title.cloneNode(true));
  index.append(link);
  return { section, link };
});

function updateLanguage() {
  document.title = t('Games I’ve played | Snowelle', '我玩过的游戏｜Snowelle');
  document.querySelector('meta[name="description"]').content =
    t('Snowelle’s game list, grouped by genre.', 'Snowelle 玩过的游戏，按游戏类型整理。');
  summary.textContent = t(games + ' games · ' + genres.length + ' genres', games + ' 款游戏 · ' + genres.length + ' 个类型');
  for (const link of homeLinks) link.search = '?lang=' + lang();
}

const header = document.querySelector('.site-header');
let current;
function markGenre() {
  const line = header.offsetHeight + 55;
  const end = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  const active = end ? genres.at(-1) : genres.findLast(g => g.section.getBoundingClientRect().top <= line) || genres[0];
  if (current === active) return;
  current?.link.removeAttribute('aria-current');
  current = active;
  current?.link.setAttribute('aria-current', 'location');
}

document.addEventListener('languagechange', () => {
  const offset = current?.section.getBoundingClientRect().top;
  updateLanguage();
  if (offset < header.offsetHeight + 55) window.scrollBy(0, current.section.getBoundingClientRect().top - offset);
  markGenre();
});
initLanguage();
window.addEventListener('scroll', markGenre, { passive: true });
window.addEventListener('resize', markGenre);

// Jump within this one list without making visitors step back through every genre.
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    history.replaceState(history.state, '', link.hash);
    const heading = target.querySelector('h1,h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}

share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', lang());
  try {
    await navigator.clipboard.writeText(url.href);
  } catch {
    window.prompt(t('Copy this link', '复制下面的链接'), url.href);
    return;
  }
  const label = share.querySelector('span');
  label.textContent = t('Link copied!', '链接已复制！');
  clearTimeout(notice);
  notice = setTimeout(() => label.textContent = t('Copy link', '复制链接'), 1800);
});
