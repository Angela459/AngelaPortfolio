import { motionEnabled } from './motion.js?v=motion2';
import { clamp } from './kinetics.js?v=tome1';
import { preference, t } from './i18n.js?v=pop1';

const scenes = {
  day: ['#61d2fc', '#dbfbec', '#fff1ac', '#5686dc', '#a0cafe', '#1bbec6', '#3c73c9', '#85efde', '#ff9535'],
  dusk: ['#ff809d', '#ffba86', '#ffed9f', '#85529a', '#c888c6', '#df7491', '#7a5799', '#ffc687', '#ffed8b'],
  night: ['#2c2867', '#5857b3', '#ce9ced', '#403e8c', '#756eca', '#4864b8', '#292960', '#a9c7ff', '#fff39d'],
  aurora: ['#192752', '#26689a', '#a7f8c5', '#234585', '#4d98b7', '#2898ab', '#253465', '#7befbe', '#fff6a7']
};
const width = 1200;
const height = 800;
const paper = '#fff9e7';
const ink = '#282443';
const isNight = scene => scene === 'night' || scene === 'aurora';
const draftKey = 'Snowelle.postcard.v1';
const placements = [[278, 462], [912, 271], [625, 530], [906, 510], [546, 239], [187, 254],
  [110, 555], [488, 485], [756, 320], [1090, 312], [487, 126], [112, 295], [843, 117], [1098, 580]];

// The landscape is painted once per paper choice. Dragging only redraws the sticker layers.
export function paintScene(ctx, scene) {
  const [high, mid, low, mountain, shade, water, deep, foam, sun] = scenes[scene];
  const night = isNight(scene);
  const cloud = night ? (scene === 'night' ? '#c2b6ff' : '#85e2dc') : paper;
  const snow = night ? '#c9e4ff' : paper;
  const path = (d, color, stroke, weight) => {
    const p = new Path2D(d);
    if (color) { ctx.fillStyle = color; ctx.fill(p); }
    if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(p); }
  };
  const dot = (x, y, r, color) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const star = (x, y, size, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    path('M0-1Q.12-.12 .96 0Q.12 .12 0 1Q-.12 .12-.96 0Q-.12-.12 0-1Z', color);
    ctx.restore();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  box(0, 0, width, height, paper);
  ctx.beginPath();
  ctx.rect(26, 26, 1148, 645);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 28, 0, 470);
  sky.addColorStop(0, high);
  sky.addColorStop(.65, mid);
  sky.addColorStop(1, low);
  box(24, 22, 1152, 489, sky);
  if (scene === 'aurora') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 238; i++) {
      const x = 8 + i * 5;
      const y = 234 + Math.sin(i / 29) * 68 - .2 * i + 16 * Math.cos(i / 11);
      const h = 135 + Math.cos(i / 5) * 26 + 66 * Math.sin(i / 16);
      const beam = ctx.createLinearGradient(x + 27, y - h, x, y + 40);
      beam.addColorStop(0, '#e395ff00');
      beam.addColorStop(.53, '#cf8cff66');
      beam.addColorStop(.83, '#5dfab7c0');
      beam.addColorStop(1, '#58eeeb00');
      ctx.beginPath();
      ctx.moveTo(x + 45, y - h - 23);
      ctx.lineTo(x, y + 43);
      ctx.strokeStyle = beam;
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();
  }
  if (night) {
    for (let i = 0; i < 91; i++) {
      const x = 32 + (i * 537.63) % 1135;
      const y = 31 + (i * i * 3.71) % 380;
      if (i % 6) dot(x, y, 1.5 + i % 2, paper);
      else star(x, y, 8 + i % 13, sun);
    }
    path('M871 90C777 73 753 218 852 237C892 245 938 216 943 173C867 219 810 136 871 90Z', sun);
    path('M555 127 700 62 563 140Z', paper);
    star(563, 132, 24, sun);
  } else {
    const x = scene === 'day' ? 756 : 797;
    const y = scene === 'day' ? 218 : 339;
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 24; i++) {
      path('M-4 126 4 126 27 515-27 515Z', '#fff5b536');
      ctx.rotate(Math.PI / 12);
    }
    dot(0, 0, 107, sun);
    ctx.restore();
    path('M402 213Q416 207 426 224Q433 204 455 204M454 169Q465 166 473 180Q482 166 494 167', null, ink, 5);
  }

  // Rounded cloud banks, a distant island, the peak and its snowy ridges.
  path('M-20 327Q20 292 101 295C101 231 210 226 213 290C271 266 302 298 305 330Q360 330 377 359H-20ZM818 383Q840 332 897 350Q905 284 980 300Q1024 208 1125 288L1230 276V385Z', cloud);
  path('M154 433C327 390 428 353 526 245L617 245C721 366 869 396 1032 453L1014 487H185Z', shade);
  path('M582 255Q620 348 737 407L610 357Q654 411 736 448L540 372 579 466 275 464 505 356 421 381 539 279Z', mountain);
  path('M411 339Q475 304 526 245Q551 236 570 246Q598 241 617 245Q671 309 738 339L643 312 671 350 604 313 619 342 564 310 532 352 531 318 474 350 489 319Z', snow);
  path('M0 416Q102 335 194 407Q277 371 353 417Q484 401 541 474H0ZM739 455Q837 377 904 424Q986 381 1094 387L1210 361V498H769Z', mountain);
  path('M46 359H179M199 359H281M968 375H1251M942 375H925M359 389H487M666 278H768M799 278H821', null, cloud, 9);
  box(25, 456, 1155, 220, water);
  box(25, 456, 1155, 7, foam);
  for (let i = 0; i < 45; i++) {
    const x = (i * 371) % 1197;
    const y = 474 + (i * i * 17) % 198;
    const w = 23 + (i * 157) % 114;
    box(x, y, w, 3 + i % 4, i % 3 ? foam : low);
  }
  path('M0 582C175 461 277 648 483 563S762 602 889 583S1143 541 1230 622V790H0Z', deep);
  path('M-7 650Q123 548 297 610T610 622Q693 592 795 607Q947 627 1032 577L1204 643V750H0Z', water);
  path('M35 622Q152 566 286 615T585 618M433 559L510 538M545 533H583M620 631Q689 608 737 618M89 652Q155 617 248 648', null, foam, 7);

  // A striped lighthouse with a little red pennant.
  path('M708 680Q791 564 932 585Q994 533 1054 540L1180 504V700Z', mountain);
  path('M839 689Q938 582 1053 613Q1137 554 1224 578V709Z', deep);
  path('M1038 526 1060 399H1105L1127 526Z', paper, ink, 6);
  path('M1058 427H1107L1111 453H1054ZM1049 481H1116L1121 509H1044Z', '#fb5c5e');
  path('M1061 401V363H1106V401Z', '#ffce62', ink, 6);
  path('M1083 339V305M1047 401H1119M1084 378V396', null, ink, 7);
  path('M1045 364 1083 334 1121 364ZM1084 301 1130 314 1084 326Z', '#ff615d', ink, 6);
  path('M1080 471V480M1080 519V528M1020 528H1137', null, ink, 9);
  if (night) path('M1056 371 735 328 735 417 1056 391Z', '#fffb9b61');
  path('M1180 520Q1065 499 955 582Q1077 562 1190 592Z', foam);
  for (const [x, y, r] of [[440, 524, 22], [493, 494, 11], [745, 478, 17], [371, 620, 18], [858, 568, 16], [108, 491, 20]]) {
    star(x, y, r, paper);
  }

  // Hand-stamped masthead and a perforated star stamp.
  ctx.save();
  ctx.translate(69, 165);
  ctx.rotate(-.096);
  ctx.font = '108px "Lilita One", "Arial Rounded MT Bold", sans-serif';
  ctx.lineWidth = 13;
  ctx.strokeStyle = ink;
  ctx.strokeText('Snowelle', 1, 5);
  ctx.fillStyle = ink;
  ctx.fillText('Snowelle', 1, 5);
  ctx.strokeStyle = paper;
  ctx.lineWidth = 7;
  ctx.strokeText('Snowelle', 0, 0);
  ctx.fillStyle = paper;
  ctx.fillText('Snowelle', 0, 0);
  ctx.restore();
  ctx.translate(1060, 136);
  ctx.rotate(.12);
  box(-71, -82, 142, 164, paper);
  for (let i = -60; i <= 60; i += 20) {
    dot(i, -82, 7, paper);
    dot(i, 82, 7, paper);
    dot(-71, i, 7, paper);
    dot(71, i, 7, paper);
  }
  box(-59, -70, 118, 140, night ? '#8471ea' : '#ff705f');
  path('M0-54Q6-21 45-8Q9 3 0 36Q-9 3-45-8Q-6-21 0-54Z', sun, paper, 5);
  path('M0-33 18-8 0 17-18-8Z', '#b682ff', ink, 3);
  path('M-1-26-11-10-1-13Z', paper);
  path('M-37 51H37', null, paper, 5);
  ctx.rotate(-.32);
  ctx.globalAlpha = .74;
  for (const y of [38, 53, 68]) {
    ctx.save();
    ctx.translate(-143, y);
    path('M0 0Q22-10 44 0T88 0T132 0', null, ink, 5);
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = ink;
  ctx.font = '600 22px Fredoka, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('snowelleportfolio.github.io', 1168, 742);
  ctx.restore();
}

function message(ctx, text) {
  ctx.save();
  ctx.fillStyle = ink;
  ctx.font = '650 48px Fredoka, "Microsoft YaHei", "PingFang SC", sans-serif';
  const ratio = Math.min(1, 791 / Math.max(1, ctx.measureText(text).width));
  ctx.translate(38, 729);
  ctx.scale(ratio, ratio);
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// Keep the indigo silhouette visible over dark mountains. Make the paper edge
// once per pose at export resolution so dragging still takes one draw per stamp.
function paperCutout(img) {
  const sheet = document.createElement('canvas');
  const side = 640, edge = 9;
  sheet.width = sheet.height = side + 2 * edge;
  const ctx = sheet.getContext('2d');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.drawImage(img, edge + edge * Math.cos(a), edge + edge * Math.sin(a), side, side);
  }
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(img, edge, edge, side, side);
  return { sheet, scale: sheet.width / side };
}

export function makePostcard(root, items, seen, visit) {
  const find = s => root.querySelector(s);
  const canvas = find('.postcard');
  const backdrop = document.createElement('canvas');
  const save = find('#save-card');
  const input = find('#lettering');
  const notice = find('.post-notice');
  const help = find('.post-help');
  const papers = [...root.querySelectorAll('[data-paper]')];
  const tools = [...root.querySelectorAll('[data-edit]')];
  const buttons = new Map();
  // Keep the old @mage ID in saved layouts. Character poses never count as projects.
  const free = [
    ['@mage', '.reader', 'Reading', '静静读书'],
    ['@wish', '.mage-actor .wish', 'A quiet wish', '掌心许愿'],
    ['@hello', '.mage-actor .greeting', 'A glance back', '停步回眸'],
    ['@letter', '.postkeeper img', 'A letter for you', '给你的信'],
    ['@star', '#comet img', 'Lucky star', '幸运星']
  ].map(([id, selector, ...name]) => {
    const badge = document.querySelector(selector).cloneNode();
    badge.loading = 'eager';
    return { id, badge, name, character: id !== '@star' };
  });
  const art = new Map([...free, ...items].map(item => [item.id, item]));
  const available = id => art.has(id) && (art.get(id).name || seen.has(art.get(id)));
  const title = item => item.name ? t(...item.name) : item.title;
  const history = [];
  const context = page => {
    const ctx = page.getContext('2d');
    ctx.setTransform(page.width / width, 0, 0, page.height / height, 0, 0);
    return ctx;
  };
  let scene = 'day';
  let layers = [
    { id: '@mage', x: 278, y: 462, size: 310, angle: -10 },
    { id: '@star', x: 918, y: 268, size: 186, angle: 11 }
  ];
  let selected, drag, pop, frame, custom = false;
  let ready = false;
  let opened = false;
  const unlocked = () => items.length > 0 && seen.size === items.length;
  const tell = (en, zh) => notice.textContent = t(en, zh);

  function fit(s) {
    s.size = clamp(s.size, 100, 420);
    const pad = s.size * .47;
    s.x = clamp(s.x, pad + 24, width - pad - 24);
    s.y = clamp(s.y, pad + 24, 670 - pad);
    s.angle %= 360;
    return s;
  }

  function state() {
    return JSON.stringify({ version: 2, scene, layers });
  }

  function restore(json) {
    const stored = JSON.parse(json);
    if (!stored || !Array.isArray(stored.layers)) return;
    if (Object.hasOwn(scenes, stored.scene) && (stored.scene !== 'aurora' || unlocked())) scene = stored.scene;
    // Keep pre-spellbook drafts while leaving all project names available.
    const previous = new Map([['cat', '@mage'], ['star', '@star'], ['mage', '@mage']]);
    layers = stored.layers.slice(0, placements.length)
      .map(s => !stored.version && previous.has(s?.id) ? { ...s, id: previous.get(s.id) } : s)
      .filter(s => s && available(s.id) && [s.x, s.y, s.size, s.angle].every(Number.isFinite))
      .map(({ id, x, y, size, angle }) => fit({ id, x, y, size, angle }));
  }

  try { restore(preference(draftKey)); } catch { /* Ignore incomplete drafts. */ }
  selected = layers.at(-1);

  function remember() {
    if (history.at(-1) !== state()) history.push(state());
    if (history.length > 24) history.shift();
    notice.textContent = '';
  }

  function stamp(ctx, s, scale) {
    const item = art.get(s.id);
    const img = item.badge;
    if (!img.complete || !img.naturalWidth) return;
    const outlined = item.character && isNight(scene);
    if (outlined) item.cutout ??= paperCutout(img);
    const size = outlined ? s.size * item.cutout.scale : s.size;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle * Math.PI / 180);
    ctx.scale(scale, scale);
    ctx.shadowOffsetY = 7;
    ctx.shadowColor = '#2824434a';
    ctx.shadowBlur = 4;
    ctx.drawImage(outlined ? item.cutout.sheet : img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function draw(exporting = false) {
    if (!ready || !opened) return;
    const ctx = context(canvas);
    ctx.drawImage(backdrop, 0, 0, width, height);
    let scale = 1;
    if (pop && !exporting) {
      const p = clamp((performance.now() - pop) / 340, 0, 1);
      scale = 1 - Math.cos(p * 8) * .65 * (1 - p) ** 2;
      if (p < 1) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => draw());
      } else pop = 0;
    }
    for (const s of layers) stamp(ctx, s, s === selected ? scale : 1);
    message(ctx, input.value);
    if (exporting || !selected) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(selected.x, selected.y, selected.size * .51, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 12]);
    ctx.strokeStyle = paper;
    ctx.stroke();
    ctx.lineDashOffset = 12;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.restore();
  }

  function controls() {
    papers.forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.paper === scene));
      if (b.dataset.paper === 'aurora') {
        b.classList.toggle('locked', !unlocked());
        b.querySelector('svg').toggleAttribute('hidden', unlocked());
      }
    });
    tools.forEach(b => {
      const action = b.dataset.edit;
      b.disabled = action === 'undo' ? !history.length : !selected ||
        (action === 'smaller' && selected.size <= 100) || (action === 'larger' && selected.size >= 420);
    });
  }

  function update(repaint = false) {
    if (repaint && ready) paintScene(context(backdrop), scene);
    controls();
    preference(draftKey, state());
    draw();
  }

  function focusSticker(s, animate = false) {
    pop = animate && motionEnabled() ? performance.now() : 0;
    selected = s;
    if (s) {
      layers.splice(layers.indexOf(s), 1);
      layers.push(s);
      const name = title(art.get(s.id));
      tell('Selected ' + name, '选中了 ' + name);
    }
  }

  function add(item, fromProject = false, position) {
    if (!available(item.id)) {
      tell('Open the project to collect this sticker. ', '打开作品即可收集这枚贴纸。');
      const jump = document.createElement('a');
      jump.href = item.card.href;
      jump.textContent = item.title + ' ↗';
      jump.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        visit(item.card);
      });
      notice.append(jump);
      return;
    }
    const existing = fromProject && layers.find(s => s.id === item.id);
    if (!existing && layers.length >= placements.length) {
      tell('Remove a sticker before adding another.', '贴满啦，先移除一枚贴纸吧。');
      return;
    }
    remember();
    if (existing) focusSticker(existing, true);
    else {
      const size = layers.length < 5 ? 234 : 173;
      // First try the open spaces around the mountain. Once crowded, use the least covered spot.
      const space = ([x, y]) => Math.min(...layers.map(s => Math.hypot(s.x - x, s.y - y) - (s.size + size) * .47));
      const [x, y] = position ? [position.x, position.y] :
        placements.find(p => space(p) > 0) || placements.reduce((best, p) => space(p) > space(best) ? p : best);
      const s = fit({ id: item.id, x, y, size, angle: Math.round(Math.random() * 38 - 19) });
      layers.push(s);
      focusSticker(s, true);
    }
    update();
  }

  function shuffle() {
    const points = placements.slice(0, Math.max(6, layers.length));
    for (const s of layers) {
      const [x, y] = points.splice(Math.floor(Math.random() * points.length), 1)[0];
      s.x = x;
      s.y = y;
      s.size = Math.floor((layers.length > 6 ? 144 : 205) + Math.random() * 55);
      s.angle = Math.round(Math.random() * 56 - 28);
      fit(s);
    }
    pop = motionEnabled() ? performance.now() : 0;
  }

  function edit(action) {
    if (action === 'undo') {
      if (!history.length) return;
      restore(history.pop());
      selected = layers.at(-1);
      tell('Undone.', '已撤销。');
      update(true);
      return;
    }
    if (!selected) return;
    remember();
    if (action === 'turn') selected.angle += 22.5;
    if (action === 'larger') selected.size += 35;
    if (action === 'smaller') selected.size -= 35;
    if (action === 'remove') {
      layers.splice(layers.indexOf(selected), 1);
      selected = layers.at(-1);
    }
    if (action === 'arrange') shuffle();
    if (selected) fit(selected);
    update();
  }

  // A quick tap sticks to an open spot. A drag can peel a sticker straight off the sheet.
  let peel = null;
  function cancelPeel() {
    if (!peel) return;
    peel.ghost?.remove();
    peel.btn.classList.remove('peeling');
    peel = null;
  }

  function bindPeel(btn, item) {
    let dragged = false;
    btn.addEventListener('pointerdown', event => {
      dragged = false;
      if (peel || drag || event.button !== 0 || !available(item.id)) return;
      peel = { id: event.pointerId, btn, x: event.clientX, y: event.clientY };
      btn.setPointerCapture(peel.id);
    });
    btn.addEventListener('pointermove', event => {
      if (!peel || peel.id !== event.pointerId) return;
      if (!peel.ghost) {
        if (Math.hypot(event.clientX - peel.x, event.clientY - peel.y) < 7) return;
        dragged = true;
        peel.ghost = btn.querySelector('img').cloneNode();
        peel.ghost.className = 'peel-off';
        peel.ghost.style.width = canvas.getBoundingClientRect().width * (layers.length < 6 ? .195 : .144) + 'px';
        btn.classList.add('peeling');
        root.closest('dialog').append(peel.ghost);
      }
      peel.ghost.style.left = event.clientX + 'px';
      peel.ghost.style.top = event.clientY + 'px';
      const { x, y } = point(event);
      peel.ghost.classList.toggle('over-print', x >= 0 && x <= width && y >= 0 && y <= height);
    });
    btn.addEventListener('pointerup', event => {
      if (!peel || peel.id !== event.pointerId) return;
      if (peel.ghost) {
        const position = point(event);
        if (position.x >= 0 && position.x <= width && position.y >= 0 && position.y <= height) {
          add(item, false, position);
        }
      }
      cancelPeel();
    });
    btn.addEventListener('lostpointercapture', cancelPeel);
    btn.addEventListener('pointercancel', cancelPeel);
    btn.addEventListener('click', event => {
      if (!dragged || !event.detail) add(item);
      dragged = false;
    });
  }

  for (const item of art.values()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.sticker = item.id;
    const image = item.badge.cloneNode();
    image.className = '';
    b.append(image, find('[data-paper="aurora"] svg').cloneNode(true));
    buttons.set(item, b);
    bindPeel(b, item);
    find('.palette').append(b);
  }
  for (const b of tools) b.addEventListener('click', () => edit(b.dataset.edit));
  for (const b of papers) {
    b.addEventListener('click', () => {
      if (b.dataset.paper === 'aurora' && !unlocked()) {
        const left = items.length - seen.size;
        tell('Collect ' + left + ' more to unlock Aurora.', '再收集 ' + left + ' 枚贴纸就能解锁极光。');
        return;
      }
      if (scene === b.dataset.paper) return;
      remember();
      scene = b.dataset.paper;
      update(true);
    });
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height };
  }
  canvas.addEventListener('pointerdown', event => {
    if (peel || drag || event.button !== 0) return;
    const { x, y } = point(event);
    const hit = [...layers].reverse().find(s => Math.hypot(s.x - x, s.y - y) <= .5 * s.size);
    if (!hit && !selected) return;
    remember();
    if (hit) focusSticker(hit);
    else fit(Object.assign(selected, { x, y }));
    drag = { id: event.pointerId, x: x - selected.x, y: y - selected.y, sticker: selected };
    canvas.setPointerCapture(drag.id);
    canvas.classList.add('held');
    controls();
    draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const { x, y } = point(event);
    fit(Object.assign(drag.sticker, { x: x - drag.x, y: y - drag.y }));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => draw());
  });
  function release() {
    if (!drag) return;
    drag = null;
    canvas.classList.remove('held');
    if (history.at(-1) === state()) history.pop();
    update();
  }
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', event => {
    if (!selected) return;
    const step = event.shiftKey ? 42 : 12;
    const dx = { ArrowLeft: -step, ArrowRight: step }[event.key];
    const dy = { ArrowUp: -step, ArrowDown: step }[event.key];
    const action = { '+': 'larger', '=': 'larger', '-': 'smaller', r: 'turn', Delete: 'remove', Backspace: 'remove' }[event.key];
    if (action) edit(action);
    else if (dx || dy) {
      remember();
      selected.x += dx || 0;
      selected.y += dy || 0;
      fit(selected);
      update();
    } else if (event.key === ' ' || event.key === 'Enter') {
      focusSticker(layers[0]);
      update();
    } else return;
    event.preventDefault();
  });

  input.addEventListener('input', () => { custom = true; draw(); });
  const printout = find('.printout');
  const link = find('.download-card');
  const editor = find('.studio-grid');
  let printId = 0;
  let file;
  function resume() {
    printId++;
    if (file) {
      const previous = file;
      setTimeout(() => URL.revokeObjectURL(previous), 30000);
      file = null;
    }
    link.removeAttribute('href');
    find('.proof').replaceChildren();
    printout.hidden = true;
    editor.hidden = false;
    notice.hidden = false;
    save.disabled = !ready;
  }
  find('.edit-again').addEventListener('click', () => {
    resume();
    canvas.focus({ preventScroll: true });
    root.closest('dialog').scrollTop = 0;
  });

  save.addEventListener('click', () => {
    if (!ready || file) return;
    const id = ++printId;
    save.disabled = true;
    tell('Printing…', '正在冲印…');
    pop = 0;
    draw(true);
    // Keep a clean copy for a native download and for mobile browsers that only offer long-press save.
    canvas.toBlob(blob => {
      if (id !== printId) return;
      if (!blob) {
        save.disabled = false;
        tell('Cannot save here. Try another browser.', '当前浏览器无法保存图片，请换一个浏览器。');
        return;
      }
      file = URL.createObjectURL(blob);
      const preview = new Image();
      preview.alt = t('Your finished Snowelle postcard', '你的 Snowelle 明信片成图');
      preview.src = file;
      preview.width = canvas.width;
      preview.height = canvas.height;
      find('.proof').replaceChildren(preview);
      notice.hidden = true;
      notice.textContent = '';
      editor.hidden = true;
      printout.hidden = false;
      root.closest('dialog').scrollTop = 0;
      link.href = file;
      link.focus({ preventScroll: true });
      // Keep downloading a separate user gesture so embedded browsers do not block the save.
    }, 'image/png');
    draw();
  });

  function open(item) {
    opened = true;
    notice.textContent = '';
    find('[data-paper="aurora"]').hidden = !items.length;
    if (!custom) input.value = t('Wish you were here!', '今天也要开心呀！');
    help.textContent = unlocked()
      ? t('Aurora unlocked! Tap a sticker or drag it onto the postcard.', '极光已解锁！轻点贴纸，或直接把它拖上明信片。')
      : !items.length ? t('Tap a sticker or drag it onto the postcard.', '轻点贴纸，或直接把它拖上明信片。')
      : t('Tap or drag a sticker onto the card. Collect every project sticker to unlock Aurora.', '点一下贴纸，或把它拖到明信片上。集齐作品贴纸可解锁极光。');
    for (const [part, btn] of buttons) {
      const locked = !available(part.id);
      btn.classList.toggle('locked', locked);
      btn.querySelector('svg').toggleAttribute('hidden', !locked);
      btn.title = locked ? t('Unlock', '解锁') + ' · ' + title(part) : t('Add', '添加') + ' · ' + title(part);
      btn.setAttribute('aria-label', btn.title);
    }
    if (item) add(item, true);
    controls();
    if (!ready) {
      save.disabled = true;
      Promise.allSettled([document.fonts?.ready, ...[...art.values()].map(part => part.badge.decode())]).then(() => {
        backdrop.width = canvas.width;
        backdrop.height = canvas.height;
        ready = true;
        save.disabled = false;
        update(true);
      });
    } else draw();
  }
  function close() {
    if (!opened) return;
    resume();
    cancelPeel();
    release();
    opened = false;
    cancelAnimationFrame(frame);
    pop = 0;
  }
  return { open, close };
}
