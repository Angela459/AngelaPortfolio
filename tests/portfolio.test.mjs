import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';

const html = readFileSync('index.html', 'utf8');
const library = readFileSync('games.html', 'utf8');
const pages = html + library;
const articles = [...html.matchAll(/<article class="entry">([\s\S]*?)<\/article>/g)].map(m => m[1]);
const assets = new Set([...pages.matchAll(/(?:href|src|poster)="(app\/[^"?#]+)/g)].map(match => match[1]));
const legacy = new Map([
  ['business-insight', 'dream-pirate'], ['kittle-panel', 'inverted-ring'],
  ['zerobmb', 'beat-slash-block'], ['ivpn', 'wakeuprpg'],
  ['project-5', 'vampire-survivors'], ['project-6', 'eastern-architecture'],
  ['project-7', 'starrytimer'], ['project-8', 'wemai']
]);

test('each article has an independent, unique link, its cover, and a bilingual story', () => {
  const keys = new Set();
  assert.equal([...html.matchAll(/<a class="project-card\b/g)].length, articles.length);
  const categories = new Set([...html.matchAll(/data-filter="([^"]+)"/g)].map(m => m[1]));
  for (const article of articles) {
    const card = article.match(/<a class="project-card\b[^>]*>/)?.[0];
    assert.ok(card, 'Missing project link');
    const slug = card.match(/href="\?project=([a-z0-9-]+)"/)?.[1];
    const alias = card.match(/data-project="([^"]+)"/)?.[1];
    assert.ok(slug, card);
    const scene = card.match(/data-scene="([^"]+)"/)?.[1];
    if (scene) assert.ok(html.includes('id="paper-' + scene + '"'), scene);
    assert.ok(categories.has(card.match(/data-category="([^"]+)"/)?.[1]), card);
    for (const id of [slug, alias].filter(Boolean)) {
      assert.ok(!keys.has(id), 'A project or sticker already uses ' + id);
      keys.add(id);
    }
    if (legacy.has(alias)) assert.equal(legacy.get(alias), slug);
    for (const [key, original] of legacy) {
      if (slug === original) assert.equal(alias, key, 'Preserve the shared URL for ' + slug);
    }
    assert.match(article, /<div class="cover">[\s\S]*?class="sticker"[\s\S]*?<img src="app\/img\//, slug);
    assert.match(article, /<h3 translate="no">[^<]+<\/h3>/, slug);
    assert.match(article, /class="kind"/, slug);
    if (article.includes('class="teaser"')) assert.match(article, /class="teaser" data-zh="[^"]+">[^<]+<\/p>/);
    const story = article.match(/<template>([\s\S]+?)<\/template>/)?.[1];
    assert.ok(story, slug);
    assert.match(story, /class="project-story"/, slug);
    assert.match(story, /<p data-zh="[^"]+">[^<]+<\/p>/, slug);
    for (const [img] of story.matchAll(/<img [^>]+>/g)) {
      assert.match(img, / alt="[^"]+" data-zh-alt="[^"]+"/, img);
      assert.match(img, /width="\d+" height="\d+"/, img);
    }
    if (story.includes('<video')) {
      assert.match(story, /<video controls playsinline preload="none" poster="app\/img\//, slug);
      assert.match(story, /id="video"/, slug);
      assert.match(story, /src="app\/videos\/[^"]+\.mp4"/, slug);
    }
  }
});

test('the static build can find every module, image, font and icon', () => {
  for (const path of assets) {
    assert.ok(existsSync(path), path);
    const resolve = relative => posix.join(posix.dirname(path), relative);
    if (path.endsWith('.js')) {
      execFileSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(path) });
      for (const [, ref] of readFileSync(path, 'utf8').matchAll(/from ['"]([^'"]+)['"]/g)) {
        const url = resolve(ref);
        assert.ok(pages.includes('href="' + url + '"'), 'Missing module preload for ' + url);
      }
    }
    if (path.endsWith('.css')) {
      for (const [, ref] of readFileSync(path, 'utf8').matchAll(/url\("([^"]+)"\)/g)) {
        assert.ok(existsSync(resolve(ref)), ref);
      }
    }
    if (path.endsWith('.webmanifest')) {
      for (const { src } of JSON.parse(readFileSync(path, 'utf8')).icons) {
        assert.ok(existsSync(resolve(src)), src);
      }
    }
  }
});

// Use the same browser module on CI without changing how the build scripts load JS.
const physics = await import('data:text/javascript;base64,' +
  readFileSync('app/js/kinetics.js').toString('base64'));
const hand = await import('data:text/javascript;base64,' +
  readFileSync('app/js/hand.js').toString('base64'));

test('the album offers a hand and a draw, with no view switch or paging arrows', () => {
  const album = html.slice(html.indexOf('<section id="works"'), html.indexOf('<section id="about"'));
  assert.match(album, /class="hand-row"/);
  assert.match(album, /class="double-binding"/);
  assert.match(album, /class="cast-stage" aria-hidden="true"/);
  assert.match(album, /aria-describedby="hand-help"/);
  assert.match(album, /id="shuffle"[^>]*>[\s\S]*?class="draw-stack"/);
  assert.match(album, /class="turn-page"[\s\S]*?href="#i-photos"/);
  assert.doesNotMatch(album, /data-view-mode|速览|href="#i-arrow"/);
  assert.equal((html.match(/\bdata-spin\b/g) || []).length, 1, 'Keep only the home capsule machine');
});

test('the hand uses the original project covers with a title, number and suit', () => {
  const face = html.match(/<template id="spell-face">([\s\S]*?)<\/template>/)?.[1];
  assert.ok(face);
  for (const part of ['hand-art', 'hand-title', 'hand-number', 'hand-kind']) {
    assert.ok(face.includes('class="' + part + '"'), part);
  }
  assert.match(face, /href="#spell-frame"/);
  assert.ok(html.includes('id="spell-frame"'));
  const css = readFileSync('app/css/journey.css', 'utf8');
  const source = readFileSync('app/js/hand.js', 'utf8');
  assert.match(source, /item\.cover\.cloneNode\(/);
  assert.match(css, /\.hand-art img\s*\{/);
  assert.doesNotMatch(css, /spell-cards/);
});

test('the home actions and navigation both lead to the text-only games list', () => {
  const nav = html.match(/<nav\b[\s\S]+?<\/nav>/)?.[0];
  assert.match(nav, /href="#about"[\s\S]+href="games\.html" data-games-link/);
  const actions = html.match(/<div class="actions">([\s\S]+?)<\/div>/)?.[1];
  assert.match(actions, /<a [^>]*href="games\.html" data-games-link[^>]*>[\s\S]*?data-zh="我玩过的游戏">Games I’ve played<\/span><\/a>/);
  const bio = html.split('<section id="about"')[1].split('</section>')[0];
  assert.match(bio, /class="skills"/);
  assert.doesNotMatch(bio, /<details|class="notebook"|class="principles"/);
  assert.doesNotMatch(html, /id="games"|class="cartridge"|sample-label/);
  assert.match(library, /class="project-menu"/);
  assert.match(library, /<h1 data-zh="我玩过的游戏">Games I’ve played<\/h1>/);
  assert.deepEqual([...library.matchAll(/class="sheet" id="([^"]+)"/g)].map(m => m[1]), ['sheet-1', 'sheet-2']);
  assert.deepEqual([...library.matchAll(/aria-controls="(sheet-\d+)"/g)].map(m => m[1]), ['sheet-1', 'sheet-2']);
  assert.doesNotMatch(library, /<(?:img|canvas|video|picture|select|details)\b|class="project-card|data-filter|data-tape/);
  const sections = [...library.matchAll(/<section class="genre" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.ok(sections.length > 1);
  assert.equal(new Set(sections.map(m => m[1])).size, sections.length);
  const titles = [new Set(), new Set()];
  for (const [, id, section] of sections) {
    assert.ok(section.includes('id="' + id + '-title"'));
    assert.match(section, /<h2[^>]+><span data-zh="[^"]+">[^<]+<\/span><\/h2>/);
    const games = [...section.matchAll(/<li(?: lang="zh-CN")?(?: data-zh="([^"]+)")?>([^<]+)<\/li>/g)];
    assert.ok(games.length > 0, id);
    assert.equal(games.length, section.match(/<li\b/g).length);
    for (const [, zh, en] of games) {
      for (const [i, label] of [zh || en, en].entries()) {
        assert.ok(!titles[i].has(label), 'Duplicate title: ' + label);
        titles[i].add(label);
      }
    }
  }
  for (const game of ['Slay the Spire', 'Slay the Spire 2', 'Half-Life: Alyx', 'Stardew Valley',
    'The Legend of Zelda: Tears of the Kingdom', 'HAAK', 'Night of the Full Moon']) assert.ok(titles[1].has(game), game);
  const handheld = sections.find(m => m[1] === 'handheld')?.[2];
  assert.match(handheld, /GBA \/ NDS 模拟器游戏/);
  for (const game of ['节奏天国', '太鼓达人', '火焰纹章', '任天狗', '马力欧', '马里奥&amp;路易吉RPG', '超执刀系列']) {
    assert.ok(handheld.includes('data-zh="' + game + '"'), game);
  }
  assert.doesNotMatch(library, /Wallpaper Engine|Digital Artworks|Digital Secret File|sample-label/);
});

test('both pages use the gamepad mark and ship browser and home-screen icons', () => {
  const dir = 'app/img/favicon/color-1/';
  assert.match(readFileSync(dir + 'icon.svg', 'utf8'), /id="gamepad"/);
  for (const page of [html, library]) {
    const icon = page.match(/<link rel="icon" href="([^"]+\.svg[^"]*)"/)?.[1];
    assert.ok(icon?.startsWith(dir + 'icon.svg'));
    assert.ok(page.includes('<use href="' + icon + '#gamepad"'));
  }
  for (const [name, size] of [['favicon', 32], ['apple-touch-icon', 180], ['android-icon-192', 192], ['android-icon-512', 512]]) {
    const png = readFileSync(dir + name + '.png');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size], name);
  }
  const ico = readFileSync('favicon.ico');
  assert.equal(ico.readUInt16LE(2), 1);
  assert.ok(ico.readUInt16LE(4) > 0);
  assert.match(readFileSync('.github/scripts/build-pages.mjs', 'utf8'), /copy\('favicon\.ico'\)/);
});

test('the atlas uses the project catalogue, existing progress and all four landscapes', () => {
  const play = readFileSync('app/js/play.js', 'utf8');
  const guide = readFileSync('app/js/atlas.js', 'utf8');
  assert.match(play, /Snowelle\.stickers\.v1/);
  assert.match(play, /Snowelle\.bookmarks\.v1/);
  assert.match(play, /makeAtlas\(atlas, items, seen,/);
  assert.match(html, /class="atlas-entries"/);
  assert.doesNotMatch(html, /data-post\b|明信片|贴纸邮局|class="studio"|id="save-card"/);
  assert.deepEqual([...html.matchAll(/data-paper="([^"]+)"/g)].map(m => m[1]), ['day', 'dusk', 'night', 'aurora']);
  for (const id of ['day', 'dusk', 'night', 'aurora']) assert.ok(guide.includes(id + ': ['));
  assert.match(guide, /function paintScene\(/);
});

test('the visible hand arcs symmetrically and a lone card stays upright', () => {
  for (const count of [1, 2, 3, 8, 39, 105]) {
    for (const width of [320, 390, 720, 1440]) {
      const { step } = hand.dimensions(count, width, 844);
      const center = hand.fanPose(width / 2, count, width, step);
      assert.equal(center.bow, 0);
      assert.equal(center.tilt, 0);
      const a = hand.fanPose(0, count, width, step);
      const b = hand.fanPose(width, count, width, step);
      assert.equal(a.bow, b.bow);
      assert.equal(a.tilt + b.tilt, 0);
      assert.ok(a.bow < step / 2 && b.tilt < 25);
      assert.equal(a.bow > 0 && a.tilt < 0, count > 1);
    }
  }
});

test('each shuffle visits the whole category before repeating, including across rounds', () => {
  const deck = hand.makeDeck(() => .37);
  assert.equal(deck.draw([], null), undefined);
  for (const n of [1, 2, 3, 8, 9, 37, 105]) {
    const all = Array.from({ length: n }, (_, i) => ({ i }));
    for (const list of [all, all.filter(card => card.i % 2 === 0)]) {
      deck.reset();
      let active = list[0];
      assert.equal(hand.cycle(list, active, -1), list.at(-1));
      assert.equal(hand.cycle(list, list.at(-1)), active);
      for (let round = 0; round < 3; round++) {
        const picks = new Set();
        for (let i = 0; i < list.length; i++) {
          const next = deck.draw(list, active);
          if (list.length > 1) assert.notEqual(next, active);
          picks.add(next);
          active = next;
        }
        assert.deepEqual(picks, new Set(list));
      }
    }
  }
});

test('previewing or cancelling a blind draw leaves every unplayed card in the deck', () => {
  for (const count of [0, 1, 2, 3, 8, 37]) {
    const cards = Array.from({ length: count }, (_, i) => ({ i }));
    const deck = hand.makeDeck(() => .63);
    let current = cards[0];
    const preview = deck.offer(cards, current);
    assert.equal(preview.length, count <= 1 ? count : Math.min(3, count - 1));
    assert.deepEqual(deck.offer(cards, current), preview);
    const played = new Set();
    while (played.size < count) {
      const fan = deck.offer(cards, current);
      assert.equal(new Set(fan).size, fan.length);
      assert.ok(fan.length > 0 && fan.length <= 3);
      assert.ok(fan.every(card => !played.has(card) && (count === 1 || card !== current)));
      current = deck.take(fan.at(-1));
      played.add(current);
    }
    assert.deepEqual(played, new Set(cards));
    deck.reset();
    assert.deepEqual(deck.offer(cards, cards[0]), preview);
  }
});

test('charge responds to a fast upward flick or a hold and cancels on retraction', () => {
  const idle = { armed: false, power: 0 };
  const full = { armed: true, power: 1 };
  assert.deepEqual(hand.charge(4, 75, 120), idle);
  assert.deepEqual(hand.charge(25, 250, 120), idle);
  assert.deepEqual(hand.charge(30, 45, 120), { armed: true, power: .25 });
  assert.deepEqual(hand.charge(195, 80, 120), full);
  assert.deepEqual(hand.charge(0, 660, 120), full);
  assert.deepEqual(hand.charge(6, 930, 120, true), idle);
  assert.deepEqual(hand.charge(126, 1050, 120, true), full);
});

test('the hand fills the available space and keeps long lists horizontally scrollable', () => {
  for (const width of [296, 365, 668, 920, 1200, 1480]) {
    for (const count of [0, 1, 2, 8, 25, 105]) {
      const { step, length, inset } = hand.dimensions(count, width, 840);
      assert.ok(step >= 76 && step <= 146);
      assert.ok(length >= width && inset > 0);
      assert.equal(inset * 2 + step * count, length);
      if (count <= 2 || (width >= 668 && count === 8)) assert.equal(length, width);
      if (count >= 25) assert.ok(length > width);
    }
  }
});

test('a horizontal throw follows the release direction and ignores minor movement', () => {
  assert.equal(hand.gestureStep(4, 320, 1.2), 0);
  assert.equal(hand.gestureStep(20, 640, .1), 0);
  assert.equal(hand.gestureStep(-19, 640, -.5), 1);
  assert.equal(hand.gestureStep(-19, 640, .5), 0);
  assert.equal(hand.gestureStep(-56, 375, 0), 1);
  assert.equal(hand.gestureStep(115, 1280, 0), -1);
});

test('the wordmark and the mage work independently from the project catalogue', () => {
  const letters = [...html.matchAll(/data-letter="(.)" aria-label="(.)"/g)];
  assert.equal(letters.map(m => m[1]).join(''), 'Snowelle');
  for (const [, letter, label] of letters) assert.equal(letter, label);
  const spells = readFileSync('app/js/spells.js', 'utf8');
  assert.doesNotMatch(spells, /project-card|data-project|openTicket|pickProject/);
  assert.doesNotMatch(readFileSync('app/js/play.js', 'utf8'), /data-letter|\/ 08'|['"]\/8['"]/);
  assert.doesNotMatch(html, /app\/img\/stickers\/cat\.svg|class="kitten"|集齐八件作品|all eight projects/i);
  assert.ok(assets.has('app/img/stickers/star.svg'));
  for (const file of assets) {
    if (/^app\/img\/stickers\/.*\.svg$/.test(file)) {
      assert.match(readFileSync(file, 'utf8'), /viewBox="0 0 \d+ \d+"/, file);
    }
  }
});

test('the mage has registered transparent poses and the share preview is ready', () => {
  const poses = new Map([
    ['hello', 1080], ['blink', 1080], ['wish', 1080], ['reader', 768],
    ['drowse', 480], ['letter', 768], ['thanks', 480], ['listen', 512]
  ]);
  const exported = [...assets].filter(path => path.startsWith('app/img/mage/'));
  assert.equal(exported.length, poses.size);
  const tags = html.match(/<img [^>]*src="app\/img\/mage\/[^>]+>/g);
  // The blink and expression frames must refresh along with the base artwork.
  const version = tags[0].match(/\.webp(\?v=[\w-]+)"/)?.[1];
  assert.ok(version && tags.every(tag => tag.includes('.webp' + version + '"')));
  for (const [pose, size] of poses) {
    const file = 'app/img/mage/' + pose + '.webp';
    assert.ok(assets.has(file), file);
    assert.ok(tags.some(tag =>
      tag.includes('src="' + file + version + '"') && tag.includes('width="' + size + '" height="' + size + '"')), file);
    const data = readFileSync(file);
    // Extended WebP, alpha flag and the 24-bit canvas dimensions (minus one).
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8X', file);
    assert.ok(data[20] & 0x10, file);
    assert.equal(data.readUIntLE(24, 3) + 1, size, file);
    assert.equal(data.readUIntLE(27, 3) + 1, size, file);
  }
  const preview = readFileSync('app/img/favicon/og-image.png');
  assert.deepEqual([preview.readUInt32BE(16), preview.readUInt32BE(20)], [1200, 630]);
});

test('star trajectories start at the release point and land on the nearest letter', () => {
  const targets = [{ x: 30, y: 84 }, { x: 69, y: 74 }, { x: 106, y: 67 }];
  assert.equal(physics.nearestLetter(-11, targets), 0);
  assert.equal(physics.nearestLetter(58, targets), 1);
  assert.equal(physics.nearestLetter(640, targets), 2);
  const start = { x: 188, y: 386 };
  for (const target of targets) {
    const arc = physics.starArc(start, target);
    assert.deepEqual(physics.pointOnArc(arc, 0), start);
    assert.deepEqual(physics.pointOnArc(arc, 1), target);
    const halfway = physics.pointOnArc(arc, .5);
    assert.ok(halfway.y < (start.y + target.y) / 2 && halfway.y > 0);
  }
});

test('a filtered capsule pool can be empty, a singleton or larger than the chamber', () => {
  for (const count of [0, 1, 3, 9, 12, 14, 21, 57]) {
    const cards = Array.from({ length: count }, (_, id) => ({ id }));
    const subset = cards.filter(card => card.id % 3 === 0);
    const seen = new Set();
    let last;
    for (const pool of [subset, cards]) {
      while (pool.some(card => !seen.has(card))) {
        last = physics.pickProject(pool, seen, last, () => .9);
        assert.ok(pool.includes(last) && !seen.has(last));
        seen.add(last);
      }
      const again = physics.pickProject(pool, seen, last, () => 0);
      if (pool.length > 1) assert.notEqual(again, last);
      else assert.equal(again, pool[0]);
    }
    assert.equal(seen.size, count);
    const balls = physics.seedBalls(cards);
    assert.equal(balls.length, count === 0 ? 0 : 12);
    for (const card of cards) {
      const selected = physics.reserveCapsule(balls, card, () => .25);
      assert.equal(selected.id, card);
      assert.ok(balls.includes(selected));
    }
  }
});

test('a turn crosses the angle boundary smoothly and every capsule stays inside the chamber', () => {
  const offset = physics.turnDelta(Math.PI - .06, -Math.PI + .08);
  assert.ok(Math.abs(offset - .14) < 1e-8);
  const cards = [0, 1, 2, 3];
  const balls = physics.seedBalls(cards);
  assert.deepEqual(new Set(balls.map(ball => ball.id)), new Set(cards));
  balls.forEach((b, i) => { b.vx = 480 * Math.cos(i); b.vy = -340 - 36 * i; });
  for (let i = 0; i < 310; i++) {
    physics.tickBalls(balls, 1 / 120, i < 98 ? 35 : 0);
    for (const b of balls) {
      assert.ok(b.x >= 65 && b.x <= 355 && b.y >= 116 && b.y <= 254);
      assert.ok(Number.isFinite(b.angle));
    }
  }
});
