import { preference, t } from './i18n.js?v=pop1';
import { effect, motionEnabled, toss } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=stamp1';
import { initSpells } from './spells.js?v=arc1';
import { collection, portraits, games, readIds } from './collection.js?v=plum1';
import { initHunt } from './hunt.js?v=plum1';
import { ticketRoom } from './ticket.js?v=plum1';
import { makeAtlas } from './atlas.js?v=plum1';

const bookmarkKey = 'Snowelle.bookmarks.v1';
const $ = s => document.querySelector(s);
const atlas = $('.atlas');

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

export function initPlay(cards) {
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
      id: card.dataset.slug, group: 'works', title: card.querySelector('h3').textContent,
      index, card, peel, badge, color, slot, thumb: hand[index], stamp: badge.src,
      cover: card.querySelector('.cover > img:not(.token)').src
    };
    bindPeel(item, take);
    return item;
  });
  const shelves = {
    works: collection('works', items),
    portraits: collection('portraits', portraits),
    games: collection('games', games)
  };
  const { seen } = shelves.works;
  const byId = new Map(items.map(item => [item.id, item]));
  const marked = new Set(readIds(bookmarkKey).map(id => byId.get(id)).filter(Boolean));
  const byCard = new Map(items.map(item => [item.card, item]));
  let active;
  const launcher = initSpells(spell => hunt.sky('spell', spell));
  const room = ticketRoom({
    onAtlas: openAtlas,
    reset: () => launcher.reset(),
    onClose() {
      if (location.hash === '#atlas') history.replaceState(history.state, '', location.pathname + location.search);
    }
  });
  const guide = makeAtlas(atlas, shelves, (shelf, item, origin) => {
    if (shelf === shelves.games) return hunt.inspect(item, origin);
    const fresh = shelf.group === 'portraits' && shelf.collect(item);
    if (fresh) updateAlbum();
    room.ticket(shelf, item, fresh, origin);
  });
  const all = Object.values(shelves);
  const total = all.reduce((sum, shelf) => sum + shelf.items.length, 0);

  function updateAlbum() {
    const count = all.reduce((sum, shelf) => sum + shelf.seen.size, 0);
    document.querySelectorAll('[data-count]').forEach(node => {
      node.textContent = count + '/' + total;
    });
    guide.refresh();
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
        ? t('All project stamps collected!', '作品邮票已集齐！') : t('Bookmarked', '已贴上书签');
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
    const fresh = shelves.works.collect(item);
    if (fresh) updateAlbum();
    return fresh;
  }

  function openAtlas(item) {
    room.show(atlas);
    guide.open(item);
  }

  document.querySelectorAll('[data-atlas]').forEach(btn => {
    btn.addEventListener('click', () => openAtlas(btn.classList.contains('my-stamp') ? active : undefined));
  });
  const hunt = initHunt(shelves.games, room, () => {
    shelves.works.restore();
    shelves.portraits.restore();
    updateAlbum();
  });

  return {
    openAtlas,
    onMove: hunt.move,
    discover(card) {
      const item = byCard.get(card);
      if (item) collect(item);
    },
    changePage(card, origin) {
      room.close();
      launcher.reset();
      active = byCard.get(card);
      if (!active) return;
      const stamp = $('.my-stamp img');
      stamp.src = active.stamp;
      const fresh = collect(active);
      if (fresh || origin) deliver(stamp, origin);
    }
  };
}
