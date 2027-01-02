import { t } from './i18n.js?v=pop1';
import { motionEnabled } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';
import { createStage } from './scenes.js?v=cast1';

const middle = rect => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
const local = (rect, base) => ({ x: middle(rect).x - base.left, y: middle(rect).y - base.top });
const place = (node, p) => {
  node.style.left = p.x + 'px';
  node.style.top = p.y + 'px';
};
const pointAt = (p, q, portion) => ({ x: p.x + (q.x - p.x) * portion, y: p.y + (q.y - p.y) * portion });
const travel = (from, to, rotation, scale) =>
  'translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px) rotate(' + rotation + 'deg) scale(' + scale + ')';

export function createCast(field, animate) {
  const stage = createStage(field);
  const air = field.querySelector('.dealing');
  const grid = field.querySelector('.project-grid');
  const rack = field.querySelector('.hand');
  const mobile = matchMedia('(max-width: 623px)');
  const center = () => ({
    x: field.clientWidth * (mobile.matches ? .45 : .296),
    y: grid.offsetHeight * (mobile.matches ? .34 : .5)
  });
  function clear() {
    stage.stop();
    air.replaceChildren();
  }

  // The scan line belongs to the printed surfaces, not the motion path.
  // Keeping two rigid faces also leaves the cover art upright on each side.
  function card(item, width, position) {
    const node = document.createElement('div');
    node.className = 'playing-card';
    node.classList.toggle('marked', item.thumb.classList.contains('marked'));
    node.style.setProperty('--accent', item.color);
    node.style.setProperty('--slot', width / 1.056 + 'px');
    place(node, position);
    const rotor = document.createElement('div');
    rotor.className = 'card-rotor';
    const back = document.createElement('span');
    back.className = 'card-back';
    const face = item.paper.cloneNode(true);
    for (const img of face.querySelectorAll('img')) img.loading = 'eager';
    rotor.append(back, face);
    node.append(rotor);
    air.append(node);
    return { node, rotor };
  }

  function hold(item, current) {
    const base = air.getBoundingClientRect();
    const start = local(item.paper.getBoundingClientRect(), base);
    const width = item.paper.offsetWidth;
    const { node, rotor } = card(item, width, start);
    node.classList.add('held');
    const state = { point: start, power: 0 };
    const target = local(current.link.getBoundingClientRect(), base);
    if (motionEnabled()) {
      stage.aim(item, target, state);
      animate(rotor, [
        { transform: 'rotateY(0) rotateX(0deg) scale(.86)' },
        { transform: 'rotateY(-32deg) rotateX(-21deg) scale(1.09)', offset: .59 },
        { transform: 'rotateY(0) rotateX(0) scale(1)' }
      ], 266);
    }
    let scale = 1, tilt = 0;
    return {
      move(dx, dy, power, partner) {
        const on = motionEnabled();
        scale = on ? 1.13 + power * .43 : 1;
        tilt = on ? clamp(dx / 10, -16, 16) - 5 : 0;
        const inset = width * scale * .596;
        const x = clamp(start.x + dx, inset - base.left, innerWidth - inset - base.left);
        if (partner) { scale = 1.14; tilt = -12; }
        const raised = partner ? 1.25 : .24 + power * .22;
        const y = Math.max(start.y + dy - (on ? width * raised : 0), -base.top + width * .7);
        state.point = { x, y };
        state.power = partner ? 1 : power;
        state.partner = partner;
        node.classList.toggle('charged', power >= .98);
        node.style.transform = travel(start, state.point, tilt, scale);
      },
      origin() {
        const w = width * scale;
        return { left: base.left + state.point.x - w / 2, top: base.top + state.point.y - w * .685,
          width: w, height: w * 1.37, tilt };
      },
      putBack() {
        const returned = animate(node, [
          { transform: node.style.transform },
          { transform: 'rotate(5deg) scale(.91)', offset: .73 },
          { transform: 'none', opacity: 0 }
        ], 285);
        if (returned) returned.oncancel = returned.onfinish = () => node.remove();
        else node.remove();
        stage.stop();
      }
    };
  }

  function fan(choices, source) {
    const base = air.getBoundingClientRect();
    const center = { x: base.width / 2, y: grid.offsetHeight * .46 };
    const count = choices.length;
    const width = Math.min(189, grid.offsetHeight * .43, base.width / (Math.max(2, count) * 1.29));
    const gap = width * 1.14;
    const middle = (count - 1) / 2;
    const origin = local(source.getBoundingClientRect(), base);
    if (motionEnabled()) stage.mystery(center);
    else {
      const underlay = document.createElement('div');
      underlay.className = 'static-mat';
      underlay.style.height = grid.offsetHeight + 'px';
      air.append(underlay);
    }
    const prompt = document.createElement('p');
    prompt.className = 'draw-prompt';
    prompt.textContent = count === 1 ? t('Release to reveal!', '松手揭晓！') : t('Slide to pick · Release to reveal', '左右挑牌 · 松手揭晓');
    place(prompt, { x: center.x, y: center.y + width * .91 + 18 });
    air.append(prompt);
    const tiles = choices.map((item, i) => {
      const k = i - middle;
      const to = { x: center.x + k * gap, y: center.y + Math.abs(k) * width * .09 };
      const tile = document.createElement('div');
      tile.className = 'mystery';
      tile.style.rotate = k * 12 + 'deg';
      tile.style.width = width + 'px';
      tile.innerHTML = '<div class="card-back"></div>';
      place(tile, to);
      air.append(tile);
      animate(tile, [
        { transform: travel(to, origin, 39, .22), opacity: .4 },
        { transform: 'rotate(-6deg) scale(1.045)', opacity: 1, offset: .78 },
        { transform: 'none' }
      ], 293, (count - i - 1) * 45);
      return tile;
    });
    let index;
    function select(i) {
      const next = clamp(i, 0, count - 1);
      if (next === index) return;
      tiles[index]?.classList.remove('chosen');
      index = next;
      tiles[index].classList.add('chosen');
    }
    select(count - 1);
    return {
      point(x, y, originX) {
        // Up by the stack, a short lateral movement is enough. Over the fan,
        // pick the actual card under the finger.
        select(y < base.top ? count - 1 + Math.round((x - originX) / Math.min(98, gap * .83))
          : Math.round(middle + (x - base.left - center.x) / gap));
      },
      step(dir) { select(index + dir); },
      chosen() {
        const start = tiles[index].firstElementChild.getBoundingClientRect();
        return { item: choices[index], start };
      }
    };
  }

  // Deal from one stack, turning each face up at its own slot. The ghosts
  // live above the clipped rail. Their stationary buttons remain tappable.
  function dealHand(items, pile) {
    if (!motionEnabled() || !rack.clientWidth) return;
    const base = air.getBoundingClientRect();
    const box = rack.getBoundingClientRect();
    const stack = pile.getBoundingClientRect();
    const source = stack.width && stack.bottom > 0 ? local(stack, base) :
      { x: base.width * .5, y: box.top - base.top + box.height * .5 };
    const visible = items.map(item => ({ item, rect: item.paper.getBoundingClientRect() }))
      .filter(({ rect }) => rect.right > box.left && rect.left < box.right);
    for (const [i, { item, rect }] of visible.entries()) {
      const to = local(rect, base);
      const via = pointAt(source, to, .46);
      via.x -= Math.min(121, base.width * .11);
      via.y -= Math.min(86, box.height * .32);
      const back = document.createElement('div');
      back.className = 'card-back entering';
      back.style.width = item.paper.offsetWidth + 'px';
      place(back, to);
      air.append(back);
      const delay = Math.min(10, i) * 42;
      const flight = animate(back, [
        { transform: travel(to, source, 27, stack.width / rect.width || .9), opacity: .35 },
        { transform: travel(to, via, -32, 1.07), opacity: 1, offset: .43 },
        { transform: 'rotate(-9deg) scale(1.04) rotateY(0deg)', offset: .79 },
        { transform: 'rotateY(90deg)' }
      ], 407, delay, 'cubic-bezier(.3,.05,.41,.98)');
      if (flight) flight.onfinish = () => back.remove();
      else back.remove();
      // Only the printed face turns edge-on. Its button must keep a full
      // hit area even when the visitor grabs a card before the deal finishes.
      animate(item.paper, [
        { transform: 'perspective(500px) rotateY(-90deg) translateY(-11%)', opacity: 0 },
        { opacity: 1, offset: .13 },
        { transform: 'perspective(500px) rotateY(13deg) translateY(3%)', offset: .57 },
        { transform: 'translateY(var(--bow,0px)) rotate(var(--tilt,0deg))' }
      ], 243, delay + 363);
    }
  }

  function ripple(item, delay, power) {
    const center = item.thumb.offsetLeft;
    const width = item.thumb.offsetWidth || 1;
    const first = rack.scrollLeft - width;
    const last = first + rack.clientWidth + width * 2;
    for (const button of rack.querySelectorAll('.hand-card:not([hidden])')) {
      const x = button.offsetLeft;
      if (x < first || x > last) continue;
      const offset = (x - center) / width;
      const amount = (1 + power * .52) * Math.max(6, 20 - Math.abs(offset) * 2.1);
      animate(button, [
        { translate: '0 0', rotate: '0deg' },
        { translate: '0 -' + amount + 'px', rotate: Math.sign(offset) * 5 + 'deg', offset: .31 },
        { translate: '0 3px', rotate: '-1deg', offset: .71 },
        { translate: '0 0', rotate: '0deg' }
      ], 342, delay + Math.abs(offset) * 34, 'ease-out');
    }
  }

  function launch(item, source, from, high, target, width, impact, faceDown, split) {
    const sign = from.x > high.x ? -1 : 1;
    const { node, rotor } = card(item, width, from);
    const initial = clamp(source.width / width, .12, 1.8);
    const rising = pointAt(from, high, .66);
    rising.y -= width * .39;
    const dip = { x: high.x - sign * width * .08, y: high.y - width * .132 };
    const windup = { x: high.x + sign * width * .11, y: high.y };
    const frames = [
      { transform: travel(from, from, source.tilt ?? sign * -9, initial) },
      { transform: travel(from, rising, -sign * 18, .96), offset: .22 },
      { transform: travel(from, windup, sign * 9, 1), offset: .45 },
      { transform: travel(from, high, -7, 1.075), offset: .64 },
      { transform: travel(from, dip, -11, 1.12), offset: .8 },
      { transform: travel(from, target, 4, .22) }
    ];
    // Leave a colored afterimage behind the leading edge during the throw.
    if (impact > 400 && !split) for (const trail of [2, 1]) {
      const echo = document.createElement('div');
      echo.className = 'cast-echo';
      echo.style.width = width + 'px';
      echo.style.backgroundColor = trail === 2 ? '#ff6b88' : '#ffce46';
      place(echo, from);
      air.prepend(echo);
      const flight = animate(echo, frames.slice(0, 4).map((frame, i) => ({
        transform: frame.transform, opacity: [0, .78, .62, 0][i]
      })), impact * .64, 24 * trail, 'linear');
      if (flight) flight.onfinish = () => echo.remove();
    }
    const played = animate(node, frames, impact, 0, 'linear');
    if (played) played.onfinish = () => node.remove();
    else node.remove();
    const turn = deg => 'rotateX(' + deg[0] + 'deg) rotateY(' + deg[1] + 'deg)';
    animate(rotor, [
      { transform: turn([0, faceDown ? -180 : 0]) },
      { transform: turn([-16, faceDown ? -172 : -154]), offset: .23 },
      { transform: turn([7, -193]), offset: .4 },
      { transform: turn([0, -363]), offset: .619 },
      { transform: turn([5, -352]), offset: .82 },
      { transform: turn([57, -367]) }
    ], impact, 0, 'ease-in-out');
  }

  function land(item, impact, dir) {
    // The real link springs up at impact, exactly where the paper card lands.
    animate(item.popup, [
      { transform: 'perspective(780px) scale(.11) rotateX(65deg) rotate(-17deg)', opacity: 0 },
      { transform: 'perspective(780px) scale(1.13) rotateX(-8deg) rotate(4deg)', opacity: 1, offset: .4 },
      { transform: 'perspective(780px) scale(.963) rotateX(2deg) rotate(-3deg)', offset: .68 },
      { transform: 'perspective(780px) scale(1) rotateX(0) rotate(var(--slant))' }
    ], 374, impact - 35, 'cubic-bezier(.18,.68,.26,1)');
    animate(item.book.querySelector('.binding'), [
      { scale: '1 1' }, { scale: '1.12 .64', offset: .24 }, { scale: '.95 1.16', offset: .54 }, { scale: '1 1' }
    ], 345, impact - 75, 'ease-in-out');
    animate(item.book.querySelector('.chapter-art'), [
      { scale: '.25', rotate: '-28deg' }, { scale: '1.32', rotate: '6deg', offset: .58 }, { scale: '1', rotate: '0deg' }
    ], 480, impact - 60);
    animate(item.card, [
      { translate: dir * 92 + 'px 7%', rotate: dir * 4 + 'deg', opacity: 0 },
      { translate: -dir * 9 + 'px -1%', rotate: -dir * .91 + 'deg', opacity: 1, offset: .71 },
      { translate: '0 0', rotate: '0deg' }
    ], 400, impact - 74);
    animate(item.card.querySelector('.chapter'), [
      { transform: 'rotate(58deg) scale(2.8)', opacity: 0 },
      { transform: 'rotate(-16deg) scale(.86)', opacity: 1, offset: .7 },
      { transform: 'rotate(-9deg) scale(1)' }
    ], 250, impact + 105);
  }

  function play(item, { start, faceDown = false, power = .46, dir = 1, pair, pairStart } = {}) {
    const bounds = air.getBoundingClientRect();
    const source = start || item.paper.getBoundingClientRect();
    const from = local(source, bounds);
    const target = local(item.link.getBoundingClientRect(), bounds);
    const w = field.clientWidth, h = grid.offsetHeight;
    const high = pair ? { x: w * .23, y: h * .37 } : center();
    const mobileSize = Math.min(h * .32, w * .38);
    const desktopSize = Math.min(h * .49, w * .225);
    const width = pair ? Math.min(w * .303, h * .377)
      : (mobile.matches ? mobileSize : desktopSize) * (1 + power * .12);
    const impact = pair ? 887 : !start ? 365 : faceDown ? 693 : Math.round(435 + power * 208);
    let right;
    launch(item, source, from, high, target, width, impact, faceDown, pair);
    land(item, impact, dir);
    if (pair) {
      const held = pairStart || pair.paper.getBoundingClientRect();
      right = { item: pair, focus: { x: w - high.x, y: high.y }, target: local(pair.link.getBoundingClientRect(), bounds) };
      launch(pair, held, local(held, bounds), right.focus, right.target, width, impact, false, true);
      land(pair, impact, -dir);
      animate(field.querySelector('.double-binding'), [
        { scale: '.12 .83' }, { scale: '1.035 1.04', offset: .72 }, { scale: '1 1' }
      ], 375, impact - 156);
    }
    stage.reveal(item, high, target, impact, power, right);
    ripple(item, impact, power);
    return impact;
  }

  return { play, hold, fan, clear, dealHand };
}
