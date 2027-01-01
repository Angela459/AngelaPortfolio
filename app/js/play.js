import { preference, t } from './i18n.js?v=pop1';
import { effect, motionEnabled, toss } from './motion.js?v=motion2';
import { pickProject, clamp } from './kinetics.js?v=tome1';
import { initSpells } from './spells.js?v=motion2';
import { makeMachine } from './machine.js?v=motion2';
import { makePostcard } from './postcard.js?v=motion2';

const albumKey = 'Snowelle.stickers.v1';
const $ = s => document.querySelector(s);
const dialog = $('#play-room');
const prize = $('.prize');
const machine = $('.capsules');
const studio = $('.studio');

function cardTilt(card) {
  const image = card.querySelector('.cover');
  const neutral = () => {
    for (const key of ['--pitch', '--yaw', '--light']) image.style.removeProperty(key);
    image.classList.remove('tilted');
  };
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motionEnabled() || !image.offsetWidth) return;
    const rect = card.getBoundingClientRect();
    const x = clamp((event.clientX - rect.x) / rect.width, 0, 1);
    const y = clamp((event.clientY - rect.y) / rect.height, 0, 1);
    image.style.setProperty('--pitch', (6 - 12 * y) + 'deg');
    image.style.setProperty('--yaw', (14 * x - 7) + 'deg');
    image.style.setProperty('--light', (x * 130 - 15) + '%');
    image.classList.add('tilted');
  });
  card.addEventListener('pointerleave', neutral);
  card.addEventListener('click', neutral);
  document.addEventListener('motionchange', neutral);
}

function unfold(node, origin) {
  if (!motionEnabled()) return;
  const r = node.getBoundingClientRect();
  const dx = origin ? origin.x - r.left - r.width / 2 : 0;
  const dy = origin ? origin.y - r.top - r.height / 2 : 0;
  effect(node, [
    { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.12) rotate(-27deg)', opacity: .3 },
    { transform: 'scale(1.05) rotate(3deg)', opacity: 1, offset: .68 },
    { transform: 'scale(.98) rotate(-1deg)', offset: .86 },
    { transform: 'none' }
  ], { duration: 485, easing: 'ease-out' });
}

function stick(node, delay = 0) {
  effect(node, [
    { transform: 'rotate(31deg) scale(2.5)', opacity: 0 },
    { transform: 'rotate(-9deg) scale(.78)', opacity: 1, offset: .55 },
    { transform: 'rotate(6deg) scale(1.12)', offset: .8 },
    { transform: 'none' }
  ], { delay, duration: 390, easing: 'ease-in', fill: 'backwards' });
}

// Use the real stamp as the moving piece, after navigation lays out the project menu.
function deliver(stamp, origin) {
  if (!motionEnabled()) return;
  if (!origin) return stick(stamp, 240);
  requestAnimationFrame(() => {
    const rect = stamp.getBoundingClientRect();
    if (!rect.width) return;
    const dx = origin.left + origin.width / 2 - rect.left - rect.width / 2;
    const dy = origin.top + origin.height / 2 - rect.top - rect.height / 2;
    const scale = clamp(origin.width / rect.width, 1.34, 3.5);
    effect(stamp, [
      { translate: dx + 'px ' + dy + 'px', transform: 'scale(' + scale + ') rotate(19deg)' },
      { translate: dx * .51 + 'px ' + (dy * .44 - 43) + 'px', transform: 'scale(2.5) rotate(-31deg)', offset: .35 },
      { translate: '0px 0px', transform: 'scale(.8) rotate(7deg)', offset: .74 },
      { translate: '0px 0px', transform: 'scale(1.15) rotate(-3deg)', offset: .89 },
      { translate: '0px 0px', transform: 'none' }
    ], { duration: 630, easing: 'ease-out' });
  });
}

// Pull or tap a die-cut sticker without interrupting the visitor's scroll.
function bindPeel(item, take) {
  const node = item.peel;
  const sticker = item.badge.cloneNode();
  sticker.className = 'cutout';
  node.prepend(sticker);
  let grip;
  let ignoreClick = false;
  function release() {
    if (!grip) return;
    grip = null;
    node.classList.remove('gripping');
    sticker.style.translate = '';
    sticker.style.rotate = '';
  }
  node.addEventListener('pointerdown', e => {
    if (e.button || grip) return;
    ignoreClick = false;
    if (node.classList.contains('won')) return;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY };
    node.setPointerCapture(e.pointerId);
  });
  node.addEventListener('pointermove', e => {
    if (grip?.id !== e.pointerId) return;
    const x = e.clientX - grip.x;
    const y = e.clientY - grip.y;
    if (Math.hypot(x, y) < 6 && !grip.moved) return;
    grip.moved = true;
    node.classList.add('gripping');
    if (!motionEnabled()) return;
    sticker.style.translate = x * .8 + 'px ' + (y * .8 - 6) + 'px';
    sticker.style.rotate = clamp(x * .5, -30, 30) + 'deg';
  });
  node.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    ignoreClick = grip.moved;
    const origin = sticker.getBoundingClientRect();
    release();
    if (ignoreClick) take(item, origin);
  });
  node.addEventListener('lostpointercapture', release);
  node.addEventListener('click', e => {
    if (!ignoreClick || !e.detail) take(item, sticker.getBoundingClientRect());
    ignoreClick = false;
  });
}

export function initPlay(cards, openProject) {
  const rail = $('.stamp-rail');
  const pouch = $('.stamp-pouch');
  const items = cards.map((card, index) => {
    const badge = card.querySelector('.token');
    const color = getComputedStyle(card).getPropertyValue('--accent').trim() || '#ffd057';
    const peel = card.closest('.entry').querySelector('.peel');
    const slot = badge.cloneNode();
    slot.className = 'slot';
    rail.append(slot);
    cardTilt(card);
    const item = {
      id: card.dataset.slug, title: card.querySelector('h3').textContent,
      index, card, peel, badge, color, slot, stamp: badge.src,
      cover: card.querySelector('.cover > img:not(.token)').src
    };
    bindPeel(item, take);
    return item;
  });
  let stored;
  try { stored = JSON.parse(preference(albumKey)); } catch { /* Start a new album. */ }
  const seen = new Set(items.filter(item => Array.isArray(stored) && stored.includes(item.id)));
  let last, ticket, active, pool, selection, filtered;
  const choose = choices => pickProject(choices, seen, last);
  const launcher = initSpells();
  const dispenser = makeMachine(machine, { choose, award: openTicket });
  const post = makePostcard(studio, items, seen, card => {
    leave();
    openProject(card, false);
  });

  function updateAlbum() {
    document.querySelectorAll('[data-count]').forEach(node => {
      node.textContent = seen.size + '/' + items.length;
    });
    for (const item of items) {
      const won = seen.has(item);
      for (const node of [item.card, item.peel, item.slot]) node.classList.toggle('won', won);
      item.peel.querySelector('.peel-label').textContent = won ? t('Post it', '寄明信片') : t('Peel me', '揭贴纸');
      const action = won ? t('Add to postcard', '贴到明信片上') : t('Peel sticker', '揭贴纸');
      item.peel.setAttribute('aria-label', action + ' · ' + item.title);
    }
  }
  updateAlbum();
  document.addEventListener('languagechange', updateAlbum);

  let receipt;
  function take(item, rect) {
    if (!collect(item)) return openStudio(item);
    const label = seen.size === items.length ? t('Aurora unlocked!', '极光已解锁！') : t('Sticker post', '贴纸邮局');
    $('.mail-receipt').textContent = item.title + ' · ' + label + ' ' + seen.size + '/' + items.length;
    pouch.querySelector('.pouch-label').textContent = label;
    const badge = pouch.querySelector('img');
    badge.src = item.stamp;
    pouch.hidden = false;
    clearTimeout(receipt);
    receipt = setTimeout(() => {
      if (!pouch.matches(':focus-visible,:hover')) pouch.hidden = true;
    }, 3400);
    toss(rect.left + rect.width / 2, rect.top + rect.height / 2, 11, .68);
    deliver(badge, rect);
  }
  pouch.addEventListener('click', () => openStudio(last));
  pouch.addEventListener('blur', () => { pouch.hidden = true; });
  pouch.addEventListener('pointerleave', () => {
    if (!pouch.matches(':focus-visible')) pouch.hidden = true;
  });

  function collect(item) {
    last = item;
    if (seen.has(item)) return false;
    seen.add(item);
    preference(albumKey, JSON.stringify([...seen].map(p => p.id)));
    updateAlbum();
    return true;
  }

  function show(view, focus) {
    pouch.hidden = true;
    launcher.reset();
    if (view !== machine) dispenser.stop();
    for (const section of [machine, prize, studio]) section.hidden = section !== view;
    dialog.dataset.view = view.className;
    dialog.setAttribute('aria-labelledby', view.getAttribute('aria-labelledby'));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $(focus).focus({ preventScroll: true });
  }

  function openTicket(item) {
    const fresh = collect(item);
    ticket = item;
    prize.style.setProperty('--accent', item.color);
    $('.prize-cover').src = item.cover;
    $('.prize-stamp').src = item.stamp;
    $('.ticket-letter').textContent = Array.from(item.title)[0];
    $('.prize-num').textContent = String(item.index + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
    $('#prize-title').textContent = item.title;
    $('.prize-hook').textContent = item.card.querySelector('.teaser')?.textContent || item.card.querySelector('.kind [data-zh]')?.textContent || item.title;
    $('.ticket-earned').textContent = fresh && seen.size === items.length
      ? t('Aurora unlocked!', '解锁极光！')
      : (fresh ? t('New sticker!', '新贴纸！') : t('Collected', '已收集')) + ' ' + seen.size + '/' + items.length;
    $('.visit').href = item.card.href;
    $('.try-again span').textContent = t('Spin again', '再扭一个');
    show(prize, '.visit');
    unfold(prize);
    stick($('.prize-stamp'), 250);
  }

  function openMachine() {
    if (!pool.length) return;
    dispenser.reset(pool, selection);
    show(machine, '.turn-once');
    unfold(machine);
  }

  function openStudio(item) {
    show(studio, '.postcard');
    post.open(item);
    unfold(studio);
  }

  function leave() {
    dispenser.stop();
    launcher.reset();
    post.close();
    if (dialog.open) dialog.close();
  }

  for (const btn of document.querySelectorAll('[data-spin]')) {
    btn.disabled = !items.length;
    btn.addEventListener('click', () => {
      filtered = btn.id === 'shuffle';
      pool = filtered ? items.filter(item => !item.card.hidden) : items;
      const button = filtered ? $('[data-filter][aria-pressed="true"]') : $('[data-filter="all"]');
      const category = button.querySelector('span')?.textContent || '';
      selection = category + ' · ' + pool.length + t(pool.length === 1 ? ' project' : ' projects', ' 件作品');
      openMachine();
    });
  }
  document.querySelectorAll('[data-post]').forEach(btn => {
    btn.addEventListener('click', () => openStudio(btn.classList.contains('my-stamp') ? active : undefined));
  });
  $('.post-prize').addEventListener('click', () => openStudio(ticket));
  $('.visit').addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const origin = $('.prize-stamp').getBoundingClientRect();
    leave();
    openProject(ticket.card, filtered, origin);
  });
  $('.try-again').addEventListener('click', openMachine);
  $('.leave-play').addEventListener('click', leave);
  dialog.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) leave(); });

  return {
    changePage(card, origin) {
      pouch.hidden = true;
      leave();
      active = items.find(item => item.card === card);
      if (!active) return;
      const stamp = $('.my-stamp img');
      stamp.src = active.stamp;
      const fresh = collect(active);
      if (fresh || origin) deliver(stamp, origin);
    }
  };
}
