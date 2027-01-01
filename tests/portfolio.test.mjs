import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';

const html = readFileSync('index.html', 'utf8');
const cards = [...html.matchAll(/<a [^>]*data-project="([^"]+)"[^>]*data-slug="([^"]+)"[^>]*>/g)];
const projects = new Map([...html.matchAll(/<template id="content-([^"]+)">([\s\S]*?)<\/template>/g)]
  .map(([, slug, content]) => [slug, content]));
const assets = new Set([...html.matchAll(/(?:href|src|poster)="(app\/[^"?#]+)/g)].map(match => match[1]));

test('each cover has a project and preserves shared links from the old site', () => {
  const legacy = new Map([
    ['business-insight', 'dream-pirate'], ['kittle-panel', 'inverted-ring'],
    ['zerobmb', 'beat-slash-block'], ['ivpn', 'wakeuprpg'],
    ['project-5', 'vampire-survivors'], ['project-6', 'eastern-architecture'],
    ['project-7', 'starrytimer'], ['project-8', 'wemai']
  ]);
  const links = new Map(cards.map(([, key, slug]) => [key, slug]));
  for (const [key, slug] of legacy) assert.equal(links.get(key), slug);
  assert.equal(links.size, cards.length);
  assert.deepEqual(new Set(links.values()), new Set(projects.keys()));
  for (const [tag, , slug] of cards) assert.ok(tag.includes('href="?project=' + slug + '"'), tag);
});

test('project templates include bilingual media and deferred video', () => {
  for (const [slug, content] of projects) {
    assert.match(content, /<p data-zh="[^"]+">[^<]+<\/p>/, slug);
    assert.match(content, /<video controls playsinline preload="none" poster="app\/img\/video-posters\//, slug);
    assert.ok(content.includes('src="app/videos/' + slug + '.mp4"'), slug);
    assert.match(content, /href="https:\/\/((?:www\.)?youtube\.com|youtu\.be)\//, slug);
    const screenshots = [...content.matchAll(/<img [^>]+>/g)];
    assert.ok(screenshots.length > 0, slug);
    for (const [img] of screenshots) {
      assert.match(img, / alt="[^"]+" data-zh-alt="[^"]+"/, img);
      assert.ok(img.includes('src="app/img/works/' + slug + '/'), img);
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
        assert.ok(html.includes('href="' + url + '"'), 'Missing module preload for ' + url);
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

test('each letter and its collectible correspond to the right project, including repeated letters', () => {
  const letters = [...html.matchAll(/data-letter="(.)" aria-label="(.) · ([^"]+)"/g)];
  const titles = [...html.matchAll(/<h3 translate="no">([^<]+)<\/h3>/g)].map(m => m[1]);
  const stickers = [...html.matchAll(/<img class="token"[^>]*src="([^"]+)"/g)].map(m => m[1]);
  assert.equal(letters.map(m => m[1]).join(''), 'Snowelle');
  assert.equal(letters.length, cards.length);
  assert.deepEqual(letters.map(m => m[3]), titles);
  for (const [, letter, label] of letters) assert.equal(letter, label);
  assert.equal(stickers.length, cards.length);
  assert.equal(new Set(stickers).size, cards.length);
  for (const file of [...stickers, 'app/img/stickers/cat.svg', 'app/img/stickers/star.svg']) {
    assert.ok(assets.has(file), file);
    assert.match(readFileSync(file, 'utf8'), /viewBox="0 0 160 160"/);
  }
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

test('the capsule machine prefers uncollected projects and stays in the chosen category', () => {
  const vr = cards.filter(([tag]) => tag.includes('data-category="vr"'));
  assert.equal(vr.length, 2);
  const seen = new Set();
  let last;
  for (const pool of [vr, cards]) {
    while (pool.some(card => !seen.has(card))) {
      last = physics.pickProject(pool, seen, last, () => .9);
      assert.ok(pool.includes(last) && !seen.has(last));
      seen.add(last);
    }
    assert.notEqual(physics.pickProject(pool, seen, last, () => 0), last);
  }
  assert.equal(seen.size, cards.length);
  assert.equal(physics.pickProject(vr, seen, vr[0]), vr[1]);
  assert.equal(physics.pickProject([last], seen, last), last);
});

test('a turn crosses the angle boundary smoothly and every capsule stays inside the chamber', () => {
  const offset = physics.turnDelta(Math.PI - .06, -Math.PI + .08);
  assert.ok(Math.abs(offset - .14) < 1e-8);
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
