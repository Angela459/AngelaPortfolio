import { label, shelfKey } from './collection.js?v=stamp1';
import { effect } from './motion.js?v=motion2';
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

const sceneKey = 'Snowelle.atlas.scene.v1';

export function makeAtlas(root, shelves, inspect) {
  const print = root.querySelector('.atlas-print');
  const canvas = print.querySelector('canvas');
  const medal = print.querySelector('.atlas-medal');
  const star = medal.getAttribute('src');
  const caption = print.querySelector('.atlas-caption');
  const help = root.querySelector('.atlas-help');
  const list = root.querySelector('.atlas-entries');
  const papers = [...root.querySelectorAll('[data-paper]')];
  const saved = preference(sceneKey);
  let scene = Object.hasOwn(scenes, saved) ? saved : 'day';
  let painted;
  let featured;

  function paint() {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    paintScene(ctx, scene);
    for (const button of papers) button.setAttribute('aria-pressed', String(button.dataset.paper === scene));
    painted = scene;
  }

  for (const button of papers) {
    button.addEventListener('click', () => {
      if (scene === button.dataset.paper) return;
      scene = button.dataset.paper;
      preference(sceneKey, scene);
      paint();
      effect(canvas, [{ opacity: .58 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    });
  }

  const reader = print.querySelector('.atlas-reader');
  const defaultPose = reader.getAttribute('src');
  const tabs = [...root.querySelectorAll('[data-shelf]')];
  let current;
  let entries = [];

  function preview(item) {
    const lit = item && current.seen.has(item);
    const portrait = item?.group === 'portraits';
    const src = (portrait ? item.seal : item?.stamp) || star;
    print.classList.toggle('portrait', portrait);
    reader.setAttribute('src', portrait ? item.stamp : defaultPose);
    if (medal.getAttribute('src') !== src) {
      medal.setAttribute('src', src);
      effect(medal, [
        { transform: 'rotate(-20deg) scale(.6)', opacity: .5 },
        { transform: 'rotate(9deg) scale(1.14)', opacity: 1, offset: .65 },
        { transform: 'none' }
      ], { duration: 320, easing: 'ease-out' });
    }
    medal.classList.toggle('dim', Boolean(item && !lit && !portrait));
    caption.textContent = item ? entryTitle(item) : t('My project collection', '我的作品集');
    caption.classList.toggle('wide', caption.textContent.length > 21);
  }

  function entryTitle(item) {
    return item.clue && !current.seen.has(item) ? t(...item.clue) : label(item);
  }

  function createEntry(item, i) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const name = document.createElement('span');
    const number = document.createElement('small');
    number.textContent = String(i + 1).padStart(2, '0');
    const badge = new Image();
    badge.className = 'atlas-badge';
    badge.alt = '';
    badge.src = item.stamp;
    button.type = 'button';
    button.className = 'atlas-entry';
    button.dataset.entry = item.id;
    button.style.setProperty('--accent', item.color);
    button.append(number, badge, name);
    button.insertAdjacentHTML('beforeend', '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>');
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') preview(item);
    });
    button.addEventListener('focus', () => preview(item));
    button.addEventListener('click', () => inspect(current, item, button.getBoundingClientRect()));
    row.append(button);
    list.append(row);
    return { button, item, name };
  }

  function refresh() {
    for (const button of tabs) {
      const shelf = shelves[button.dataset.shelf];
      button.setAttribute('aria-pressed', String(current === shelf));
      button.querySelector('small').textContent = shelf.seen.size + '/' + shelf.items.length;
    }
    if (!current) return;
    const { group, items, seen } = current;
    const complete = seen.size === items.length;
    help.textContent = {
      works: complete ? t('All project stamps collected.', '作品邮票已集齐。')
        : t('Play a card or view a project to collect its stamp.', '出牌或查看作品，就能点亮对应的邮票。'),
      portraits: t('Open a portrait to stamp it. You can enlarge the artwork.', '点开立绘盖章，放大看看夏雪儿。'),
      games: complete ? t('You found every hidden game!', '藏起来的游戏都被你找到了！')
        : t('Find the hidden games across the site. Open a grey stamp for a clue.', '游戏藏在网站各处，点灰色邮票看线索。')
    }[group];
    for (const { button, item, name } of entries) {
      const lit = seen.has(item);
      name.textContent = entryTitle(item);
      button.classList.toggle('lit', lit);
      const action = lit ? t('View stamp', '查看邮票') : group === 'portraits'
        ? t('View portrait', '查看立绘') : t('Read clue', '查看线索');
      button.setAttribute('aria-label', name.textContent + ' · ' + action);
    }
  }

  function select(shelf, item) {
    if (current !== shelf) {
      current = shelf;
      preference(shelfKey, shelf.group);
      list.dataset.group = shelf.group;
      list.replaceChildren();
      entries = shelf.items.map(createEntry);
      list.scrollTop = 0;
    }
    refresh();
    featured = item || [...shelf.seen].at(-1) || shelf.items[0];
    preview(featured);
    const button = entries.find(entry => entry.item === featured)?.button;
    if (button && (button.offsetTop < list.scrollTop || button.offsetTop + button.offsetHeight > list.scrollTop + list.clientHeight)) {
      list.scrollTop = button.offsetTop - (list.clientHeight - button.offsetHeight) / 2;
    }
    if (item && button) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  for (const button of tabs) {
    button.addEventListener('click', () => select(shelves[button.dataset.shelf]));
  }
  list.addEventListener('pointerleave', () => preview(featured));
  list.addEventListener('focusout', event => {
    if (!list.contains(event.relatedTarget)) preview(featured);
  });

  function open(item) {
    if (!painted) {
      paint();
      document.fonts?.ready.then(paint);
    }
    const group = item?.group || preference(shelfKey);
    select(Object.hasOwn(shelves, group) ? shelves[group] : shelves.works, item);
  }

  return { open, refresh };
}
