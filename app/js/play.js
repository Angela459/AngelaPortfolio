import { preference, t } from './i18n.js?v=pop1';
import { effect, motionEnabled, toss } from './motion.js?v=motion2';
import { pickProject, clamp } from './kinetics.js?v=tome1';
import { initSpells } from './spells.js?v=motion2';
import { makeMachine } from './machine.js?v=motion2';
import { makeAtlas } from './atlas.js?v=atlas1';

const albumKey = 'Snowelle.stickers.v1';
const bookmarkKey = 'Snowelle.bookmarks.v1';
const $ = s => document.querySelector(s);
const dialog = $('#play-room');
const prize = $('.prize');
const machine = $('.capsules');
const atlas = $('.atlas');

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

// The hand scrolls in a clipped box, so fly its bookmark above the whole album.
function deliver(stamp, origin) {
  if (!motionEnabled()) return;
  if (!origin) return stick(stamp, 240);
  requestAnimationFrame(() => {
    const rect = stamp.getBoundingClientRect();
    if (!rect.width) return;
    const dx = origin.left + origin.width / 2 - rect.left - rect.width / 2;
    const dy = origin.top + origin.height / 2 - rect.top - rect.height / 2;
    const scale = clamp(origin.width / rect.width, 1.34, 3.5);
    let moving = stamp;
    if (stamp.classList.contains('hand-seal')) {
      if (!stamp.closest('.marked')) return;
      const layer = $('.dealing');
      const base = layer.getBoundingClientRect();
      moving = stamp.cloneNode();
      moving.className = 'flying-seal';
      moving.style.cssText = 'left:' + (rect.left - base.left) + 'px;top:' + (rect.top - base.top) +
        'px;width:' + rect.width + 'px;height:' + rect.height + 'px';
      layer.append(moving);
      effect(stamp, [{ opacity: 0 }, { opacity: 1 }], { duration: 100, delay: 470, fill: 'backwards' });
    }
    const arrival = effect(moving, [
      { translate: dx + 'px ' + dy + 'px', transform: 'scale(' + scale + ') rotate(19deg)' },
      { translate: dx * .51 + 'px ' + (dy * .44 - 43) + 'px', transform: 'scale(2.5) rotate(-31deg)', offset: .35 },
      { translate: '0px 0px', transform: 'scale(.8) rotate(7deg)', offset: .74 },
      { translate: '0px 0px', transform: 'scale(1.15) rotate(-3deg)', offset: .89 },
      { translate: '0px 0px', transform: 'none' }
    ], { duration: 630, easing: 'ease-out' });
    if (moving !== stamp) {
      if (arrival) arrival.onfinish = arrival.oncancel = () => moving.remove();
      else moving.remove();
    }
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
  const hand = [...document.querySelectorAll('.hand-card')];
  const items = cards.map((card, index) => {
    const badge = card.querySelector('.token');
    const color = getComputedStyle(card).getPropertyValue('--accent').trim() || '#ffd057';
    const peel = card.closest('.entry').querySelector('.peel');
    const slot = badge.cloneNode();
    slot.className = 'slot';
    rail.append(slot);
    const item = {
      id: card.dataset.slug, title: card.querySelector('h3').textContent,
      index, card, peel, badge, color, slot, thumb: hand[index], stamp: badge.src,
      cover: card.querySelector('.cover > img:not(.token)').src
    };
    bindPeel(item, take);
    return item;
  });
  const byId = new Map(items.map(item => [item.id, item]));
  function restore(key) {
    let ids;
    try { ids = JSON.parse(preference(key)); } catch { /* Ignore invalid browser data. */ }
    return new Set(Array.isArray(ids) ? ids.map(id => byId.get(id)).filter(Boolean) : []);
  }
  const seen = restore(albumKey);
  const marked = restore(bookmarkKey);
  let last, ticket, active, pool, selection;
  const choose = choices => pickProject(choices, seen, last);
  const launcher = initSpells();
  const dispenser = makeMachine(machine, { choose, award: openTicket });
  const byCard = new Map(items.map(item => [item.card, item]));
  const guide = makeAtlas(atlas, items, seen, card => {
    leave();
    openProject(card, false);
  });

  function updateAlbum() {
    document.querySelectorAll('[data-count]').forEach(node => {
      node.textContent = seen.size + '/' + items.length;
    });
    for (const item of items) {
      const won = seen.has(item);
      item.slot.classList.toggle('won', won);
      const saved = marked.has(item);
      item.peel.classList.toggle('won', saved);
      item.thumb.classList.toggle('marked', saved);
      item.thumb.setAttribute('aria-label', (saved ? t('Bookmarked, ', '已标记，') : '') + item.title);
      item.peel.querySelector('.peel-label').textContent = saved ? t('Saved', '已标记') : t('Save', '贴书签');
      item.peel.setAttribute('aria-pressed', String(saved));
      item.peel.setAttribute('aria-label', t('Bookmark ', '书签 · ') + item.title);
    }
  }
  updateAlbum();
  document.addEventListener('languagechange', updateAlbum);

  // Removing a bookmark keeps the project lit in the atlas.
  function take(item, rect) {
    if (marked.has(item)) {
      marked.delete(item);
      $('.flying-seal')?.remove();
      updateAlbum();
      $('.bookmark-receipt').textContent = item.title + t(' · Bookmark removed', ' · 已移除书签');
    } else {
      marked.add(item);
      const fresh = collect(item);
      if (!fresh) updateAlbum();
      const label = fresh && seen.size === items.length
        ? t('Atlas complete!', '图鉴已集齐！') : t('Bookmarked', '已贴上书签');
      $('.bookmark-receipt').textContent = item.title + ' · ' + label;
      const seal = item.thumb.querySelector('.hand-seal');
      const rack = item.thumb.closest('.hand');
      const { left, right } = item.thumb.getBoundingClientRect();
      const box = rack.getBoundingClientRect();
      if (left < box.left || right > box.right) {
        rack.scrollLeft += (left + right - box.left - box.right) / 2;
      }
      toss(rect.left + rect.width / 2, rect.top + rect.height / 2, 9, .62);
      deliver(seal, rect);
    }
    preference(bookmarkKey, JSON.stringify([...marked].map(p => p.id)));
  }

  function collect(item) {
    last = item;
    if (seen.has(item)) return false;
    seen.add(item);
    preference(albumKey, JSON.stringify([...seen].map(p => p.id)));
    updateAlbum();
    return true;
  }

  function show(view, focus) {
    launcher.reset();
    if (view !== machine) dispenser.stop();
    for (const section of [machine, prize, atlas]) section.hidden = section !== view;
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
      ? t('Atlas complete!', '图鉴已集齐！')
      : (fresh ? t('Atlas updated!', '图鉴点亮！') : t('In the atlas', '已点亮')) + ' ' + seen.size + '/' + items.length;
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

  function openAtlas(item) {
    show(atlas, '#atlas-title');
    guide.open(item || last);
    unfold(atlas);
  }

  function leave() {
    dispenser.stop();
    launcher.reset();
    if (dialog.open && !atlas.hidden && location.hash === '#atlas') {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    if (dialog.open) dialog.close();
  }

  for (const btn of document.querySelectorAll('[data-spin]')) {
    btn.disabled = !items.length;
    btn.addEventListener('click', () => {
      pool = items;
      const button = $('[data-filter="all"]');
      const category = button.querySelector('span')?.textContent || '';
      selection = category + ' · ' + pool.length + t(pool.length === 1 ? ' project' : ' projects', ' 件作品');
      openMachine();
    });
  }
  document.querySelectorAll('[data-atlas]').forEach(btn => {
    btn.addEventListener('click', () => openAtlas(btn.classList.contains('my-stamp') ? active : undefined));
  });
  $('.atlas-prize').addEventListener('click', () => openAtlas(ticket));
  $('.visit').addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const origin = $('.prize-stamp').getBoundingClientRect();
    leave();
    openProject(ticket.card, false, origin);
  });
  $('.try-again').addEventListener('click', openMachine);
  $('.leave-play').addEventListener('click', leave);
  dialog.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) leave(); });

  return {
    openAtlas,
    discover(card) {
      const item = byCard.get(card);
      if (item) collect(item);
    },
    changePage(card, origin) {
      leave();
      active = byCard.get(card);
      if (!active) return;
      const stamp = $('.my-stamp img');
      stamp.src = active.stamp;
      const fresh = collect(active);
      if (fresh || origin) deliver(stamp, origin);
    }
  };
}
