// Build a standalone Pages site without modifying the original media.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

const [, , output, previous] = process.argv;
if (!output || existsSync(output)) throw new Error('Provide a new output directory');
mkdirSync(output, { recursive: true });

const library = readFileSync('games.html', 'utf8');
let html = readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '');
let bytes = 0;
function record(path) {
  const size = statSync(join(output, path)).size;
  if (!size) throw new Error('Empty file: ' + path);
  bytes += size;
}

function copy(path, source = path) {
  mkdirSync(dirname(join(output, path)), { recursive: true });
  copyFileSync(source, join(output, path));
  record(path);
}

function encode(source, path, options) {
  const destination = join(output, path);
  mkdirSync(dirname(destination), { recursive: true });
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', source, ...options, destination],
    { stdio: 'inherit' });
  record(path);
}

// Reuse the cached MP4 when the original LFS object has not changed.
// Bump the version in the filename if the encoding settings change.
function video(source) {
  const pointer = execFileSync('git', ['show', ':' + source], { encoding: 'utf8' });
  const oid = pointer.match(/^oid sha256:([a-f0-9]{64})$/m)?.[1];
  if (!oid) throw new Error('Expected a Git LFS video: ' + source);
  const file = source.replace(/\.mp4$/, '.v1-' + oid.slice(0, 12) + '.mp4');
  html = html.replaceAll(source, file);
  if (previous && existsSync(join(previous, file))) {
    copy(file, join(previous, file));
    return;
  }
  if (statSync(source).size < 1024) {
    execFileSync('git', ['lfs', 'pull', '--include=' + source, '--exclude='], { stdio: 'inherit' });
  }
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', source], { encoding: 'utf8' }));
  // Reserve room for the original AAC track, container overhead and bitrate peaks.
  const rate = Math.min(5500, Math.floor(750000 / duration) - 384);
  if (!(rate > 0)) throw new Error('Invalid or overly long video: ' + source);
  const codecs = statSync(source).size < 50 * 1024 * 1024
    ? ['-c', 'copy']
    : ['-vf', "scale='min(iw,1920)':-2", '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
       '-preset', 'fast', '-crf', '22', '-maxrate', rate + 'k', '-bufsize', 2 * rate + 'k', '-c:a', 'copy'];
  console.log('Preparing ' + source);
  encode(source, file, ['-map', '0:v:0', '-map', '0:a:0?', ...codecs, '-movflags', '+faststart']);
}

// Package only tracked assets used by HTML, CSS and the app manifest.
const tracked = new Set(execFileSync('git', ['ls-files', '-z', '--', 'app'], { encoding: 'utf8' }).split('\0'));
const assets = new Set(Array.from((html + library).matchAll(/(?:href|src|poster)="(app\/[^"?#]+)/g), m => m[1]));
assets.add('app/img/favicon/og-image.png');
// Game icons and portrait seals are also used independently of the current project list.
for (const path of tracked) if (/^app\/img\/(treasures|stickers)\/[a-z-]+\.svg$/.test(path)) assets.add(path);
for (const path of assets) {
  if (!tracked.has(path) || !/^app\/(css|fonts|img|js|videos)\//.test(path)) {
    throw new Error('Unexpected or untracked asset: ' + path);
  }
  if (path.endsWith('.css')) {
    const css = readFileSync(path, 'utf8');
    for (const [, url] of css.matchAll(/url\(\s*["']?([^"')?#\s]+)/g)) {
      const asset = posix.join(posix.dirname(path), url);
      if (tracked.has(asset)) assets.add(asset);
    }
  }
  if (path.endsWith('.webmanifest')) {
    for (const icon of JSON.parse(readFileSync(path, 'utf8')).icons) {
      assets.add(posix.join(posix.dirname(path), icon.src));
    }
  }
  if (/^app\/videos\//.test(path)) {
    if (path.endsWith('.mp4')) video(path);
  } else if (/^app\/img\/(works|video-posters)\/.*\.(jpg|png)$/i.test(path)) {
    const target = path.replace(/\.\w+$/, '.webp');
    // Keep large slides available for the viewer. Cover art is only used in the grid.
    const slide = /^app\/img\/works\/[^/]+\/[^/]+$/.test(path);
    const cover = /^app\/img\/works\/\d+\.png$/.test(path);
    const width = cover ? 800 : path.includes('/video-posters/') ? 1280 : 2560;
    const scale = slide
      ? "scale='min(iw,1920)':'min(ih,1200)':force_original_aspect_ratio=decrease"
      : "scale='min(iw," + width + ")':-2";
    encode(path, target, ['-frames:v', '1', '-vf', scale,
      '-c:v', 'libwebp', '-quality', slide ? '84' : '88']);
    if (slide) {
      // Small spreads can load while scrolling without fetching the full viewer image.
      const page = target.replace(/\.webp$/, '.page.webp');
      const previewScale = "scale='min(iw,960)':'min(ih,760)':force_original_aspect_ratio=decrease";
      encode(path, page, ['-frames:v', '1', '-vf', previewScale, '-c:v', 'libwebp', '-quality', '82']);
      html = html.replaceAll('src="' + path + '"', 'src="' + target + '" data-page-src="' + page + '"');
    }
    html = html.replaceAll(path, target);
  } else if (/\.(css|js|eot|ttf|woff2?|svg|ico|webmanifest|webp|png|jpe?g)$/i.test(path)) {
    copy(path);
  }
}

copy('games.html');
copy('favicon.ico');
copy('LICENSE');
for (const font of ['fredoka', 'lilita-one', 'zcool-titles']) {
  copy('app/fonts/snowelle/' + font + '-OFL.txt');
}
writeFileSync(join(output, 'index.html'), html);
record('index.html');
for (const [, path] of (html + library).matchAll(/(?:href|src|poster)="(app\/[^"?#]+)/g)) {
  if (!existsSync(join(output, path))) throw new Error('Missing asset: ' + path);
}
console.log('Total site size: ' + Math.ceil(bytes / 1000000) + ' MB');
if (bytes >= 1000000000) throw new Error('Site exceeds the GitHub Pages size limit');
