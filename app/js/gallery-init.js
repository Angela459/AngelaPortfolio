import { t } from './i18n.js?v=pop1';
import { effect, motionEnabled } from './motion.js?v=pop1';

const gallery = document.querySelector('.gallery');
const screen = gallery.querySelector('.screen');
const counter = gallery.querySelector('.count');
const dots = gallery.querySelector('.gallery-dots');
const viewer = document.querySelector('#viewer');
const stage = viewer.querySelector('.viewer-stage');
const image = new Image();
image.alt = '';
stage.append(image);
const zoom = viewer.querySelector('.zoom');

function wrap(index, length) {
  return (index + length) % length;
}

function count(index, length) {
  return [index + 1, length].map(n => String(n).padStart(2, '0')).join(' / ');
}

// Each project owns its listeners and its slideshow clock, including those on the shared dialog.
export function mountGallery(shots) {
  const controller = new AbortController();
  const { signal } = controller;
  const on = (node, type, fn, options) => node.addEventListener(type, fn, { ...options, signal });
  const slides = [...shots.querySelectorAll('img')];
  const boards = [...document.querySelectorAll('.board img')];
  const portrait = slides[0].height > slides[0].width;
  const auto = document.createElement('button');
  auto.type = 'button';
  auto.className = 'icon-button slideshow';
  auto.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-pause"/></svg>';
  gallery.querySelector('.next').before(auto);
  gallery.classList.toggle('portrait', portrait);
  screen.prepend(shots);
  let active = 0;
  let collection = slides;
  let zoomed = false;
  let visible = false;
  let playing = motionEnabled();
  let timer;
  let dragging;
  let moved = false;
  let swiped = false;

  function labels() {
    [...dots.children].forEach((dot, i) => {
      dot.setAttribute('aria-label', t('Show image ' + (i + 1), '查看第 ' + (i + 1) + ' 张图'));
    });
    const label = playing ? t('Pause slideshow', '暂停轮播') : t('Play slideshow', '开始轮播');
    auto.setAttribute('aria-label', label);
    auto.title = label;
    auto.querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
    counter.setAttribute('aria-live', playing ? 'off' : 'polite');
    zoom.setAttribute('aria-label', zoomed ? t('Zoom out', '缩小') : t('Zoom in', '放大'));
  }

  function clock() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden && !viewer.open) {
      timer = setTimeout(() => show(active + 1, false), 6500);
    }
  }

  function setPlaying(enabled) {
    playing = enabled;
    labels();
    clock();
  }

  function expand(value) {
    zoomed = value;
    viewer.classList.toggle('zoomed', value);
    labels();
    if (!value) {
      image.style.removeProperty('width');
      image.style.removeProperty('height');
      return;
    }
    const ratio = image.naturalWidth / image.naturalHeight || 1;
    const width = Math.min(stage.clientWidth, stage.clientHeight * ratio);
    const scale = Math.max(2, Math.min(3.6, image.naturalWidth / width));
    image.style.width = width * scale + 'px';
    image.style.height = width * scale / ratio + 'px';
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
  }

  function show(index, manual = true) {
    if (manual) setPlaying(false);
    const direction = index >= active ? 1 : -1;
    active = wrap(index, collection.length);
    const source = collection[active];
    if (collection === slides) {
      slides.forEach((slide, i) => {
        const side = i === wrap(active - 1, slides.length) ? 'left' :
          i === wrap(active + 1, slides.length) ? 'right' : '';
        slide.hidden = i !== active && !(portrait && side);
        slide.setAttribute('aria-hidden', String(i !== active));
        slide.className = i === active ? 'central' : side;
        dots.children[i].setAttribute('aria-pressed', String(i === active));
      });
      counter.textContent = count(active, slides.length);
      if (!viewer.open) {
        effect(source, [
          { opacity: .42, transform: 'translateX(' + (8 * direction) + '%) scale(.96)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 310, easing: 'ease-out' });
      }
    }
    if (viewer.open) {
      expand(false);
      viewer.querySelector('.viewer-count').textContent = count(active, collection.length);
      image.alt = source.alt;
      image.src = source.src;
      effect(image, [{ opacity: .5 }, { opacity: 1 }], { duration: 170 });
    }
    clock();
  }

  function enlarge(group, index) {
    setPlaying(false);
    collection = group;
    viewer.showModal();
    show(index);
  }

  function resetViewer() {
    expand(false);
    image.removeAttribute('src');
    collection = slides;
    active = slides.findIndex(slide => slide.classList.contains('central'));
  }

  slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    on(dot, 'click', () => show(i));
    dots.append(dot);
  });
  boards.forEach((board, i) => {
    on(board.closest('a'), 'click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      enlarge(boards, i);
    });
  });

  on(screen, 'click', () => { if (!swiped) enlarge(slides, active); });
  on(auto, 'click', () => setPlaying(!playing));
  on(viewer.querySelector('.close'), 'click', () => viewer.close());
  on(viewer, 'close', resetViewer);
  on(viewer, 'click', event => { if (event.target === viewer) viewer.close(); });
  on(zoom, 'click', () => expand(!zoomed));
  on(image, 'click', () => { if (!swiped && !moved) expand(!zoomed); });
  on(window, 'resize', () => { if (viewer.open && zoomed) expand(true); });

  for (const group of [gallery, viewer]) {
    on(group.querySelector('.prev'), 'click', () => show(active - 1));
    on(group.querySelector('.next'), 'click', () => show(active + 1));
  }
  on(document, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || zoomed) return;
    if (!viewer.open && (!visible || event.target.matches('video, input, textarea, [contenteditable]'))) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  for (const area of [screen, stage]) {
    let start;
    on(area, 'touchstart', event => {
      swiped = false;
      start = !zoomed && event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    on(area, 'touchend', event => {
      if (!start || zoomed) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swiped = true;
        show(active + (dx < 0 ? 1 : -1));
      }
      start = null;
    }, { passive: true });
    on(area, 'pointerdown', () => { swiped = false; });
  }

  // At full size allow natural touch scrolling and click-and-drag panning with a mouse.
  on(image, 'dragstart', event => event.preventDefault());
  on(image, 'pointerdown', event => {
    moved = false;
    if (!zoomed || event.pointerType !== 'mouse') return;
    dragging = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    image.setPointerCapture(event.pointerId);
  });
  on(image, 'pointermove', event => {
    if (!dragging || !zoomed) return;
    const dx = event.clientX - dragging.x;
    const dy = event.clientY - dragging.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    stage.scrollLeft = dragging.left - dx;
    stage.scrollTop = dragging.top - dy;
  });
  on(image, 'lostpointercapture', () => { dragging = undefined; });

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    clock();
  }, { threshold: .15 });
  observer.observe(gallery);
  on(document, 'visibilitychange', clock);
  on(document, 'languagechange', labels);
  on(document, 'motionchange', () => setPlaying(motionEnabled()));
  labels();
  show(0, false);

  return () => {
    clearTimeout(timer);
    observer.disconnect();
    controller.abort();
    if (viewer.open) {
      viewer.close();
      resetViewer();
    }
    shots.remove();
    dots.replaceChildren();
    auto.remove();
  };
}
