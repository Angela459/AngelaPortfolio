import { motionEnabled } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=stamp1';
import { createStage } from './scenes.js?v=arc1';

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
    x: field.clientWidth * (mobile.matches ? .5 : .293),
    y: grid.offsetHeight * (mobile.matches ? .35 : .497)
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
    node.style.width = width + 'px';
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
        scale = on ? 1.17 + power * .62 : 1;
        tilt = on ? clamp(dx / 10, -16, 16) - 5 : 0;
        const inset = width * scale * .596;
        const x = clamp(start.x + dx, inset - base.left, innerWidth - inset - base.left);
        if (partner) { scale = 1.14; tilt = -12; }
        const raised = partner ? 1.36 : .27 + power * .47;
        const y = Math.max(start.y + dy - (on ? width * raised : 0), -base.top + width * .7);
        state.point = { x, y };
        state.power = partner ? 1 : power;
        state.partner = partner;
        node.classList.toggle('charged', power >= .98 || !!partner);
        node.style.setProperty('--power', Math.round(state.power * 100) + '%');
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

  // The stack separates into two wings before the fronts snap into the hand.
  // All movement happens on the paper. Each hit target stays in its own slot.
  function dealHand(items) {
    if (!motionEnabled() || !rack.clientWidth) return;
    const base = air.getBoundingClientRect();
    const box = rack.getBoundingClientRect();
    const source = { x: base.width * .5, y: box.top - base.top + box.height * .45 };
    const visible = items.map(item => ({ item, rect: item.paper.getBoundingClientRect() }))
      .filter(({ rect }) => rect.right > box.left && rect.left < box.right);
    for (const [i, { item, rect }] of visible.entries()) {
      const to = local(rect, base);
      const rank = i - (visible.length - 1) / 2;
      const span = rank / Math.max((visible.length - 1) / 2, 1);
      const wing = pointAt(source, to, .63);
      wing.y -= Math.min(box.height * .56, grid.offsetHeight * .57) * (1 - Math.abs(span) * .4);
      const crown = { x: source.x + rank * 3, y: source.y - rank * 2 };
      const back = document.createElement('div');
      back.className = 'card-back entering';
      back.style.width = item.paper.offsetWidth + 'px';
      place(back, to);
      air.append(back);
      const delay = Math.min(Math.abs(rank), 7) * 52;
      const flight = animate(back, [
        { transform: travel(to, crown, 137 + rank * 4, .2), opacity: 0 },
        { transform: travel(to, crown, -14 + rank * 3, 1.16), opacity: 1, offset: .22 },
        { transform: travel(to, wing, span * 44, 1.23), offset: .57 },
        { transform: travel(to, to, span * 18, 1.04) + ' rotateY(0deg)', offset: .78 },
        { transform: travel(to, to, span * 15, 1) + ' rotateY(90deg)' }
      ], 535, delay, 'cubic-bezier(.31,.07,.4,.98)');
      if (flight) flight.onfinish = () => back.remove();
      else back.remove();
      animate(item.paper, [
        { transform: 'perspective(500px) rotateY(-90deg) translateY(-13%)', opacity: 0 },
        { opacity: 1, offset: .05 },
        { transform: 'perspective(500px) rotateY(23deg) translateY(6%)', offset: .46 },
        { transform: 'translateY(-4%) rotate(-4deg)', offset: .69 },
        { transform: 'translateY(var(--bow,0px)) rotate(var(--tilt,0deg))' }
      ], 323, delay + 483);
    }
  }

  // The neighbouring cards duck, fan apart and spring back in a travelling wave.
  function recoil(item, delay, power) {
    const center = item.thumb.offsetLeft;
    const width = item.thumb.offsetWidth || 1;
    const first = rack.scrollLeft - width;
    const last = first + rack.clientWidth + width * 2;
    for (const button of rack.querySelectorAll('.hand-card:not([hidden])')) {
      const x = button.offsetLeft;
      if (x < first || x > last) continue;
      const offset = (x - center) / width, side = Math.sign(offset);
      const kick = width * (.25 + power * .19) / (1 + Math.abs(offset) * .16);
      const push = side * kick * .64;
      const paper = button.querySelector('.hand-paper');
      const shift = (x, y, r, scale) => ({
        translate: x + 'px ' + y + 'px', rotate: r + 'deg', scale: String(scale)
      });
      animate(paper, [
        shift(0, 0, 0, 1),
        { ...shift(-push * .38, kick * .4, -side * 6, .92), offset: .22 },
        { ...shift(push * .3, kick * .22, side * 6, .96), offset: .68 },
        { ...shift(push, -kick, side * 12, 1.05), offset: .82 },
        { ...shift(-push * .26, kick * .15, -side * 4, .98), offset: .93 },
        shift(0, 0, 0, 1)
      ], delay + 360, Math.abs(offset) * 25, 'linear');
    }
  }

  // Throw past the centre, stop on the face, then stamp down. Linked cards
  // swap sides during the back flip and separate again at the lightning seam.
  function launch(item, source, from, high, target, width, impact, side, charged) {
    const sign = side || (from.x > high.x ? -1 : 1);
    const { node, rotor } = card(item, width, from);
    const initial = clamp(source.width / width, .12, 1.8);
    const pull = pointAt(from, high, .16);
    pull.x -= sign * width * .09;
    const peak = pointAt(from, high, .78);
    peak.y -= width * .35;
    const cross = { x: high.x + sign * width * .32, y: high.y - width * .06 };
    if (side) {
      peak.x = high.x;
      cross.x = field.clientWidth / 2 - side * width * .62;
      cross.y += side * width * .18;
    }
    const flare = { x: high.x - sign * width * .06, y: high.y - width * .07 };
    const pose = side * 12 || -9;
    const close = charged ? 1.36 : 1.21;
    const frame = (at, point, angle, scale) => ({ offset: at, transform: travel(from, point, angle, scale) });
    const frames = [
      frame(0, from, source.tilt ?? sign * -11, initial),
      frame(.085, pull, -sign * 26, initial * 1.11),
      frame(.26, peak, -sign * 34, .97),
      frame(.39, cross, sign * 22, side ? .93 : 1.08),
      frame(.55, flare, pose * 1.37, close),
      frame(.62, high, pose, 1.04),
      frame(.79, high, pose * .86, 1.11),
      frame(.86, flare, pose * 1.4, close),
      frame(1, target, -pose * .6, .66)
    ];
    node.classList.add('casting');
    node.classList.toggle('charged', charged);
    if (side) node.classList.add('linked');
    // Each coloured print trails the same path at a different instant.
    for (const [i, color] of ['#86ffdc','#ff679c','#ffce46'].entries()) {
      const echo = document.createElement('div');
      echo.className = 'cast-echo';
      echo.style.width = width + 'px';
      echo.style.backgroundColor = color;
      place(echo, from);
      air.prepend(echo);
      const flight = animate(echo, frames.map((frame, index) => ({
        ...frame, opacity: [0, .38, .82, .73, .46, .18, 0, .6, 0][index]
      })), impact * .94, (3 - i) * impact * .043, 'linear');
      if (flight) flight.onfinish = () => echo.remove();
      else echo.remove();
    }
    const played = animate(node, frames, impact, 0, 'linear');
    if (played) played.onfinish = () => node.remove();
    else node.remove();
    const turn = (offset, x, y) => ({
      offset, transform: 'rotateX(' + x + 'deg) rotateY(' + (y * sign) + 'deg)'
    });
    animate(rotor, [
      turn(0, 0, 0), turn(.12, -31, -46), turn(.25, 20, -153), turn(.36, 5, -195),
      turn(.55, -7, -373), turn(.66, 0, -360), turn(.8, 5, -354),
      turn(.88, -20, -367), turn(1, 77, -364)
    ], impact, 0, 'linear');
  }

  // A full charge draws four support cards out of the deck. They hinge
  // out behind the lead card, then shoot through the edges of the cut-in.
  function flourish(focus, width, impact) {
    const small = mobile.matches;
    const pieces = [-2, -1, 1, 2];
    for (const n of pieces) {
      const side = Math.sign(n), outer = Math.abs(n) === 2;
      const back = document.createElement('span');
      back.className = 'card-back support';
      back.style.width = width * (outer ? .41 : .51) + 'px';
      place(back, focus);
      air.append(back);
      const dx = width * side * (outer ? .95 : .62);
      const dy = width * (outer ? .27 : -.42);
      const pose = (x, y, r, size) => 'translate(' + x + 'px,' + y + 'px) rotate(' + r * side + 'deg) scale(' + size + ')';
      const sweep = animate(back, [
        { transform: pose(0, 0, -49, .23), opacity: 0 },
        { transform: pose(dx * .81, dy * 1.07, outer ? 68 : 31, 1), opacity: 1, offset: .44 },
        { transform: pose(dx * .67, dy, outer ? 54 : 23, .84), opacity: 1, offset: .63 },
        { transform: pose(dx * (small ? 1.58 : 1.85), dy * 2.34, 208, .23), opacity: 0 }
      ], impact * .54, impact * (outer ? .35 : .32), 'linear');
      if (sweep) sweep.onfinish = () => back.remove();
      else back.remove();
    }
  }

  function pennant(focus, impact, text) {
    const flag = document.createElement('span');
    flag.className = 'cast-banner';
    flag.innerHTML = '<svg viewBox="0 0 160 60" fill="none" stroke-linejoin="round">' +
      '<path d="M5 51 20 28 4 8 31 10 27 5H154L137 28 155 47 113 51 117 56Z" fill="#22223f" stroke="#fffdf0" stroke-width="4"/>' +
      '<path d="M144 0Q145 10 156 13Q145 14 144 26Q143 14 132 13Q143 11 144 0Z" fill="#ffe25b"/>' +
      '<text x="79" y="45" text-anchor="middle" font-family="Lilita One, Fredoka, sans-serif" font-size="40" fill="currentColor"></text></svg>';
    flag.querySelector('text').textContent = text;
    const h = grid.offsetHeight, w = field.clientWidth;
    flag.style.color = text === 'MAX!' ? '#ffda44' : '#93ffdb';
    flag.style.width = Math.min(w * .318, h * .67) + 'px';
    place(flag, { x: mobile.matches ? w * .832 : focus.x + w * .2, y: h * .13 });
    air.append(flag);
    const pop = animate(flag, [
      { transform: 'scale(.01) rotate(-33deg)' },
      { transform: 'scale(1.11) rotate(-8deg)', offset: .19 },
      { transform: 'scale(.97) rotate(-14deg)', offset: .32 },
      { transform: 'scale(1.03) rotate(-13deg)', opacity: 1, offset: .78 },
      { transform: 'scale(.17) rotate(12deg)', opacity: 0 }
    ], impact * .59, impact * .37, 'linear');
    if (pop) pop.onfinish = () => flag.remove();
    else flag.remove();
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

  let last = -Infinity, chain = 0, prior;
  function play(item, { start, power = .46, dir = 1, pair, pairStart } = {}) {
    const now = performance.now();
    chain = prior !== item && now - last < 1550 ? chain + 1 : 1;
    last = now;
    prior = item;
    const bounds = air.getBoundingClientRect();
    const source = start || item.paper.getBoundingClientRect();
    const from = local(source, bounds);
    const target = local(item.link.getBoundingClientRect(), bounds);
    const w = field.clientWidth, h = grid.offsetHeight;
    const high = pair ? { x: w * .253, y: h * (mobile.matches ? .38 : .36) } : center();
    const charged = power >= .98 && !pair;
    const width = pair ? Math.min(w * .326, h * .393)
      : mobile.matches ? Math.min(h * .426, w * .477) : Math.min(h * .56, w * .243);
    const impact = pair ? 950 : charged ? 866 : start ? 648 : 455;
    let right;
    launch(item, source, from, high, target, width, impact, pair ? -1 : 0, charged);
    if (charged) flourish(high, width, impact);
    land(item, impact, dir);
    if (pair) {
      const held = pairStart || pair.paper.getBoundingClientRect();
      right = { item: pair, focus: { x: w - high.x, y: high.y }, target: local(pair.link.getBoundingClientRect(), bounds) };
      launch(pair, held, local(held, bounds), right.focus, right.target, width, impact, 1, false);
      land(pair, impact, -dir);
      animate(field.querySelector('.knot'), [
        { scale: '.18', opacity: 0 }, { scale: '1.25', opacity: 1, offset: .66 }, { scale: '1' }
      ], 350, impact);
      animate(field.querySelector('.double-binding'), [
        { scale: '.12 .83' }, { scale: '1.035 1.04', offset: .72 }, { scale: '1 1' }
      ], 375, impact - 156);
    }
    if (!pair && (charged || chain > 1)) pennant(high, impact, charged ? 'MAX!' : '×' + chain);
    stage.reveal(item, high, target, impact, power, right, width);
    recoil(item, impact, power);
    const kick = (charged || pair) ? 9 : 5;
    animate(grid, [
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(' + kick + 'px) scale(1.025,.96)', offset: .19 },
      { transform: 'translateY(-' + kick + 'px) scale(.99,1.035)', offset: .4 },
      { transform: 'translateY(3px) scale(1.01,.99)', offset: .64 },
      { transform: 'none' }
    ], 335, impact - 32, 'ease-out');
  }

  return { play, hold, clear, dealHand, resetChain() { last = -Infinity; } };
}
