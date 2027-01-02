// All art is drawn in local album coordinates. The foreground stays transparent
// between plays so the real links and screenshots never need to move to canvas.
import { clamp, easeOut, smooth } from './kinetics.js?v=stamp1';

const ink = '#242040', cream = '#fff9df', gold = '#ffce42';
const tau = Math.PI * 2;
const unit = n => clamp(n, 0, 1);
const blend = (a, b, t) => a + (b - a) * t;
const ramp = (x, a, b) => smooth(unit((x - a) / (b - a)));

// Paper, shadow, highlights, signature ink. The key is the optional paper stage
// on the project link, so a new project can reuse a scene or use the star print.
const prints = new Map([
  ['sail',    ['#52d1ea', '#2775c1', '#b8fff5', '#ff6867']],
  ['deck',    ['#f37b91', '#a14280', '#ffd6ab', '#ffe475']],
  ['beat',    ['#5944b6', '#302669', '#a782fa', '#72f5db']],
  ['sun',     ['#ffbe4a', '#f58a4a', '#fff29a', '#ff7063']],
  ['eclipse', ['#634580', '#382558', '#a063b0', '#ff9182']],
  ['garden',  ['#85dfc7', '#328882', '#fff2b3', '#ff8096']],
  ['orbit',   ['#5548ac', '#2c275c', '#ad82e0', '#ffe85e']],
  ['airmail', ['#6ce1db', '#37a7c3', '#caffed', '#ff707d']]
]);
const midnight = ['#7153c1', '#392878', '#b993ff', '#ffce38'];
const shapes = {};
function path(d) { return shapes[d] ||= new Path2D(d); }
function paint(c, shape, fill, outline = ink, width = 3) {
  if (fill) { c.fillStyle = fill; c.fill(shape); }
  if (outline && width) { c.lineWidth = width; c.strokeStyle = outline; c.stroke(shape); }
}
function circle(c, x, y, r, fill, line = null, width = 3) {
  c.beginPath(); c.arc(x, y, r, 0, tau);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
}
function at(c, x, y, size, angle, draw) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size); draw(); c.restore();
}
function burst(x, y, r, n, inner, turn = 0) {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const angle = turn + i * Math.PI / n;
    const d = i % 2 ? inner * r : r * (1 + Math.sin(i * 9) * .07);
    p.lineTo(x + Math.cos(angle) * d, y + Math.sin(angle) * d);
  }
  p.closePath();
  return p;
}
function glint(c, x, y, s, color = cream, turn = 0) {
  at(c, x, y, s / 20, turn, () =>
    paint(c, path('M0 -24 Q3 -3 18 0 Q3 3 0 24 Q-3 3 -18 0 Q-3 -3 0 -24Z'), color, null));
}
function puff(c, x, y, s, fill) {
  at(c, x, y, s, 0, () => {
    paint(c, path('M-88 18 Q-98 2 -71 0 Q-62 -35 -34 -19 C-21 -65 34 -55 36 -18 Q67 -29 69 4 Q99 5 84 18 Z'), fill, ink, 2.5);
    paint(c, path('M-44 28 H47 M60 28 H79'), null, cream, 6);
  });
}

// Each print has a moving silhouette and its own scattering pieces.
function motif(c, theme, n, t) {
  switch (theme) {
    case 'sail':
      if (n % 3) {
        circle(c, 0, 0, 16, '#77e4fa', ink);
        paint(c, path('M-10 -3Q-8 -10 -2 -10'), null, cream, 4);
      } else {
        paint(c, path('M-31 7Q-16 -13 0 1Q16 -13 31 7Q13 -3 0 15Q-13 -3 -31 7Z'), cream);
      }
      break;
    case 'deck':
      if (n % 2) {
        paint(c, path('M0 22C-6 13 -30 1 -20 -14Q-10 -27 0 -11Q12 -28 21 -13C30 2 6 15 0 22Z'), '#ff6687');
        paint(c, path('M-14 -6Q-14 -12 -9 -12'), null, cream);
      } else paint(c, path('M0 -26L18 0 0 26 -18 0Z'), n % 4 ? '#a2f6ea' : gold);
      break;
    case 'beat':
      if (n % 2) paint(c, path('M-5 -24L16 -24 4 -4 19 -6 -14 29 -6 5 -20 7Z'), gold);
      else paint(c, path('M-8 -17L23 -25V6C23 21 1 21 4 10Q5 3 15 4V-10L0 -7V15C0 30 -22 30 -19 17Q-18 11 -8 11Z'), n % 4 ? '#75ffd5' : '#ff87c1');
      break;
    case 'sun':
      paint(c, burst(0, 0, 24, 10, .61, t * .002), gold, ink, 2);
      circle(c, 0, 0, 10, '#ff9268', ink, 2);
      break;
    case 'eclipse': {
      const wing = 1 + .55 * Math.sin(t * .027 + n);
      c.scale(1, wing);
      paint(c, path('M0 -6Q-18 -22 -41 -15Q-29 -7 -33 2Q-19 -4 -17 9Q-5 7 0 19Q5 7 17 9Q19 -4 33 2Q29 -7 41 -15Q18 -22 0 -6Z'), '#302042', '#dd9df7', 2.5);
      circle(c, -4, 0, 2.2, '#ff9062'); circle(c, 4, 0, 2.2, '#ff9062');
      break;
    }
    case 'garden':
      paint(c, path('M4 20Q-24 1 -11 -23L0 -17 7 -25Q26 -4 4 20Z'), n % 2 ? '#ffc4cd' : '#ff86aa', '#8d3f66', 2.2);
      paint(c, path('M4 17L2 -3'), null, '#ffe5ee', 3);
      break;
    case 'airmail':
      if (n % 2) {
        paint(c, path('M-23 -14H23V15H-23Z'), cream);
        paint(c, path('M-23 -14L0 4 23 -14Z'), '#ff8a94');
        circle(c, 0, 3, 4, gold, ink, 2);
      } else {
        paint(c, path('M-30 -21L32 0 4 10 -4 25 -11 6Z'), cream);
        paint(c, path('M-30 -21L4 10 -4 25 -10 7Z'), '#86abff');
      }
      break;
    default:
      paint(c, burst(0, 0, 23, 5, .53, -Math.PI / 2), n % 2 ? gold : '#ff95b8');
      paint(c, path('M-9 0L-2 -4 0 -9'), null, cream, 2.5);
  }
}

function horizon(c, theme, w, h, time, colors) {
  const [base, dark, light, pop] = colors;
  const s = h / 346;
  const t = time / 660;
  // v is the width of the inked panel, measured in illustration units.
  const v = w / s;
  c.save(); c.scale(s, s);
  switch (theme) {
    case 'sail':
    case 'airmail': {
      const sea = theme === 'sail';
      for (let i = 0; i < 4; i++) {
        const x = ((i * .32 + t * .07) % 1.35 - .1) * v;
        puff(c, x, 62 + (i % 2) * 91, .67 + i * .09, cream);
      }
      if (!sea) {
        c.setLineDash([4, 10]);
        c.strokeStyle = ink; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 276); c.bezierCurveTo(v * .5, 123, v * .2, 410, v, 162); c.stroke();
        c.setLineDash([]);
        at(c, v * (1.09 - t * .72), 237 - 105 * Math.sin(t * 3), 2.55, -.05 + .3 * Math.cos(t * 3), () => motif(c, theme, 2, time));
        break;
      }
      circle(c, v * .81, 208, 91, gold, cream, 8);
      for (let j = 0; j < 3; j++) {
        const y = 234 + j * 48;
        const first = -159 + ((t * (77 + j * 23)) % 150);
        const water = new Path2D(); water.moveTo(first, 365); water.lineTo(first, y);
        for (let x = first; x < v; x += 150) {
          water.bezierCurveTo(x + 93, y + 25, x + 80, y - 64, x + 149, y - 57);
          water.quadraticCurveTo(x + 112, y - 28, x + 150, y);
        }
        water.lineTo(v + 165, 380); water.closePath();
        paint(c, water, [dark,base,dark][j], ink, 12);
        paint(c, water, null, cream, 7);
      }
      break;
    }
    case 'deck':
      for (let i = 0; i < 13; i++) {
        const a = i * tau / 13 + t * .6;
        at(c, v / 2 + v * .46 * Math.cos(a), 175 + 152 * Math.sin(a), 1, a + 1.25, () => {
          const face = new Path2D(); face.roundRect(-41, -55, 82, 110, 9);
          paint(c, face, i % 2 ? '#fff6dd' : '#a99aff', ink, 4);
          motif(c, theme, i, time);
        });
      }
      break;
    case 'beat':
      for (let x = 0; x < v; x += 25) {
        const level = 3 + Math.round((.5 + .5 * Math.sin(t * 15 + x * .027)) * 8);
        for (let i = 0; i < level; i++) {
          c.fillStyle = i > 8 ? '#ff7eab' : i > 5 ? gold : pop;
          c.fillRect(x, 348 - i * 16, 18, 11);
        }
      }
      for (let x = -230 + (t * 108) % 216; x < v; x += 216) {
        at(c, x, 143, 1, 0, () => {
          const wave = path('M0 0H56L70 -43L100 52L125 -91L153 21L169 0H217');
          paint(c, wave, null, ink, 16); paint(c, wave, null, '#ff92bc', 9);
        });
      }
      break;
    case 'sun':
      at(c, v * .24, 329 - 177 * easeOut(unit(t)), 1, -.25, () => {
        paint(c, burst(0,0,147,16,.6,t * .55), gold, ink, 4);
        circle(c, 0, 0, 82, gold, ink, 5);
        paint(c, path('M-58 -7Q-42 -24 -29 -7M22 -7Q42 -24 56 -7M-15 11Q-4 29 12 11'), null, ink, 7);
        paint(c, path('M-57 14H-42M34 14H51'), null, pop, 13);
      });
      for (let i = 0; i < v / 125 + 1; i++) puff(c, i * 125, 305 + Math.sin(t * 4 + i) * 29, 1.56, cream);
      break;
    case 'eclipse':
      circle(c, v * .8, 137, 112, '#ffa979', cream, 5);
      circle(c, v * .8 - 37, 102, 103, dark, ink, 5);
      for (let i = 0; i < 8; i++) {
        at(c, ((i * .14 + t * .19) % 1) * v, 74 + i * 26 + 29 * Math.sin(t * 5 + i), .8 + i % 3 * .6,
          Math.sin(i + t) * .4, () => motif(c, theme, i, time));
      }
      break;
    case 'garden':
      circle(c, v * .71, 155, 101, '#ff785f', cream, 6);
      for (let i = 0; i < v / 233 + 1; i++) {
        at(c, i * 233, 241 - (i % 2) * 38 + Math.max(0, 105 - t * 186), 1, -.05, () => {
          paint(c, path('M-81 44H81V170H-81Z'), '#fda069', ink, 5);
          for (const x of [-67, -39, 39, 67]) { c.fillStyle = '#9a3a38'; c.fillRect(x, 44, 10, 129); }
          paint(c, path('M-121 11Q-56 28 0 -31Q52 26 121 11L84 49H-84Z'), '#335775', ink, 5);
          paint(c, path('M-102 25Q-34 34 0 -13Q34 34 102 25'), null, '#83c8be', 5);
          paint(c, path('M0 -31V-45M-121 13V-4M121 13V-4'), null, ink, 5);
        });
      }
      break;
    default:
      at(c, v * .77, 146, 1, -.55 + t * .25, () => {
        circle(c, 0, 0, 81, '#bda0ff', ink, 5);
        paint(c, path('M-52 -21Q-33 -57 3 -58'), null, '#fbe1ff', 9);
        paint(c, path('M-90 -22C-260 48 246 33 89 -22C347 62 -332 75 -90 -22Z'), gold, ink, 4);
      });
      for (let i = 0; i < 14; i++) {
        const x = (1 - ((i * .29 + .59 * t) % 1)) * v;
        const y = 24 + (i * 87 + t * 174) % 294;
        at(c, x, y, .65 + i % 4 * .22, -.49, () => {
          paint(c, path('M0 -5L108 0 0 5Z'), i % 2 ? '#ff85bd' : '#97f7ed', null);
          glint(c, 0, 0, 16, gold, .38);
        });
      }
  }
  c.restore();
}
// A comic panel sweeps in diagonally. After impact a star-shaped hole reveals
// the live album underneath, without taking a snapshot of the page.
function panel(view, print, t, amount, focus, reveal = 0) {
  const { c, width, left, h, w } = view;
  const colors = prints.get(print) || midnight;
  const [base, dark, light] = colors;
  c.save();
  if (reveal > 0) {
    const mask = burst(focus.x, focus.y, Math.hypot(width, h) * reveal * 1.45, 21, .54, .23);
    mask.rect(left - 2, -h, width + 4, h * 4);
    c.clip(mask, 'evenodd');
  }
  c.translate(left, 0);
  if (amount < 1) {
    const sweep = new Path2D();
    const u = (width + h * .7) * amount;
    sweep.moveTo(0, -h); sweep.lineTo(u + h * .1, -h);
    sweep.lineTo(u - h * .8, h * 2); sweep.lineTo(0, h * 2); sweep.closePath();
    c.clip(sweep);
  }
  const pol = new Path2D();
  pol.moveTo(-10, .036 * h); pol.lineTo(width + 10, -.064 * h);
  pol.lineTo(width + 10, .977 * h); pol.lineTo(-10, 1.09 * h); pol.closePath();
  paint(c, pol, base, ink, 18); paint(c, pol, null, cream, 11); paint(c, pol, null, ink, 4);
  c.clip(pol);
  const center = focus.x - left;
  const radius = Math.hypot(width, h);
  c.save(); c.translate(center, focus.y);
  c.rotate(t * .00016);
  for (let j = 0; j < 42; j++) {
    c.rotate(tau / 42); c.beginPath();
    c.moveTo(h * .055, 0); c.lineTo(radius, -radius * .023);
    c.lineTo(radius, radius * .066); c.closePath();
    c.fillStyle = j % 3 ? light + '47' : dark + '40'; c.fill();
  }
  c.restore();
  c.fillStyle = dark + '55';
  c.beginPath();
  const dot = Math.max(10, h / 30);
  for (let j = -2; j < h / dot + 4; j++) {
    const r = (.07 + Math.abs(j * dot / h - .5) * .41) * dot;
    for (let x = j % 2 * dot / 2; x < width; x += dot) {
      c.moveTo(x + r, j * dot); c.arc(x, j * dot, r, 0, tau);
    }
  }
  c.fill();
  horizon(c, print, width, h, t, colors);
  // Tapered speed lines follow the cut-in rather than flashing the screen.
  for (let i = 0; i < 26; i++) {
    const x = i % 2 ? 0 : width;
    const y = (i * 13.78 % 25) * h / 24;
    const k = .12 + ((i * .81 + t / 350) % 1) * .22;
    c.fillStyle = i % 3 ? '#fffcec' : ink;
    c.beginPath(); c.moveTo(x, y - h * .008); c.lineTo(blend(x, center, k), blend(y, focus.y, k));
    c.lineTo(x, y + h * .007); c.fill();
  }
  c.translate(-left, 0);
  for (let i = 0; i < 11; i++) {
    const angle = i * tau / 11 + t / 1300;
    const x = w / 2 + (.32 + i % 4 * .07) * w * Math.cos(angle);
    const y = h * (.5 + .42 * Math.sin(angle));
    glint(c, x, y, h * (.036 + .018 * Math.sin(i + t * .015)), cream, angle);
  }
  c.restore();
}

function drawToken(c, item, center, radius, angle) {
  const token = item.thumb.querySelector('.hand-seal');
  if (!token?.naturalWidth) return;
  at(c, center.x, center.y, radius, angle, () => {
    const aspect = token.naturalWidth / token.naturalHeight;
    const dx = Math.min(1, aspect), dy = Math.min(1, 1 / aspect);
    c.drawImage(token, -dx, -dy, 2 * dx, 2 * dy);
  });
}

function splitPanel(view, leftItem, leftFocus, right, elapsed, amount, reveal) {
  const { c, w, h, width, left } = view;
  const middle = w / 2;
  const seam = [[.56, -.02], [.481, .334], [.531, .325], [.468, .65], [.509, .633], [.445, 1.04]];
  const trace = p => { for (const [x, y] of seam) p.lineTo(w * x, h * y); };
  for (const [item, center, edge] of [[leftItem, leftFocus, left], [right.item, right.focus, left + width]]) {
    const mask = new Path2D();
    trace(mask); mask.lineTo(edge, h * 1.12); mask.lineTo(edge, -h * .1); mask.closePath();
    c.save(); c.clip(mask);
    panel(view, item.card.dataset.scene, elapsed, amount, center, reveal);
    c.restore();
  }
  if (reveal < .33 && amount > .57) {
    c.save();
    c.globalAlpha = 1 - ramp(reveal, 0, .33);
    const slash = new Path2D();
    trace(slash); paint(c, slash, null, ink, 12); paint(c, slash, null, cream, 7);
    const r = Math.min(w * .095, h * .15) * easeOut(unit((elapsed - 110) / 160));
    at(c, middle, h * (view.mobile ? .15 : .43), r / 50, -.17, () => {
      paint(c, burst(0, 0, 54, 11, .68), gold, ink, 4.5);
      const cross = path('M-13 -16L13 16M-13 16L13 -16');
      paint(c, cross, null, ink, 18); paint(c, cross, null, '#fe675f', 10);
    });
    c.restore();
  }
}

function lettering(view, item, t, phase, side) {
  const { c, w, h, mobile } = view;
  const x = side?.x ?? w * (mobile ? .5 : .711);
  const y = h * (side ? .819 : mobile ? .845 : .63);
  const area = w * (side ? .42 : mobile ? .93 : .49);
  const scale = easeOut(unit((phase - .14) / .32));
  if (!scale) return;
  const lines = [item.title];
  if (item.title.length > (side ? 10 : mobile ? 16 : 12)) {
    const spaces = [...item.title.matchAll(/ /g)].map(m => m.index);
    spaces.sort((a, b) => Math.abs(a - item.title.length / 2) - Math.abs(b - item.title.length / 2));
    if (spaces.length) lines.splice(0, 1, item.title.slice(0, spaces[0]), item.title.slice(spaces[0] + 1));
  }
  c.save();
  c.translate(x, y + (1 - scale) * .29 * h);
  c.rotate(-.092 + .015 * Math.sin(t / 58));
  c.scale(scale, scale);
  c.font = '100px "Lilita One", Fredoka, sans-serif';
  const size = Math.min(h * (side ? .128 : mobile ? .097 : .192), area * 100 / Math.max(1, ...lines.map(line => c.measureText(line).width)));
  c.font = size + 'px "Lilita One", Fredoka, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.strokeStyle = ink; c.lineWidth = size * .151;
  for (let i = 0; i < lines.length; i++) {
    const pos = (i - (lines.length - 1) / 2) * size;
    c.strokeText(lines[i], 1, pos + size * .09);
    c.strokeText(lines[i], 0, pos);
    c.fillStyle = i ? gold : cream;
    c.fillText(lines[i], 0, pos);
  }
  c.restore();
  if (side || mobile) return;
  const r = Math.min(h * .158, w * .14) * scale;
  const badge = { x, y: h * .217 };
  paint(c, burst(badge.x, badge.y, r * 1.14, 13, .67, t / 1600), gold, ink, 2.7);
  drawToken(c, item, badge, r, Math.sin(t / 93) * .25);
}

// A paper wing unfolds from each side of the airborne card. The two
// outer wings of a linked cast share the lightning seam as their hinge.
function spreadWings(view, focus, span, phase, charged, right) {
  const { c, mobile } = view;
  const rise = easeOut(unit((phase - .32) / .21));
  const fold = ramp(phase, .8, .99);
  const open = rise * (1 - fold);
  if (!open) return;
  const pen = charged ? gold : '#ff87b5';
  const twist = ramp(phase, .52, .75);
  const size = span / 200;
  for (const direction of [-1, 1]) {
    const pivot = direction === 1 && right ? right.focus : focus;
    c.save();
    c.translate(pivot.x, pivot.y);
    c.scale(direction * size, size);
    c.translate(73, 14);
    c.rotate(.98 - open * 1.32 + twist * .28);
    c.scale(open * (mobile ? .8 : 1), open);
    const shape = path('M-36 64Q-30 -5 18 -33C54 -57 97 -36 174 -100Q193 -115 188 -91Q184 -44 146 -21L173 -27Q162 13 111 25L143 26Q120 56 65 58Q56 76 10 82Z');
    c.save();
    c.translate(0, 9);
    paint(c, shape, pen, ink, 8);
    c.restore();
    paint(c, shape, cream, ink, 6);
    paint(c, path('M20 35Q42 -5 91 -10M12 61Q38 30 80 28M92 -32Q141 -43 163 -65'), null, '#d9b7f7', 8);
    paint(c, burst(61, -26, 24, 4, .38, .17), gold, ink, 4);
    paint(c, burst(125, 9, 13, 4, .38, -.21), pen, ink, 3);
    c.restore();
  }
}

function impactLines(view, point, span, phase, color) {
  const { c } = view;
  const grow = unit((phase - .4) / .25);
  const fade = 1 - ramp(phase, .67, .93);
  if (!grow || !fade) return;
  c.save();
  c.translate(point.x, point.y);
  c.scale(span, span);
  c.rotate(phase * .39);
  c.globalAlpha = fade;
  // The thin white ring rushes ahead of the ink and confetti.
  const r = easeOut(grow);
  circle(c, 0, 0, r * .88, null, cream, (1 - grow) * .08 + .004);
  c.setLineDash([.13, .049]);
  circle(c, 0, 0, r * .737, null, color, .023);
  c.setLineDash([]);
  for (let i = 0; i < 14; i++) {
    c.rotate(tau / 14);
    const d = (.79 + .23 * Math.cos(i * 7)) * r;
    paint(c, burst(0, -d, .034 + i % 3 * .021, i % 2 ? 4 : 5, .4, phase * 3), i % 3 ? gold : cream, ink, .013);
  }
  c.restore();
}

function shower(view, item, target, elapsed, power) {
  const { c, h, w } = view;
  const theme = item.card.dataset.scene;
  const colors = prints.get(theme) || midnight;
  const duration = 720 + power * 370;
  const life = unit(elapsed / duration);
  const extent = Math.min(w * .56, h * .84);
  if (life < .46) {
    const a = life / .46;
    c.save(); c.globalAlpha = 1 - a;
    circle(c, target.x, target.y, extent * easeOut(a), null, cream, 21 * (1 - a));
    circle(c, target.x, target.y, extent * easeOut(a) * .92, null, gold, 9 * (1 - a));
    c.restore();
  }
  const count = Math.round((view.mobile ? 12 : 19) + 11 * power);
  for (let i = 0; i < count; i++) {
    const age = unit((life - (i % 5) * .022) / (.71 + i % 4 * .047));
    if (!age || age === 1) continue;
    const a = i * 2.4 - .8;
    const energy = (.83 + .21 * Math.sin(i * 11) + .22 * power) * easeOut(age);
    const x = target.x + Math.cos(a) * extent * energy * 1.12;
    const y = target.y + (Math.sin(a) - .4) * extent * energy * .63 + extent * .58 * age ** 2;
    const size = (1 - ramp(age, .5, 1)) * (.55 + .56 * power + .3 * Math.cos(i)) * clamp(h / 397, .6, 1.33);
    c.save(); c.globalAlpha = 1 - ramp(age, .54, .98);
    if (i % 3 === 0) glint(c, x, y, 26 * size, i % 2 ? cream : gold, age * 1.5);
    else if (i % 3 === 1) {
      at(c, x, y, size, a + age * 5, () => { c.fillStyle = colors[i % 4]; c.fillRect(-6, -11, 12, 22); });
    } else {
      const steady = theme === 'eclipse' || theme === 'sail';
      at(c, x, y, size, steady ? .35 * Math.sin(a + age) : a * .3 + age * Math.sign(Math.sin(i)) * 3,
        () => motif(c, theme, i, elapsed));
    }
    c.restore();
  }
}

function chargeCircle(view, target, card, item, elapsed, power, companion) {
  const { c, w, h, width, left, mobile } = view;
  const r = Math.min(w * (mobile ? .235 : .284), h * .4) * (.67 + .33 * power) * (1 + Math.sin(elapsed / 140) * .025);
  c.save();
  const shade = c.createLinearGradient(0, -30, 0, h + 40);
  shade.addColorStop(0, '#3c217400'); shade.addColorStop(.31, '#3c21747f');
  shade.addColorStop(.73, '#4d2e8780'); shade.addColorStop(1, '#3c217400');
  c.fillStyle = shade; c.fillRect(left, -30, width, h + 70);
  const end = power > .98 ? gold : '#ffeab5';
  const theta = elapsed * .0015;
  c.translate(target.x, target.y);
  c.rotate(theta);
  circle(c, 0, 0, r, '#372279ca', ink, 8);
  circle(c, 0, 0, r, null, end, 4);
  circle(c, 0, 0, r * .86, null, cream, 2);
  c.setLineDash([r * .27, r * .071]);
  circle(c, 0, 0, r * 1.095, null, cream, 3.5);
  c.setLineDash([]);
  paint(c, burst(0, 0, r * .87, 8, .53, -theta * 2.6), '#7851bb', end, 2);
  for (let j = 0; j < 8; j++) {
    c.rotate(tau / 8);
    paint(c, burst(0, -r, r * .145, 4, .45, Math.PI / 2), j % 2 ? '#ff87b0' : gold, ink, 2);
  }
  c.restore();
  const dx = target.x - card.x, dy = target.y - card.y;
  const cx = (card.x + target.x) / 2 + Math.sign(dx || 1) * h * .16;
  const cy = Math.min(card.y, target.y) - Math.min(mobile ? 66 : 144, Math.abs(dx) * .34 + h * .11);
  const route = new Path2D();
  route.moveTo(card.x, card.y); route.quadraticCurveTo(cx, cy, target.x, target.y);
  paint(c, route, null, ink, 9 + power * 6);
  paint(c, route, null, end, 5 + power * 5);
  c.save(); c.setLineDash([9, 24]); c.lineDashOffset = -elapsed * .19;
  paint(c, route, null, cream, 3 + power * 2);
  c.restore();
  for (let i = 0; i < 12; i++) {
    const p = (elapsed * .0014 + i / 12) % 1;
    const u = 1 - p;
    const x = u * u * card.x + 2 * u * p * cx + p * p * target.x;
    const y = u * u * card.y + 2 * u * p * cy + p * p * target.y;
    const s = Math.sin(p * Math.PI);
    glint(c, x, y + s * Math.cos(i * 14) * 22, (7 + power * 10) * s, i % 2 ? cream : gold, i + theta);
  }
  if (companion) {
    drawToken(c, item, { x: target.x - r * .36, y: target.y + 3 }, r * .41, -.28);
    drawToken(c, companion, { x: target.x + r * .36, y: target.y - 4 }, r * .41, .22);
  } else drawToken(c, item, target, r * .52, Math.sin(elapsed * .003) * .16);
  if (power > .94) for (let i = 0; i < 9; i++) {
    const a = i * tau / 9 - theta * .65;
    const radius = r * (1.29 + .14 * Math.cos(theta * 4 + i));
    glint(c, target.x + radius * Math.cos(a), target.y + radius * Math.sin(a), r * .11, i % 2 ? cream : gold, a);
  }
}

// One bounded animation loop serves the hand and the reveal.
// Cancel it synchronously on the next play, route change or motion preference.
export function createStage(field) {
  const layer = field.querySelector('.cast-stage');
  const canvas = document.createElement('canvas');
  canvas.className = 'cast-screen';
  const c = canvas.getContext('2d');
  let pending;
  function stop() {
    cancelAnimationFrame(pending);
    canvas.remove();
  }
  function run(draw, duration = Infinity) {
    stop();
    if (!c || !field.offsetWidth) return;
    const w = field.clientWidth, width = document.documentElement.clientWidth;
    const h = field.querySelector('.project-grid').offsetHeight;
    if (!width || !h) return;
    const margin = Math.round(h * .27);
    const height = h + margin * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2400000 / (width * height)));
    canvas.width = Math.ceil(width * dpr); canvas.height = Math.ceil(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    canvas.style.top = -margin + 'px';
    layer.append(canvas);
    const left = (w - width) / 2;
    const view = { c, w, h, left, width, mobile: matchMedia('(max-width: 623px)').matches };
    c.scale(dpr, dpr); c.translate(-left, margin);
    c.lineJoin = c.lineCap = 'round';
    const start = performance.now();
    function frame(now) {
      const t = Math.max(0, now - start);
      if (t >= duration || !canvas.isConnected) { stop(); return; }
      c.clearRect(left - 1, -margin - 1, width + 2, height + 2);
      draw(view, t);
      pending = requestAnimationFrame(frame);
    }
    frame(start);
  }
  return {
    stop,
    aim(item, target, state) {
      run((view, t) => chargeCircle(view, target, state.point, item, t, state.power, state.partner));
    },
    reveal(item, focus, target, impact, power, right, width) {
      const charged = !right && power >= .98;
      run((view, t) => {
        const hit = t - impact;
        if (hit < 310) {
          const reveal = easeOut(unit(hit / 310));
          const amount = easeOut(unit(t / 116));
          if (right) splitPanel(view, item, focus, right, t, amount, reveal);
          else panel(view, item.card.dataset.scene, t, amount, focus, reveal);
          if (hit < 0) {
            const phase = t / impact;
            impactLines(view, focus, width, phase, item.color);
            if (right) impactLines(view, right.focus, width, phase, right.item.color);
            spreadWings(view, focus, width, phase, charged, right);
          }
          if (hit < 75) {
            c.globalAlpha = 1 - ramp(hit, -30, 75);
            lettering(view, item, t, t / impact, right ? focus : undefined);
            if (right) lettering(view, right.item, t, t / impact, right.focus);
            c.globalAlpha = 1;
          }
        }
        if (hit >= 0) {
          shower(view, item, target, hit, right ? .48 : power);
          if (right) shower(view, right.item, right.target, hit, .48);
        }
      }, impact + 720 + power * 370);
    }
  };
}
