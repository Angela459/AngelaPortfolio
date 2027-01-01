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
