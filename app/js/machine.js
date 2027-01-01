import { clamp, easeOut, smooth, seedBalls, reserveCapsule, tickBalls, turnDelta } from './kinetics.js?v=tome1';
import { t } from './i18n.js?v=pop1';
import { motionEnabled } from './motion.js?v=motion2';

const svgNS = 'http://www.w3.org/2000/svg';
const pose = (node, x, y, angle = 0, scale = 1) =>
  node.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')');

function shell(item) {
  const node = document.createElementNS(svgNS, 'g');
  node.style.color = item.color;
  for (const name of ['shell-top', 'shell-bottom']) {
    const part = document.createElementNS(svgNS, 'use');
    part.setAttribute('href', '#' + name);
    node.append(part);
  }
  return node;
}

export function makeMachine(root, { choose, award }) {
  const find = selector => root.querySelector(selector);
  const glass = find('.balls');
  const handle = find('.crank');
  const lever = find('.lever');
  const turn = find('.turn-once');
  const opening = find('.drop-ball');
  const arrow = find('.drop-arrow');
  const prize = find('.split-ball');
  const top = find('.top-half');
  const bottom = find('.lower-half');
  const sticker = find('.inside');
  let balls, pool, frame, winner, started, hit, dialStart;
  let held = null;
  let spin = 0;
  let previousTime = 0;
  let accumulator = 0;

  function moveKnob(degrees) {
    spin = degrees;
    lever.setAttribute('transform', 'rotate(' + degrees + ')');
  }

  function drawBalls() {
    for (const b of balls) pose(b.node, b.x, b.y, b.angle, .86);
  }

  function reset(eligible, label) {
    stop();
    pool = eligible;
    find('.turn-selection').textContent = label;
    turn.querySelector('span').textContent = t('Give it a spin!', '扭一个！');
    handle.disabled = false;
    moveKnob(-12);
    arrow.removeAttribute('visibility');
    prize.setAttribute('visibility', 'hidden');
    opening.replaceChildren();
    glass.replaceChildren();
    balls = seedBalls(pool);
    for (const b of balls) {
      b.node = shell(b.id);
      glass.append(b.node);
    }
    drawBalls();
  }

  function stop() {
    cancelAnimationFrame(frame);
    held = null;
    started = 0;
    winner = null;
  }

  function launch() {
    if (started) return finish();
    winner = choose(pool);
    if (!motionEnabled()) return finish();
    const slot = reserveCapsule(balls, winner);
    slot.node.style.color = winner.color;
    started = performance.now();
    previousTime = started;
    accumulator = 0;
    dialStart = spin;
    held = null;
    hit = false;
    handle.disabled = true;
    turn.querySelector('span').textContent = t('Open now', '直接打开');
    prize.style.color = winner.color;
    sticker.setAttribute('href', winner.stamp);
    opening.replaceChildren(shell(winner));
    opening.setAttribute('visibility', 'hidden');
    for (const b of balls) {
      b.vx = (Math.random() - .5) * 880;
      b.vy = -310 - Math.random() * 470;
      b.spin = Math.random() * 640 - 320;
    }
    frame = requestAnimationFrame(animate);
  }

  function finish() {
    const picked = winner;
    stop();
    if (picked) award(picked);
  }

  function animate(now) {
    if (!started) return;
    const elapsed = now - started;
    if (elapsed > 2430 || !motionEnabled()) return finish();
    const step = (from, duration) => clamp((elapsed - from) / duration, 0, 1);
    if (elapsed < 1570) {
      accumulator += clamp((now - previousTime) / 1000, 0, .06);
      previousTime = now;
      while (accumulator >= 1 / 120) {
        tickBalls(balls, 1 / 120, 35 * (1 - step(280, 640)));
        accumulator -= 1 / 120;
      }
      drawBalls();
    }
    moveKnob(dialStart + (348 - dialStart) * easeOut(step(0, 850)));
    if (elapsed >= 830 && !hit) {
      hit = true;
      const selected = balls.filter(ball => ball.id === winner).sort((a, b) => b.y - a.y)[0];
      selected.node.remove();
      balls.splice(balls.indexOf(selected), 1);
      arrow.setAttribute('visibility', 'hidden');
      opening.removeAttribute('visibility');
    }
    if (elapsed >= 830 && elapsed < 1450) {
      const drop = step(830, 315);
      const bounce = step(1145, 280);
      const y = 303 + 100 * drop ** 2 - 18 * Math.sin(Math.PI * bounce);
      pose(opening, 281, y, -48 + 70 * drop, .94);
    }
    if (elapsed >= 1450) {
      opening.setAttribute('visibility', 'hidden');
      prize.removeAttribute('visibility');
      const jump = step(1450, 490);
      const release = step(1900, 390);
      const height = 403 - 205 * easeOut(jump) - Math.sin(jump * Math.PI) * 54;
      pose(prize, 281 - 71 * smooth(jump), height, 22 + 338 * easeOut(jump), .94 + 1.31 * easeOut(jump));
      pose(top, -32 * release, -58 * release, -55 * release);
      pose(bottom, 24 * release, 51 * release, 32 * release);
      const reveal = step(1920, 350);
      pose(sticker, 0, -5 * reveal, 14 * (1 - reveal), 1.28 * easeOut(reveal) + .1 * Math.sin(reveal * 6.28));
    }
    frame = requestAnimationFrame(animate);
  }

  function bearing(event) {
    const r = handle.getBoundingClientRect();
    return Math.atan2(event.clientY - r.y - r.height / 2, event.clientX - r.x - r.width / 2);
  }

  handle.addEventListener('pointerdown', event => {
    if (held || started || event.button !== 0) return;
    held = { id: event.pointerId, angle: bearing(event), distance: 0 };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (!held || held.id !== event.pointerId) return;
    const angle = bearing(event);
    const diff = turnDelta(held.angle, angle) * 180 / Math.PI;
    held.angle = angle;
    held.distance += Math.abs(diff);
    moveKnob(clamp(spin + diff, -12, 132));
    if (spin >= 110) launch();
  });
  handle.addEventListener('pointerup', event => {
    if (!held || held.id !== event.pointerId) return;
    const tap = held.distance < 14;
    held = null;
    if (tap || spin > 36) launch();
    else moveKnob(-12);
  });
  handle.addEventListener('lostpointercapture', () => {
    if (!held) return;
    held = null;
    moveKnob(-12);
  });
  handle.addEventListener('click', event => { if (event.detail === 0 && !started) launch(); });
  turn.addEventListener('click', launch);
  return { reset, stop };
}
