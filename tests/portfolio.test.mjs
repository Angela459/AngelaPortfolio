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

test('the hand keeps its gestures and drops the blind draw and the capsule machine', () => {
  const album = html.slice(html.indexOf('<section id="works"'), html.indexOf('<section id="games"'));
  assert.match(album, /class="hand-row"/);
  assert.doesNotMatch(album, /traveler|class="reader"|class="doze"|travel-help/);
  assert.match(album, /class="split-pair"/);
  assert.match(album, /class="double-binding"/);
  assert.match(album, /class="cast-stage" aria-hidden="true"/);
  assert.match(album, /aria-describedby="hand-help"/);
  assert.match(album, /class="turn-page"[\s\S]*?href="#i-photos"/);
  assert.doesNotMatch(album, /data-view-mode|速览|href="#i-arrow"/);
  assert.doesNotMatch(pages, /id="shuffle"|draw-stack|data-spin|扭蛋|抽一张|machine\.js/);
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

test('both home links lead to a separate section with two routes to a continuous text list', () => {
  const nav = html.match(/<nav\b[\s\S]+?<\/nav>/)?.[0];
  assert.match(nav, /href="#works"[\s\S]+href="#games"[\s\S]+href="#about"/);
  const actions = html.match(/<div class="actions">([\s\S]+?)<\/div>/)?.[1];
  assert.match(actions, /<a [^>]*href="#games"[^>]*>[\s\S]*?data-zh="我玩过的游戏">Games I’ve played<\/span><\/a>/);
  const bio = html.split('<section id="about"')[1].split('</section>')[0];
  assert.match(bio, /class="skills"/);
  assert.doesNotMatch(bio, /<details|class="notebook"|class="principles"/);
  const preview = html.split('<section id="games"')[1].split('</section>')[0];
  assert.match(preview, /<svg class="pocket-case"[\s\S]*<svg class="pixel-island"/);
  assert.equal((preview.match(/href="games\.html" data-games-link/g) || []).length, 2);
  assert.match(library, /class="back" href="\.\/#games"/);
  assert.match(library, /class="project-menu"/);
  assert.match(library, /<h1 data-zh="我玩过的游戏">Games I’ve played<\/h1>/);
  assert.doesNotMatch(library, /class="sheet"|library-pages|swipe-cue|sheet-\d|data-pages/);
  assert.match(library, /class="bookmark" role="slider"[^>]*aria-controls="list"/);
  assert.match(library, /class="rider"[\s\S]*?class="magic-seat"[\s\S]*?class="reader"[\s\S]*?class="doze"/);
  const list = library.slice(library.indexOf('<div id="list"'));
  assert.doesNotMatch(list, /<(?:img|canvas|video|picture|select|details)\b|class="project-card|data-filter|data-tape/);
  const script = readFileSync('app/js/games.js', 'utf8');
  assert.doesNotMatch(script, /scrollLeft|addEventListener\('wheel'|scrollTo\(\{\s*left:/);
  assert.match(script, /window\.addEventListener\('scroll'/);
  assert.match(script, /bookmark\.setAttribute\('aria-valuenow'/);
  const sections = [...list.matchAll(/<section class="genre" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.ok(sections.length > 1);
  assert.equal(new Set(sections.map(m => m[1])).size, sections.length);
  const titles = [new Set(), new Set()];
  for (const [, id, section] of sections) {
    assert.ok(section.includes('id="' + id + '-title"'));
    assert.match(section, /<h2[^>]+><span data-zh="[^"]+">[^<]+<\/span><\/h2>/);
    const text = section.replace(/<li><button type="button" data-find="[a-z]+" ([^>]+)>([^<]+)<\/button><\/li>/g, '<li $1>$2</li>');
    const games = [...text.matchAll(/<li(?: lang="zh-CN")?(?: data-zh="([^"]+)")?>([^<]+)<\/li>/g)];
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

const collectionSource = readFileSync('app/js/collection.js', 'utf8');
const shared = await import('data:text/javascript;base64,' + Buffer.from(collectionSource.replace(
  /^import .*?;/, 'const store = new Map(); export const preference = (k, v) => v === undefined ? store.get(k) : store.set(k, v); const t = en => en;'
)).toString('base64'));

test('three stamp collections open a ticket without any links back to a project', () => {
  const play = readFileSync('app/js/play.js', 'utf8');
  const guide = readFileSync('app/js/atlas.js', 'utf8');
  const ticket = readFileSync('app/js/ticket.js', 'utf8');
  assert.match(play, /Snowelle\.bookmarks\.v1/);
  assert.match(play, /makeAtlas\(atlas, shelves,/);
  assert.match(play, /room\.ticket\(shelf, item/);
  assert.match(ticket, /class="prize-paper"[\s\S]+class="perforation"[\s\S]+class="barcode"/);
  assert.doesNotMatch(guide + ticket, /\?project=|openProject|createElement\(['"]a['"]\)/);
  assert.match(html, /class="atlas-entries"/);
  assert.doesNotMatch(html, /data-post\b|明信片|贴纸邮局|class="studio"|id="save-card"/);
  assert.deepEqual([...html.matchAll(/data-paper="([^"]+)"/g)].map(m => m[1]), ['day', 'dusk', 'night', 'aurora']);
  assert.deepEqual([...html.matchAll(/data-shelf="([^"]+)"/g)].map(m => m[1]), ['works', 'portraits', 'games']);
  for (const id of ['day', 'dusk', 'night', 'aurora']) assert.ok(guide.includes(id + ': ['));
  assert.match(guide, /function paintScene\(/);
});

test('each hidden game has a title in the library, its own icon, and exactly one clue location', () => {
  const { games, portraits } = shared;
  for (const group of [games, portraits]) {
    assert.ok(group.length > 0);
    assert.equal(new Set(group.map(item => item.id)).size, group.length);
  }
  const targets = [...pages.matchAll(/<button [^>]*data-find="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(targets.sort(), games.map(g => g.id).sort());
  assert.match(library, /id="puzzles"[\s\S]*?data-find="portal"/);
  assert.match(library, /id="handheld"[\s\S]*?data-find="rhythm"/);
  assert.equal(new Set(games.map(item => item.stamp)).size, games.length);
  for (const item of games) {
    const [en, zh] = item.title;
    assert.ok(library.includes('>' + en + '<') && library.includes('data-zh="' + zh + '"'), en);
    assert.ok(item.hint.every(Boolean) && item.note.every(Boolean) && item.clue.every(Boolean));
    assert.equal(item.stamp, 'app/img/treasures/' + item.id + '.svg');
    assert.match(readFileSync(item.stamp, 'utf8'), /viewBox="0 0 \d+ \d+"/);
  }
  for (const item of portraits) {
    assert.ok(assets.has(item.stamp.split('?')[0]), item.id);
    assert.ok(existsSync(item.seal), item.seal);
  }
});

test('stamp progress survives reordering, restores across pages and never counts removed or duplicate entries', () => {
  const { preference, collection, games, portraits } = shared;
  const works = [{ id: 'a' }, { id: 'b' }];
  preference('Snowelle.stickers.v1', '["b","b","removed"]');
  preference('Snowelle.games.v1', '{');
  preference('Snowelle.portraits.v1', '{}');
  const shelf = collection('works', works);
  assert.deepEqual([...shelf.seen], [works[1]]);
  assert.equal(shelf.collect(works[1]), false);
  assert.equal(shelf.collect({ id: 'removed' }), false);
  assert.equal(shelf.collect(works[0]), true);
  assert.equal(collection('works', [works[1], works[0]]).seen.size, 2);
  const home = collection('games', games);
  const list = collection('games', games);
  assert.equal(home.seen.size, 0);
  assert.equal(home.collect(games[0]), true);
  assert.equal(list.collect(games[0]), false);
  assert.equal(list.collect(games.at(-1)), true);
  home.restore();
  assert.deepEqual([...home.seen], [games[0], games.at(-1)]);
  assert.equal(collection('portraits', portraits).seen.size, 0);
  assert.equal(shelf.seen.size, 2);
});

const puzzle = await import('data:text/javascript;base64,' +
  readFileSync('app/js/puzzles.js').toString('base64'));

test('a portal must pass through all nine cells without wrapping around a row', () => {
  const { trace, setup, bends } = puzzle;
  assert.deepEqual(trace(setup), { path: [0], solved: false });
  const route = [1, 2, 1, 1, 3, 0, 0, 1, 3];
  assert.deepEqual(trace(route), { path: [0, 1, 4, 3, 6, 7, 8, 5, 2], solved: true });
  // Verify every physically distinct board, including wall exits and loops.
  let solutions = 0;
  function enumerate(cells) {
    if (cells.length === 9) {
      const { path, solved } = trace(cells);
      if (solved) solutions++;
      if (path.length > 9 || new Set(path).size !== path.length) assert.fail('repeated cell');
      for (let i = 1; i < path.length; i++) {
        if (Math.abs(path[i] - path[i - 1]) === 1) {
          assert.equal(Math.floor(path[i] / 3), Math.floor(path[i - 1] / 3));
        }
      }
      return;
    }
    const turns = bends[cells.length] === 2 ? 2 : 4;
    for (let i = 0; i < turns; i++) enumerate([...cells, i]);
  }
  enumerate([]);
  assert.equal(solutions, 1);
});

test('fire progresses through real wordmark spells and retains the completed star lock', () => {
  const { constellation, skies } = puzzle;
  const spellSource = readFileSync('app/js/spells.js', 'utf8');
  let step = 0;
  for (const spell of skies.slice(0, 3)) {
    assert.ok(spellSource.includes("['" + spell + "'"));
    assert.equal(constellation(step, 'paper', 'day'), step);
    step = constellation(step, 'spell', spell);
  }
  assert.equal(constellation(1, 'spell', skies[0]), 1);
  assert.equal(constellation(2, 'spell', 'petal'), 0);
  assert.equal(step, 3);
  for (const paper of skies.slice(3)) {
    assert.ok(html.includes('data-paper="' + paper + '"'));
    assert.equal(constellation(step, 'paper', 'day'), 3);
    assert.equal(constellation(step, 'spell', 'crystal'), step);
    step = constellation(step, 'paper', paper);
  }
  assert.equal(step, 6);
  assert.equal(constellation(step, 'paper', 'day'), 6);
});

test('partial puzzle saves are independent, validated and safe to replay', () => {
  const { restorePuzzle, setup, mirror } = puzzle;
  assert.equal(mirror(0), 'RLRR');
  assert.equal(mirror(1), 'RLRRL');
  assert.deepEqual(restorePuzzle('rhythm', { round: 1, taps: 'RLR' }), { replay: false, round: 1, taps: 'RLR' });
  assert.equal(restorePuzzle('rhythm', { round: 0, taps: 'LR' }).taps, '');
  assert.equal(restorePuzzle('fire', { step: 18 }).step, 0);
  assert.equal(restorePuzzle('fire', { step: 4 }).step, 4);
  assert.deepEqual(restorePuzzle('spire', { actions: ['pair', 'turn', 'turn', 'removed'] }).actions, ['turn', 'pair']);
  const restored = restorePuzzle('portal', { replay: true, cells: [0, 1, null, -1] });
  assert.equal(restored.replay, true);
  assert.deepEqual(restored.cells, setup);
  restored.cells[0] = 0;
  assert.notEqual(setup[0], 0);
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
  const tags = pages.match(/<img [^>]*src="app\/img\/mage\/[^>]+>/g);
  // The blink and expression frames must refresh along with the base artwork.
  const version = tags[0].match(/\.webp(\?v=[\w-]+)"/)?.[1];
  assert.ok(version && tags.every(tag => tag.includes('.webp' + version + '"')));
  for (const { id, stamp } of shared.portraits) {
    assert.equal(stamp, 'app/img/mage/' + id + '.webp' + version, id);
  }
  for (const key of ['property="og:image"', 'name="twitter:image"']) {
    assert.ok(html.includes(key + ' content="https://snowelleportfolio.github.io/app/img/favicon/og-image.png' + version + '"'), key);
  }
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
