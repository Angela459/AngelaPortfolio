import { initJourney } from './journey.js?v=motion2';
import { initPlay } from './play.js?v=motion2';
import { initLanguage, lang, t, translate, updateMeta } from './i18n.js?v=pop1';
import { bringStarHome, effect, initMotion, scrollBehavior } from './motion.js?v=motion2';
import { mountGallery } from './gallery-init.js?v=motion2';

const home = document.querySelector('#home');
const detail = document.querySelector('#detail');
const story = document.querySelector('#story');
const extras = document.querySelector('#extras');
const cards = [...document.querySelectorAll('.project-card')];
const buttons = [...document.querySelectorAll('[data-filter]')];
const navLinks = [...document.querySelectorAll('.nav-link')];
const next = document.querySelector('.next-project');
const previous = document.querySelector('.prev-project');
const theme = document.querySelector('[name="theme-color"]');
let current;
let disposeGallery;
let filter = 'all';
let notice;
let activeLink;

// The link is the single source of truth for the stable public project ID.
for (const card of cards) {
  card.dataset.slug = new URL(card.href).searchParams.get('project');
}
for (const btn of buttons) {
  const group = btn.dataset.filter;
  const count = group === 'all' ? cards.length : cards.filter(card => card.dataset.category === group).length;
  btn.querySelector('sup').textContent = count;
  btn.hidden = !count && group !== 'all';
}
document.querySelector('.empty-shelf').hidden = cards.length !== 0;
document.querySelector('.project-turn').hidden = cards.length < 2;
document.querySelector('.views').hidden = !cards.length;

function findProject(key) {
  if (!key) return;
  return cards.find(card => [card.dataset.slug, card.dataset.project].includes(key));
}

function projectLink(card) {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('project', card.dataset.slug);
  url.searchParams.set('lang', lang());
  return url.href;
}

function adjacent(offset) {
  return cards[(cards.indexOf(current) + offset + cards.length) % cards.length];
}

function updateLinks() {
  for (const card of cards) {
    card.href = projectLink(card);
    card.closest('.entry').querySelector('.scene-link').href = card.href;
  }
  if (current) {
    next.href = projectLink(adjacent(1));
    previous.href = projectLink(adjacent(-1));
    next.querySelector('b').textContent = adjacent(1).querySelector('h3').textContent;
  }
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('lang', lang());
  for (const a of document.querySelectorAll('.site-header a, .actions a, .skip-link, .back')) {
    url.hash = a.hash;
    a.href = url;
  }
  updateMeta(current);
}

function updateHeader() {
  document.body.classList.toggle('scrolled', scrollY > 24);
  const line = document.querySelector('.site-header').offsetHeight + 50;
  let index = -1;
  if (current) index = 0;
  else if (document.querySelector('#about').getBoundingClientRect().top < line) index = 1;
  else if (document.querySelector('#works').getBoundingClientRect().top < line) index = 0;
  if (activeLink !== navLinks[index]) {
    activeLink?.removeAttribute('aria-current');
    activeLink = navLinks[index];
    activeLink?.setAttribute('aria-current', 'location');
  }
  const color = current || scrollY > 24 ? '#fffaf0' : '#ffb114';
  if (theme.content !== color) theme.content = color;
}

function applyFilter(name, animate = false) {
  if (!buttons.some(btn => !btn.hidden && btn.dataset.filter === name)) name = 'all';
  filter = name;
  buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === name)));
  let i = 0;
  for (const card of cards) {
    card.hidden = name !== 'all' && name !== card.dataset.category;
    card.closest('.entry').hidden = card.hidden;
    if (card.hidden || !animate || journey.reading()) continue;
    effect(card, [
      { transform: 'translateY(20px) rotate(-4deg) scale(.83)', opacity: .2 },
      { transform: 'translateY(-6px) rotate(1deg) scale(1.03)', opacity: 1, offset: .7 },
      { transform: 'none' }
    ], { delay: Math.min(7, i++) * 43, duration: 400, easing: 'ease-out', fill: 'backwards' });
  }
  journey.refresh();
}

function remember(focus) {
  history.replaceState({ ...history.state, filter, focus, top: scrollY }, '', location.href);
}

function render(card, stickerOrigin) {
  if (current === card && (card || !home.hidden)) {
    updateLinks();
    return;
  }
  disposeGallery?.();
  disposeGallery = undefined;
  extras.querySelector('video')?.pause();
  extras.replaceChildren();
  story.replaceChildren();

  current = card;
  play.changePage(card, stickerOrigin);
  home.hidden = Boolean(current);
  detail.hidden = !current;
  document.body.classList.toggle('in-project', !!current);
  if (current) {
    const template = current.closest('.entry').querySelector('template');
    const fragment = template.content.cloneNode(true);
    translate(fragment);
    detail.style.setProperty('--accent', getComputedStyle(current).getPropertyValue('--accent'));
    let shots = fragment.querySelector('.project-shots');
    if (!shots) {
      shots = document.createElement('span');
      shots.className = 'project-shots';
    }
    shots.remove();
    if (!shots.querySelector('img')) {
      const cover = current.querySelector('.cover > img:not(.token)').cloneNode();
      cover.alt = current.querySelector('h3').textContent;
      shots.append(cover);
    }
    const heading = document.createElement('h1');
    heading.tabIndex = -1;
    heading.translate = false;
    heading.textContent = current.querySelector('h3').textContent;
    const body = fragment.querySelector('.project-story');
    body.prepend(heading);
    story.append(body);
    extras.append(fragment);
    disposeGallery = mountGallery(shots);

    if (extras.querySelector('#video video')) {
      const jump = document.createElement('a');
      jump.className = 'button jump-video';
      jump.href = '#video';
      jump.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-play"/></svg>' +
        '<span data-zh="看演示">Watch demo</span>';
      translate(jump);
      jump.addEventListener('click', event => {
        if (!regularClick(event)) return;
        event.preventDefault();
        extras.querySelector('video').focus({ preventScroll: true });
        extras.querySelector('#video').scrollIntoView({ behavior: scrollBehavior() });
      });
      story.querySelector('.project-story').append(jump);
    }

    effect(story, [
      { opacity: 0, transform: 'translateY(25px)' }, { opacity: 1, transform: 'none' }
    ], { duration: 360, easing: 'ease-out' });
    effect(detail.querySelector('.gallery'), [
      { opacity: .2, transform: 'rotate(-6deg) scale(.86)' },
      { opacity: 1, transform: 'rotate(1deg) scale(1.015)', offset: .74 },
      { transform: 'none' }
    ], { duration: 500, easing: 'ease-out' });
  } else {
    journey.refresh();
  }
  updateLinks();
  updateHeader();
}

function openProject(card, fromCollection = true, stickerOrigin) {
  const fromGrid = current ? history.state?.fromGrid : fromCollection;
  if (!current) {
    remember(fromGrid ? card.dataset.slug : undefined);
    history.pushState({ fromGrid, filter }, '', projectLink(card));
  } else {
    // Paging through projects keeps the Back button one step away from the collection.
    history.replaceState({ fromGrid, filter }, '', projectLink(card));
  }
  render(card, stickerOrigin);
  window.scrollTo({ top: 0, behavior: 'instant' });
  story.querySelector('h1').focus({ preventScroll: true });
}

function regularClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function goHome(event) {
  if (!regularClick(event)) return;
  event.preventDefault();
  const link = event.currentTarget;
  if (current && link.hash === '#works' && history.state?.fromGrid) {
    history.back();
    return;
  }
  const changedPage = !!current;
  if (!changedPage) remember();
  if (location.hash !== link.hash || changedPage) {
    history[changedPage ? 'replaceState' : 'pushState']({ filter }, '', link.href);
  }
  render(undefined);
  const target = document.querySelector(link.hash);
  const behavior = changedPage ? 'instant' : scrollBehavior();
  target.scrollIntoView({ behavior });
  const heading = target.querySelector('h2, h1');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function restore(initial = false) {
  const url = new URL(location.href);
  if (!initial && url.searchParams.get('lang') !== lang()) {
    url.searchParams.set('lang', lang());
    history.replaceState(history.state, '', url);
  }
  const card = findProject(url.searchParams.get('project'));
  const state = history.state || {};
  if (state.filter && state.filter !== filter) applyFilter(state.filter);
  render(card);
  const anchor = document.getElementById(url.hash.slice(1));
  if (Number.isFinite(state.top)) {
    window.scrollTo({ top: state.top, behavior: 'instant' });
    if (!card && !initial) findProject(state.focus)?.focus({ preventScroll: true });
  } else if (anchor && (card ? detail : home).contains(anchor)) {
    anchor.scrollIntoView({ behavior: 'instant' });
  } else if (!initial || card) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  if (!card) journey.refresh();
  updateHeader();
}

async function copy(text, success) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    window.prompt(t('Copy this text', '复制下面的内容'), text);
    return;
  }
  const toast = document.querySelector('.toast');
  toast.textContent = success;
  toast.classList.add('show');
  clearTimeout(notice);
  notice = setTimeout(() => toast.classList.remove('show'), 1800);
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
initLanguage();
const journey = initJourney(cards, openProject);
const play = initPlay(cards, openProject);
restore(true);
initMotion();
document.addEventListener('languagechange', updateLinks);
window.addEventListener('popstate', () => restore());
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);

for (const link of document.querySelectorAll('.site-header a, .actions a, .skip-link, .back')) {
  link.addEventListener('click', goHome);
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    if (filter === button.dataset.filter) return;
    applyFilter(button.dataset.filter, true);
    remember();
  });
}
for (const link of [...cards, previous, next]) {
  link.addEventListener('click', event => {
    if (!regularClick(event)) return;
    event.preventDefault();
    const project = link === previous ? adjacent(-1) : link === next ? adjacent(1) : link;
    const badge = !current && journey.reading() ? project.closest('.entry').querySelector('.cutout') : link.querySelector('.token');
    if (project) openProject(project, true, badge?.getBoundingClientRect());
  });
}

document.querySelector('#share').addEventListener('click', () => {
  copy(projectLink(current), t('Project link copied!', '项目链接已复制！'));
});
document.querySelector('#copy-email').addEventListener('click', () => {
  copy(document.querySelector('.email a').textContent, t('Email copied!', '邮箱地址已复制！'));
});
document.querySelector('.to-top').addEventListener('click', () => {
  if (!current) history.replaceState({ filter }, '', document.querySelector('.logo').href);
  if (current || !bringStarHome()) window.scrollTo({ top: 0, behavior: scrollBehavior() });
  document.querySelector('.logo').focus({ preventScroll: true });
});
