import { preference, t } from './i18n.js?v=pop1';
import { effect, motionEnabled, cheer, toss, bounce } from './motion.js?v=star1';
import { nearestLetter, pickProject, starArc, pointOnArc, clamp } from './kinetics.js?v=star1';
import { makeMachine } from './machine.js?v=star1';
import { makePostcard } from './postcard.js?v=star1';

const hooks = [
  ['A pirated game inspires a boy to build his own. Years later, piracy costs him his job.', '一个男孩因为盗版游戏当上了开发者，后来，他工作的游戏公司也因盗版关了门。'],
  ['Three friends, three classes. What happens when your hero’s identity flips?', '三个人，三种职业。翻开下一张牌，你的身份也会跟着反转。'],
  ['Can you block an attack on the beat? Grab a VR controller in each hand.', '能踩着节拍挡下攻击吗？双手握住 VR 手柄，把身体也变成乐器。'],
  ['Scan a tag by your bed to start a quest. Where will your morning routine take you?', '碰一碰床头的 NFC 标签就能开启第一关。下一场战斗会在哪儿等你？'],
  ['Which weapons and accessories will keep you alive for ten minutes?', '面对一波波敌人，怎么搭配武器和配饰才能撑过十分钟？'],
  ['Reach out, glaze a tile and join two pieces of wood without a single nail.', '亲手给瓦片上釉，把屋脊的走兽排好，再试试不用钉子的榫卯。'],
  ['Every time the timer rings, another star appears in your own night sky.', '每次专注到计时结束，你的夜空里都会多出一颗星星。'],
  ['Follow a message from a WeChat group to MaiBot and back as a reply.', '从一句群聊消息出发，跟着它去找 MaiBot，再带一张表情包回来。']
];
const albumKey = 'Snowelle.stickers.v1';
const $ = s => document.querySelector(s);
const stage = $('.stage');
const comet = $('#comet');
const orbit = $('#orbit');
const note = $('.target-name');
const dialog = $('#play-room');
const prize = $('.prize');
const machine = $('.capsules');
const studio = $('.studio');

function placeStar(items, choose, award) {
  const line = orbit.querySelector('.dots');
  const tail = orbit.querySelector('.comet-trail');
  const string = orbit.querySelector('.thread');
  const dust = orbit.querySelector('.dust');
  const sky = $('.night-sky');
  let hold = null;
  let hover = -1;
  let frame = 0;
  let timer;
  let origin, bounds, targets;
  let flying = false;
  let keyboard = false;

  function measure() {
    bounds = stage.getBoundingClientRect();
    const center = node => {
      const box = node.getBoundingClientRect();
      return { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top };
    };
    origin = center(comet);
    targets = items.map(item => center(item.letter));
  }

  function move(p, angle = 0, scale = 1) {
    comet.style.translate = (p.x - origin.x) + 'px ' + (p.y - origin.y) + 'px';
    comet.style.rotate = angle + 'deg';
    comet.style.scale = scale;
  }

  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (hold && comet.hasPointerCapture(hold.id)) comet.releasePointerCapture(hold.id);
    hold = null;
    keyboard = false;
    flying = false;
    hover = -1;
    document.body.classList.remove('skyward');
    dust.setAttribute('visibility', 'hidden');
    stage.classList.remove('aiming', 'pulling', 'firing');
    for (const p of [line, tail, string]) p.removeAttribute('d');
    for (const { letter } of items) letter.classList.remove('target');
    note.hidden = true;
    comet.style.cssText = '';
  }

  function night(index) {
    document.body.classList.add('skyward');
    const x = targets[index].x;
    sky.style.setProperty('--guide-x', bounds.left + x + 'px');
    sky.style.setProperty('--drift', (x / bounds.width - .5) * -38 + 'px');
  }

  function aim(index, point = origin) {
    if (flying || hold || keyboard) night(index);
    if (index !== hover) {
      const item = items[index];
      hover = index;
      stage.classList.add('aiming');
      items.forEach(({ letter }, i) => letter.classList.toggle('target', i === index));
      const mini = item.badge.cloneNode();
      mini.className = '';
      note.replaceChildren(mini, document.createTextNode(item.title));
      note.hidden = false;
      const limit = note.offsetWidth / 2 + 10;
      note.style.left = clamp(targets[index].x, limit, bounds.width - limit) + 'px';
      note.style.top = (targets[index].y + .096 * bounds.width) + 'px';
    }
    const [a, b, c] = starArc(point, targets[index]);
    line.setAttribute('d', 'M' + a.x + ' ' + a.y + 'Q' + b.x + ' ' + b.y + ' ' + c.x + ' ' + c.y);
  }

  function fire(item, start) {
    if (dialog.open || flying) return;
    if (!hold) measure();
    const a = start || origin;
    const target = targets[item.index];
    const arc = starArc(a, target);
    const distance = Math.hypot(target.x - a.x, target.y - a.y);
    const duration = clamp(300 + distance * .48, 330, 680);
    const startTime = performance.now();
    hold = null;
    flying = true;
    stage.classList.remove('pulling');
    stage.classList.add('firing');
    aim(item.index, a);
    line.removeAttribute('d');
    string.removeAttribute('d');
    cheer();

    function land() {
      const x = bounds.left + target.x;
      const y = bounds.top + target.y;
      reset();
      if (!dialog.open && !$('#home').hidden && stage.getBoundingClientRect().bottom > 80) {
        award(item, 'letter', { x, y });
      }
    }

    if (!motionEnabled()) return land();
    function flight(now) {
      const t = clamp((now - startTime) / duration, 0, 1);
      const r = 1 - (1 - t) ** 1.6;
      const point = pointOnArc(arc, r);
      move(point, r * 365, 1 + .29 * Math.sin(r * Math.PI));
      const path = [];
      for (let i = 0; i <= 14; i++) {
        const p = pointOnArc(arc, Math.max(0, r - (14 - i) * .029));
        path.push((i ? 'L' : 'M') + p.x + ' ' + p.y);
      }
      tail.setAttribute('d', path.join(' '));
      dust.removeAttribute('visibility');
      for (let i = 0; i < dust.children.length; i++) {
        const j = i + 1;
        const p = pointOnArc(arc, Math.max(0, r - j * .056));
        const spread = j * Math.sin(r * 7 + i * 1.6) * bounds.width * .006;
        const size = (.85 + (8 - i) * .08) * Math.min(bounds.width / 990, 1.4);
        dust.children[i].setAttribute('transform', 'translate(' + p.x + ' ' + (p.y + spread) +
          ') rotate(' + (j * 43 + t * 135) + ') scale(' + size + ')');
      }
      if (t < 1) {
        frame = requestAnimationFrame(flight);
      } else {
        tail.removeAttribute('d');
        dust.setAttribute('visibility', 'hidden');
        bounce(item.letter, 0, item.index);
        toss(bounds.left + point.x, bounds.top + point.y, 16);
        timer = setTimeout(land, 150);
      }
    }
    frame = requestAnimationFrame(flight);
  }

  items.forEach(item => {
    const preview = () => {
      if (hold || flying || dialog.open) return;
      measure();
      aim(item.index);
    };
    const clear = () => { if (!hold && !flying && hover === item.index) reset(); };
    item.letter.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') preview(); });
    item.letter.addEventListener('pointerleave', clear);
    item.letter.addEventListener('focus', () => { if (item.letter.matches(':focus-visible')) preview(); });
    item.letter.addEventListener('blur', clear);
    item.letter.addEventListener('click', () => fire(item));
  });

  comet.addEventListener('pointerdown', event => {
    if (event.button !== 0 || hold || flying) return;
    reset();
    measure();
    hold = { id: event.pointerId, x: event.clientX, y: event.clientY, position: origin };
    comet.setPointerCapture(event.pointerId);
    stage.classList.add('pulling');
    night(nearestLetter(origin.x, targets));
  });

  comet.addEventListener('pointermove', event => {
    if (!hold || hold.id !== event.pointerId) return;
    const dx = event.clientX - hold.x;
    const dy = event.clientY - hold.y;
    if (!hold.dragged && Math.hypot(dx, dy) < 6) return;
    hold.dragged = true;
    const x = clamp(event.clientX - bounds.x, 12, bounds.width - 12);
    const point = {
      x: origin.x + dx * .71,
      y: clamp(origin.y + dy * .71, bounds.height * .19, bounds.height * .91)
    };
    point.x = clamp(point.x, 25, bounds.width - 25);
    hold.position = point;
    move(point, clamp(dx * .14, -28, 28), 1.14);
    string.setAttribute('d', 'M' + origin.x + ' ' + origin.y + 'L' + point.x + ' ' + point.y);
    aim(nearestLetter(x, targets), point);
  });

  comet.addEventListener('pointerup', event => {
    if (!hold || event.pointerId !== hold.id) return;
    fire(hold.dragged ? items[hover] : choose(items), hold.position);
  });
  comet.addEventListener('lostpointercapture', () => { if (hold) reset(); });
  comet.addEventListener('click', event => {
    if (event.detail === 0 && !flying) fire(keyboard ? items[hover] : choose(items));
  });
  comet.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || flying || hold) return;
    event.preventDefault();
    if (stage.getBoundingClientRect().top < -24) {
      stage.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (!keyboard) measure();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const index = keyboard ? hover + step : step === 1 ? 0 : items.length - 1;
    keyboard = true;
    aim((items.length + index) % items.length);
  });
  comet.addEventListener('blur', () => { if (keyboard && !flying) reset(); });
  $('.mascot').addEventListener('click', () => fire(choose(items)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
  document.addEventListener('motionchange', reset);
  window.addEventListener('resize', reset);
  window.addEventListener('scroll', () => {
    if ((flying || hold) && Math.abs(stage.getBoundingClientRect().y - bounds.y) > 85) reset();
  }, { passive: true });
  return { fire, reset };
}


function cardTilt(card) {
  const image = card.querySelector('.cover');
  const neutral = () => {
    for (const key of ['--pitch', '--yaw', '--light']) image.style.removeProperty(key);
    image.classList.remove('tilted');
  };
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motionEnabled()) return;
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

export function initPlay(cards, openProject) {
  const letters = [...document.querySelectorAll('[data-letter]')];
  const rail = $('.stamp-rail');
  const items = cards.map((card, index) => {
    const letter = letters[index];
    const badge = card.querySelector('.token');
    const color = getComputedStyle(card).getPropertyValue('--accent').trim();
    const pin = badge.cloneNode();
    pin.className = 'pin';
    letter.append(pin);
    letter.style.setProperty('--accent', color);
    const slot = badge.cloneNode();
    slot.className = 'slot';
    rail.append(slot);
    cardTilt(card);
    return {
      id: card.dataset.slug, title: card.querySelector('h3').textContent,
      index, card, letter, badge, color, slot, stamp: badge.src,
      cover: card.querySelector('.cover > img:not(.token)').src
    };
  });
  let stored;
  try { stored = JSON.parse(preference(albumKey)); } catch { /* Start a new album. */ }
  const seen = new Set(items.filter(item => Array.isArray(stored) && stored.includes(item.id)));
  let last, ticket, active, source, pool, selection, filtered;
  const choose = choices => pickProject(choices, seen, last);
  const launcher = placeStar(items, choose, openTicket);
  const dispenser = makeMachine(machine, { choose, award: item => openTicket(item, 'machine') });
  const post = makePostcard(studio, items, seen, card => {
    leave();
    openProject(card, false);
  });

  function updateAlbum() {
    document.querySelectorAll('[data-count]').forEach(node => {
      node.textContent = seen.size + '/' + items.length;
    });
    for (const item of items) {
      for (const node of [item.card, item.letter, item.slot]) node.classList.toggle('won', seen.has(item));
    }
  }
  updateAlbum();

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
    for (const section of [machine, prize, studio]) section.hidden = section !== view;
    dialog.dataset.view = view.className;
    dialog.setAttribute('aria-labelledby', view.getAttribute('aria-labelledby'));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $(focus).focus({ preventScroll: true });
  }

  function openTicket(item, method, origin) {
    const fresh = collect(item);
    ticket = item;
    source = method;
    prize.style.setProperty('--accent', item.color);
    $('.prize-cover').src = item.cover;
    $('.prize-stamp').src = item.stamp;
    $('.ticket-letter').textContent = item.letter.dataset.letter;
    $('.prize-num').textContent = String(item.index + 1).padStart(2, '0') + ' / 08';
    $('#prize-title').textContent = item.title;
    $('.prize-hook').textContent = t(...hooks[item.index]);
    $('.ticket-earned').textContent = fresh && seen.size === items.length
      ? t('Aurora unlocked!', '解锁极光！')
      : (fresh ? t('New sticker!', '新贴纸！') : t('Collected', '已收集')) + ' ' + seen.size + '/8';
    $('.visit').href = item.card.href;
    $('.try-again span').textContent = method === 'machine' ? t('Spin again', '再扭一个') : t('Another star', '再来一颗');
    show(prize, '.visit');
    unfold(prize, origin);
    stick($('.prize-stamp'), 250);
  }

  function openMachine() {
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
    btn.addEventListener('click', () => {
      filtered = btn.id === 'shuffle';
      pool = filtered ? items.filter(item => !item.card.hidden) : items;
      const button = filtered ? $('[data-filter][aria-pressed="true"]') : $('[data-filter="all"]');
      const category = button.querySelector('span')?.textContent || 'VR';
      selection = category + ' · ' + pool.length + t(' projects', ' 件作品');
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
    openProject(ticket.card, source === 'machine' && filtered, origin);
  });
  $('.try-again').addEventListener('click', () => {
    if (source === 'machine') return openMachine();
    leave();
    launcher.fire(choose(items));
  });
  $('.leave-play').addEventListener('click', leave);
  dialog.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) leave(); });

  return {
    changePage(card, origin) {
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
