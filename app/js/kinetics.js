export const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
export const easeOut = n => 1 - (1 - n) ** 3;
export const smooth = n => n * n * (3 - 2 * n);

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
