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

// Keep cover titles legible. Beyond this capacity, the same hand pans sideways.
export function dimensions(count, width, height) {
  const inset = Math.min(23, Math.round(width * .037));
  const min = width >= 590 && width < 750 ? 76 : 82;
  const max = Math.min(146, Math.max(90, height * .13), Math.max(91, width * .132));
  const step = Math.min(max, Math.max(min, (width - 2 * inset) / Math.max(1, count)));
  const space = Math.floor(step * 2) / 2;
  const length = Math.max(width, count * space + 2 * inset);
  return { step: space, length, inset: (length - count * space) / 2 };
}

export function gestureStep(pixels, width, velocity) {
  const threshold = Math.max(30, Math.min(88, width * .115));
  const flick = Math.abs(pixels) >= 16 && Math.abs(velocity) > .45 && velocity * pixels > 0;
  return Math.abs(pixels) >= threshold || flick ? -Math.sign(pixels) : 0;
}

function makeCard(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hand-card';
  button.dataset.slug = item.card.dataset.slug;
  button.style.setProperty('--accent', item.color);
  button.setAttribute('aria-label', item.title);
  const paper = document.createElement('span');
  paper.className = 'hand-paper';
  paper.setAttribute('aria-hidden', 'true');
  paper.innerHTML =
    '<span class="hand-picture"></span><span class="hand-title" translate="no"></span>' +
    '<span class="hand-number"></span>' +
    '<svg class="hand-flash" viewBox="0 0 50 44"><path fill="#ff765d" d="M1 26 4 0l12 2-7 25ZM17 29 30 6l9 9-16 19ZM28 38l18-10 2 12-19 3Z"/></svg>';
  const cover = item.cover.cloneNode();
  cover.draggable = false;
  cover.alt = '';
  paper.querySelector('.hand-picture').append(cover);
  paper.querySelector('.hand-title').textContent = item.title;
  paper.querySelector('.hand-number').textContent = item.number;
  const sticker = item.card.querySelector('.token').cloneNode();
  sticker.className = 'hand-seal';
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
    const radius = Math.max(layout.step * 1.5,
      Math.min(w / 2 - layout.step / 2 - 10, layout.step * (items.length - 1) / 2));
    // Only the visible portion of a long hand needs to move as it scrolls.
    const first = Math.max(0, Math.floor((viewport.scrollLeft - layout.inset) / layout.step) - 1);
    const last = Math.min(items.length, first + Math.ceil(w / layout.step) + 3);
    for (let i = first; i < last; i++) {
      const x = Math.max(-1, Math.min(1, (center(i) - w / 2) / radius));
      const style = items[i].thumb.style;
      style.setProperty('--tilt', (x * 12).toFixed(2) + 'deg');
      style.setProperty('--bow', (x * x * layout.step * .18).toFixed(2) + 'px');
    }
    route(center(items.indexOf(active)));
  }

  function locate(item) {
    const i = items.indexOf(item);
    if (i < 0 || !layout) return;
    const x = center(i);
    const w = viewport.clientWidth;
    if (x < layout.step * .55 || x > w - layout.step * .55) {
      viewport.scrollLeft += x - w / 2;
    }
  }

  function resize() {
    if (!active || !viewport.clientWidth) return;
    layout = dimensions(items.length, viewport.clientWidth, window.innerHeight);
    row.style.width = layout.length + 'px';
    viewport.style.setProperty('--slot', layout.step + 'px');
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
