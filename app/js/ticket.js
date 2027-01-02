import { lang, t } from './i18n.js?v=pop1';
import { label } from './collection.js?v=plum1';
import { effect, motionEnabled } from './motion.js?v=motion2';

function unfold(node, origin) {
  if (!motionEnabled()) return;
  const box = node.getBoundingClientRect();
  const x = origin ? origin.left + origin.width / 2 - box.left - box.width / 2 : 0;
  const y = origin ? origin.top + origin.height / 2 - box.top - box.height / 2 : 0;
  effect(node, [
    { transform: 'translate(' + x + 'px,' + y + 'px) scale(.12) rotate(-22deg)', opacity: .3 },
    { transform: 'scale(1.05) rotate(3deg)', opacity: 1, offset: .68 },
    { transform: 'scale(.98) rotate(-1deg)', offset: .86 },
    { transform: 'none' }
  ], { duration: 470, easing: 'ease-out' });
}

// The atlas and the two text clues on games.html share one perforated ticket.
export function ticketRoom({ onAtlas, reset, onClose } = {}) {
  const dialog = document.getElementById('play-room');
  const prize = document.createElement('section');
  prize.className = 'prize';
  prize.hidden = true;
  prize.setAttribute('aria-labelledby', 'prize-title');
  prize.innerHTML = `
    <div class="prize-paper">
      <div class="prize-picture">
        <img class="prize-cover" alt="" width="768" height="1024">
        <span class="ticket-letter" aria-hidden="true"></span>
      </div>
      <div class="perforation"></div>
      <div class="ticket-copy">
        <div class="prize-no">Snowelle <span class="prize-num"></span></div>
        <h2 id="prize-title" tabindex="-1"></h2>
        <p class="prize-hook"></p>
        <div class="ticket-foot"><div class="barcode"></div><span class="ticket-earned"></span></div>
      </div>
    </div>
    <img class="prize-stamp" width="160" height="160" alt="">
    <div class="prize-actions">
      <button type="button" class="enlarge-art"></button>
      <button type="button" class="atlas-prize"></button>
      <button type="button" class="keep-looking"></button>
    </div>`;
  dialog.querySelector('.play-inner').append(prize);
  const get = selector => prize.querySelector(selector);
  const cover = get('.prize-cover');
  const seal = get('.prize-stamp');
  const enlarge = get('.enlarge-art');
  const back = get('.atlas-prize');
  const resume = get('.keep-looking');
  const title = get('#prize-title');
  let item, nextStep;

  function show(section, origin) {
    reset?.();
    for (const view of dialog.querySelectorAll('.play-inner > section')) view.hidden = view !== section;
    dialog.dataset.view = section === prize ? 'prize' : 'atlas';
    dialog.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    section.querySelector('h2').focus({ preventScroll: true });
    unfold(section, origin);
  }

  function zoom(on) {
    prize.classList.toggle('magnified', on);
    enlarge.textContent = on ? t('Back to stamp', '返回邮票') : t('Enlarge portrait', '放大立绘');
    enlarge.setAttribute('aria-pressed', String(on));
    dialog.scrollTop = 0;
  }

  function ticket(shelf, selected, fresh = false, origin) {
    const { items, group, seen } = shelf;
    nextStep = undefined;
    prize.querySelectorAll('.challenge, .quest-status, .replay-puzzle, .extra-clue').forEach(node => node.remove());
    delete prize.dataset.puzzle;
    const lit = seen.has(selected);
    const portrait = group === 'portraits';
    const game = group === 'games';
    const num = items.indexOf(selected) + 1;
    const name = game && !lit ? t(...selected.clue) : label(selected);
    item = selected;
    zoom(false);
    prize.dataset.group = group;
    prize.classList.toggle('locked', !lit);
    prize.style.setProperty('--accent', selected.color);
    cover.src = selected.cover || selected.stamp;
    cover.alt = portrait ? t('Snowelle · ', '夏雪儿 · ') + name : '';
    seal.src = selected.seal || (game ? 'app/img/stickers/star.svg' : selected.stamp);
    get('.ticket-letter').textContent = lit ? Array.from(name)[0] : '?';
    get('.prize-num').textContent = String(num).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
    title.textContent = name;
    title.classList.toggle('long-name', name.length > 23 || (lang() === 'zh' && name.length > 9));
    get('.prize-hook').textContent = !lit
      ? (game ? t(...selected.hint) : t('Play this card in My work, or view the project to collect its stamp.', '在「我的作品」中打出这张手牌，或查看作品详情，就能点亮这枚邮票。'))
      : selected.card ? selected.card.querySelector('.teaser')?.textContent || selected.card.querySelector('.kind').textContent
        : t(...selected.note);
    get('.ticket-earned').textContent = !lit ? t('Clue', '寻找线索')
      : (fresh ? t('New stamp!', '新邮票！') : t('Collected', '已收藏')) + ' ' + seen.size + '/' + items.length;
    back.textContent = onAtlas && dialog.dataset.view === 'atlas' && dialog.open
      ? t('Back to atlas', '返回图鉴') : t('Game Atlas', '查看图鉴');
    resume.textContent = onAtlas ? t('Keep exploring', '继续探索') : t('Back to list', '返回清单');
    enlarge.hidden = !portrait;
    show(prize, origin);
    effect(seal, [
      { transform: 'rotate(31deg) scale(2.35)', opacity: 0 },
      { transform: 'rotate(-9deg) scale(.78)', opacity: 1, offset: .55 },
      { transform: 'rotate(6deg) scale(1.12)', offset: .8 },
      { transform: 'none' }
    ], { delay: 230, duration: 380, easing: 'ease-in', fill: 'backwards' });
    return prize;
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    onClose?.();
  }

  enlarge.addEventListener('click', () => zoom(!prize.classList.contains('magnified')));
  back.addEventListener('click', () => {
    if (onAtlas) onAtlas(item);
    else location.href = './?lang=' + lang() + '#atlas';
  });
  resume.addEventListener('click', () => {
    close();
    nextStep?.();
  });
  dialog.querySelector('.leave-play').addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!prize.hidden && prize.classList.contains('magnified')) zoom(false);
    else close();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  return {
    ticket, show, close,
    guide(text, action) {
      resume.textContent = text;
      nextStep = action;
    }
  };
}
