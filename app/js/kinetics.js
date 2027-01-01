// The glass chamber uses the same coordinates as the 420 × 504 cabinet drawing.
export const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
export const easeOut = n => 1 - (1 - n) ** 3;
export const smooth = n => n * n * (3 - 2 * n);
export const turnDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function nearestLetter(x, points) {
  return points.reduce((closest, point, i) =>
    Math.abs(point.x - x) < Math.abs(points[closest].x - x) ? i : closest, 0);
}

export function starArc(start, target) {
  const distance = Math.hypot(target.x - start.x, target.y - start.y);
  const peak = Math.max(10, Math.min(start.y, target.y) - distance * .32);
  return [start, { x: .48 * start.x + .52 * target.x, y: peak }, target];
}

export function pointOnArc([start, peak, end], t) {
  const u = 1 - t;
  return {
    x: u * u * start.x + 2 * u * t * peak.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * peak.y + t * t * end.y
  };
}

// Prefer a new souvenir, then avoid consecutive duplicates after a set is complete.
export function pickProject(pool, seen, previous, random = Math.random) {
  const fresh = pool.filter(id => !seen.has(id));
  const others = pool.filter(id => id !== previous);
  const candidates = fresh.length ? fresh : others.length ? others : pool;
  return candidates[Math.floor(random() * candidates.length)];
}

export const ballRadius = 32;

export function seedBalls(ids) {
  if (!ids.length) return [];
  return Array.from({ length: 12 }, (_, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    return {
      id: ids[i % ids.length],
      x: 101 + 67 * col + [0, 28, -7][row],
      y: 254 - row * 62 - (col % 2) * 2,
      vx: 0, vy: 0, angle: (i * 137.5 + 17) % 360 - 180, spin: 0
    };
  });
}

// Twelve visible shells represent a catalogue of any length.
export function reserveCapsule(balls, winner, random = Math.random) {
  const slot = balls.find(ball => ball.id === winner) || balls[Math.floor(random() * balls.length)];
  if (slot) slot.id = winner;
  return slot;
}

function walls(ball) {
  const { x, y } = ball;
  const half = 145 - 35 * (Math.max(0, Math.abs(y - 173) - 30) / 68) ** 2;
  if (x < 210 - half || x > 210 + half) {
    ball.x = clamp(x, 210 - half, 210 + half);
    ball.vx = (x < 210 ? 1 : -1) * Math.abs(ball.vx) * .68;
    ball.spin = ball.vx * .8;
  }
  if (y < 116 || y > 254) {
    ball.y = clamp(y, 116, 254);
    ball.vy = (y < 116 ? 1 : -1) * Math.abs(ball.vy) * .64;
    ball.vx *= .95;
    ball.spin = ball.spin * .85 + ball.vx * .28;
  }
}

function collide(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= 2 * ballRadius) return;
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const depth = ballRadius - distance / 2;
  a.x += depth * nx;
  a.y += depth * ny;
  b.x -= depth * nx;
  b.y -= depth * ny;
  const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (speed >= 0) return;
  const impulse = -.84 * speed;
  a.vx += impulse * nx;
  a.vy += impulse * ny;
  b.vx -= impulse * nx;
  b.vy -= impulse * ny;
  const friction = ((a.vx - b.vx) * ny - (a.vy - b.vy) * nx) * .22;
  a.spin = a.spin * .73 + friction;
  b.spin = b.spin * .73 + friction;
}

// Fixed time steps and two separation passes keep the stack stable at low frame rates.
export function tickBalls(balls, dt, churn = 0) {
  for (const ball of balls) {
    ball.vx += (180 - ball.y) * churn * dt;
    ball.vy += (1180 + (ball.x - 210) * churn) * dt;
    ball.vx = clamp(ball.vx * .996, -840, 840);
    ball.vy = clamp(ball.vy * .997, -840, 840);
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.angle += ball.spin * dt;
    ball.spin *= .99;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) collide(balls[i], balls[j]);
      walls(balls[i]);
    }
  }
}
