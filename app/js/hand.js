// The number of projects is independent of the title letters and viewport.
export function cycle(list, current, step = 1) {
  if (!list.length) return;
  const i = list.indexOf(current);
  return list[((i + step) % list.length + list.length) % list.length];
}

// Offering a face-down hand is reversible. Only the card actually played leaves the deck.
export function makeDeck(random = Math.random) {
  let remaining = [];
  function offer(list, current, limit = 3) {
    if (list.length < 2) return list.slice();
    if (!remaining.length || (remaining.length === 1 && remaining[0] === current)) {
      remaining = list.slice();
    }
    const choices = remaining.filter(item => item !== current);
    const result = [];
    while (choices.length && result.length < limit) {
      result.push(choices.splice(Math.floor(random() * choices.length), 1)[0]);
    }
    return result;
  }
  function take(item) {
    const index = remaining.indexOf(item);
    if (index !== -1) remaining.splice(index, 1);
    return item;
  }
  return {
    offer, take,
    reset() { remaining = []; },
    draw(list, current) { return take(offer(list, current, 1)[0]); }
  };
}

// An upward flick and a stationary press can each cast a full spell.
// Moving the card back down explicitly overrides a long press.
export function charge(pull, elapsed, distance, returning = false) {
  const strength = Math.min(1, Math.max(0, pull / distance, (elapsed - 100) / 560));
  const armed = pull >= 26 || (!returning && elapsed >= 260);
  return { armed, power: armed ? strength : 0 };
}

// Width of each grip, not the painted face. Give the tilted outer cards room
// for their top corners even in a hand that scrolls past the screen edges.
export function dimensions(count, width, height) {
  const min = width >= 590 && width < 750 ? 76 : 85;
  const max = Math.min(146, Math.max(90, height * .13), Math.max(92, width * .131));
  const inset = count * min > width ? min * .5 : Math.max(30, Math.min(max * .5, (width - count * min) / 2));
  const step = Math.min(max, Math.max(min, (width - 2 * inset) / Math.max(1, count)));
  const space = Math.floor(step * 2) / 2;
  const length = Math.max(width, count * space + 2 * inset);
  return { step: space, length, inset: (length - count * space) / 2 };
}

// Shape a fan around the middle of the visible hand. A short suit has a
// shallower arc. When panning, an individual card passes through the crown.
export function fanPose(position, count, width, step) {
  const span = Math.max(0, Math.min(count - 1, width / step - 1.76));
  const x = span ? Math.max(-1, Math.min(1, (position - width / 2) / (span * step * .5))) : 0;
  const angle = Math.min(20, span * 4.75);
  return { tilt: angle * x, bow: x * x * step * Math.min(.41, span * .076) };
}

export function gestureStep(pixels, width, velocity) {
  const threshold = Math.max(30, Math.min(88, width * .115));
  const flick = Math.abs(pixels) >= 16 && Math.abs(velocity) > .45 && velocity * pixels > 0;
  return Math.abs(pixels) >= threshold || flick ? -Math.sign(pixels) : 0;
}

function makeCard(item) {
  const { slug, category, scene } = item.card.dataset;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hand-card';
  button.dataset.slug = slug;
  button.style.setProperty('--accent', item.color);
  button.setAttribute('aria-label', item.title);
  const paper = document.getElementById('spell-face').content.firstElementChild.cloneNode(true);
  paper.dataset.print = scene || 'star';
  const cover = item.cover.cloneNode();
  cover.draggable = false;
  cover.alt = '';
  paper.querySelector('.hand-art').append(cover);
  const title = paper.querySelector('.hand-title');
  title.textContent = item.title;
  // Allow the space of two Latin letters for a full-width character.
  const labelWidth = item.title.replace(/[^\x00-\x7f]/g, 'xx').length;
  title.classList.toggle('long-name', labelWidth > 17);
  const number = paper.querySelector('.hand-number');
  number.textContent = item.number;
  number.classList.toggle('hundreds', item.number.length > 2);
  paper.querySelector('.hand-kind').textContent = { games: 'GAME', vr: 'VR', apps: 'APP' }[category] || 'POP';
  const sticker = item.card.querySelector('.token').cloneNode();
  sticker.className = 'hand-seal';
  sticker.alt = '';
  paper.append(sticker);
  button.append(paper);
  return button;
}

export function mountHand(viewport, books, route) {
  const row = viewport.querySelector('.hand-row');
  let items = [];
  let layout;
  let active;
  let pending;
  for (const item of books) {
    item.thumb = makeCard(item);
    item.paper = item.thumb.firstElementChild;
    row.append(item.thumb);
  }

  function center(index) {
    return layout.inset + (index + .5) * layout.step - viewport.scrollLeft;
  }

  function arrange() {
    pending = 0;
    if (!layout || !active || !viewport.clientWidth) return;
    const w = viewport.clientWidth;
    // Only the visible portion of a long hand needs to move as it scrolls.
    const first = Math.max(0, Math.floor((viewport.scrollLeft - layout.inset) / layout.step) - 1);
    const last = Math.min(items.length, first + Math.ceil(w / layout.step) + 3);
    for (let i = first; i < last; i++) {
      const { tilt, bow } = fanPose(center(i), items.length, w, layout.step);
      const style = items[i].thumb.style;
      style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
      style.setProperty('--bow', bow.toFixed(2) + 'px');
    }
    route(center(items.indexOf(active)));
  }

  function locate(item) {
    const i = items.indexOf(item);
    if (i < 0 || !layout) return;
    const x = center(i);
    const w = viewport.clientWidth;
    if (x < layout.step * .68 || x > w - layout.step * .68) {
      viewport.scrollLeft += x - w / 2;
    }
  }

  function resize() {
    if (!active || !viewport.clientWidth) return;
    layout = dimensions(items.length, viewport.clientWidth, window.innerHeight);
    row.style.width = layout.length + 'px';
    viewport.parentElement.style.setProperty('--slot', layout.step + 'px');
    locate(active);
    arrange();
  }

  function select(item) {
    if (active) active.thumb.setAttribute('aria-pressed', 'false');
    active = item;
    if (!item) return;
    item.thumb.setAttribute('aria-pressed', 'true');
    locate(item);
    arrange();
  }

  function filter(list, item) {
    items = list;
    viewport.hidden = items.length === 0;
    for (const book of books) {
      book.thumb.hidden = book.card.hidden;
      book.thumb.setAttribute('aria-pressed', String(book === item));
    }
    active = item;
    resize();
  }

  viewport.addEventListener('scroll', () => {
    if (!pending) pending = requestAnimationFrame(arrange);
  }, { passive: true });

  return {
    select, filter, resize, locate,
    atPointer(x) {
      const local = x - viewport.getBoundingClientRect().left + viewport.scrollLeft;
      const i = Math.floor((local - layout.inset) / layout.step);
      return items[Math.min(items.length - 1, Math.max(0, i))];
    }
  };
}
