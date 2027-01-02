import { t, preference } from './i18n.js?v=pop1';
import { label, shelfKey } from './collection.js?v=plum1';
import { motionEnabled, scrollBehavior } from './motion.js?v=motion2';
import { bends, constellation, mirror, moves, patterns, restorePuzzle, skies, trace } from './puzzles.js?v=arc1';

const puzzleIds = ['spire', 'fire', 'portal', 'rhythm'];
const storageKey = id => 'Snowelle.puzzle.' + id + '.v1';
const save = (id, state) => preference(storageKey(id), JSON.stringify(state));

function read(id) {
  let stored;
  try { stored = JSON.parse(preference(storageKey(id))); } catch { /* Recover only this puzzle. */ }
  return restorePuzzle(id, stored);
}

function el(tag, name, text) {
  const node = document.createElement(tag);
  node.className = name;
  if (text) node.textContent = text;
  if (tag === 'button') node.type = 'button';
  return node;
}

function hint(ticket, text) {
  const extra = el('details', 'extra-clue');
  extra.append(el('summary', '', t('Another hint', '再给点提示')), el('p', '', text));
  ticket.querySelector('.prize-hook').after(extra);
  return extra.lastElementChild;
}

// Puzzles replace the illustration on the same stamp ticket. The grey entry
// in the atlas gives directions, but only the actual hiding place awards it.
function challenge(ticket, id, description) {
  ticket.dataset.puzzle = id;
  const board = el('div', 'challenge');
  const status = el('p', 'quest-status');
  status.setAttribute('role', 'status');
  ticket.querySelector('.prize-picture').append(board);
  ticket.querySelector('.prize-hook').textContent = description;
  ticket.querySelector('.ticket-foot').prepend(status);
  ticket.querySelector('.ticket-earned').textContent = t('Puzzle', '解谜');
  return { board, status };
}

const moveName = action => ({
  charge: t('Full charge', '满蓄力出牌'),
  turn: t('Flip a photo', '翻一张照片'),
  pair: t('Pair cards', '双卡连携')
})[action];

function mission(room, ticket, id, state, needed) {
  const spire = id === 'spire';
  const end = spire ? needed.length : skies.length;
  const at = spire ? state.actions.filter(action => needed.includes(action)).length : state.step;
  const description = spire
    ? t('Each move adds a floor. Finish the list in My work, then tap the tower by the heading.',
      '每种动作垒一层。在「我的作品」里完成清单，再点标题旁的高塔。')
    : at < 3
      ? t('Aim the home star at the letters. A crescent rises. Snow falls, then melts in the first light.',
        '用首页的星星瞄准字母。月牙弯弯，雪花落下，直到第一束阳光把雪融化。')
      : at < end
        ? t('Rewind the atlas skies. Start with dancing green light, pass the stars and end in the last orange glow.',
          '在图鉴里倒放夜空。从舞动的绿光开始，经过满天星斗，停在最后一抹橘红。')
        : t('Take the spark to the campfire by Snowelle’s signature at the foot of the home page.',
          '火种亮了。去首页最底下，点燃 Snowelle 落款旁的篝火。');
  const { board, status } = challenge(ticket, id, description);
  const list = el('ol', 'quest-steps');
  if (spire) {
    for (const action of needed) list.append(el('li', state.actions.includes(action) ? 'done' : '', moveName(action)));
    const help = {
      charge: t('Hold until the border fills and release, or use Shift + Space.', '按住手牌等边框蓄满再松开，或按 Shift 加空格。'),
      turn: t('Flip a photo in any project.', '点作品图下方的「翻照片」。'),
      pair: t('Drag one card onto another or press Shift + Enter.', '把一张牌拖到另一张上，或按 Shift 加回车。')
    };
    if (at < end) hint(ticket, needed.filter(name => !state.actions.includes(name)).map(name => help[name]).join(' '));
  } else {
    const names = [t('Moon','新月'), t('Snow','初雪'), t('Sun','日出'),
      t('Aurora','极光'), t('Night','星夜'), t('Sunset','晚霞')];
    for (const [i, name] of names.entries()) {
      list.append(el('li', at > i ? 'done' : '', at > i ? name : '?'));
    }
    if (at < 3) hint(ticket, t('Tap the n, the o and the first l in Snowelle, in that order. Let the star land after each tap.',
      '依次点 Snowelle 里的 n、o 和第一个 l。每次等星星落下再点下一个。'));
    else if (at < end) hint(ticket, t('In Game Atlas select Aurora, Night, Sunset. You keep your three star signals.',
      '在游戏图鉴里依次点「极光」「星夜」「晚霞」。选错了也保留前三个星星信号。'));
  }
  board.append(list);
  status.textContent = at === end ? t('Ready to collect', '可以收集了') : at + ' / ' + end;
  ticket.querySelector('.ticket-earned').textContent = spire ? t('My work', '我的作品') :
    at < 3 ? t('Home', '首页') : at < end ? t('Atlas', '图鉴') : t('Footer', '页脚');
  if (spire) {
    room.guide(t('Go to the hand', '去手牌区'), () => document.querySelector('.nav-link[href$="#works"]').click());
  } else if (at < 3) {
    room.guide(t('Find the star', '去找星星'), () => document.getElementById('replay').click());
  } else if (at < end) {
    ticket.querySelector('.atlas-prize').textContent = t('Change the sky', '去换风景');
  } else {
    room.guide(t('Find the fire', '去找篝火'), () => {
      const fire = document.querySelector('.ember');
      fire.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
      fire.focus({ preventScroll: true });
    });
  }
}

function pipes(ticket, state, win) {
  const { board, status } = challenge(ticket, 'portal', t(
    'Turn the tiles to guide the blue current through all nine squares and out through orange.',
    '点击方块旋转管道。让蓝色水流经过全部九格，从橙色出口流出。'));
  const grid = el('div', 'pipe-grid');
  board.append(grid);
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', t('Pipes. Arrow keys move, Enter turns.', '管道。方向键移动，回车旋转。'));
  grid.addEventListener('keydown', event => {
    const i = [...grid.children].indexOf(event.target);
    if (i < 0 || event.altKey || event.metaKey || event.ctrlKey) return;
    const step = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    if (Math.abs(step) === 1 && Math.floor(i / 3) !== Math.floor((i + step) / 3)) return;
    grid.children[i + step]?.focus();
  });
  hint(ticket, t('The blue current enters the top left. Travel right, down, then left. The orange exit is on the top right.',
    '从左上角进水，先向右，再向下，然后向左。最后从右上角出水。'));
  const points = t(['up','right','down','left'], ['上','右','下','左']);
  const { cells } = state;
  function light() {
    const { path, solved } = trace(cells);
    grid.classList.toggle('connected', solved);
    for (const [i, button] of [...grid.children].entries()) {
      button.classList.toggle('wet', path.includes(i));
      const a = points[cells[i]], b = points[(cells[i] + bends[i]) % 4];
      button.setAttribute('aria-label', t('Tile ' + (i + 1) + ', ' + a + ' and ' + b + (path.includes(i) ? ', flowing' : ''),
        '第 ' + (i + 1) + ' 格，' + a + '和' + b + (path.includes(i) ? '，已通水' : '')));
    }
    status.textContent = solved ? t('Connected!', '全线接通！') : t('Flow ', '通水 ') + path.length + ' / 9';
    if (solved) win();
  }
  for (const [i, bend] of bends.entries()) {
    const button = el('button', 'pipe-tile');
    const route = bend === 2 ? 'M24 -3V51' : 'M24 -3V12Q24 24 36 24H51';
    button.innerHTML = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<path stroke="currentColor" stroke-width="20" d="' + route + '"/>' +
      '<path class="pipe-core" stroke-width="14" d="' + route + '"/>' +
      '<path class="pipe-spark" stroke-width="3" stroke-dasharray="5 7" d="' + route + '"/></svg>';
    let rotation = cells[i];
    const point = () => { button.firstElementChild.style.rotate = (rotation * 90) + 'deg'; };
    point();
    button.addEventListener('click', () => {
      if (grid.classList.contains('connected')) return;
      cells[i] = ++rotation % 4;
      point();
      save('portal', state);
      light();
    });
    grid.append(button);
  }
  light();
}

function beats(ticket, state, win) {
  const { board, status } = challenge(ticket, 'rhythm', '');
  const help = hint(ticket, '');
  const call = el('div', 'beat-call');
  const answer = el('div', 'beat-answer');
  const pads = el('div', 'beat-pads');
  const word = hand => hand === 'L' ? t('L', '左') : t('R', '右');
  board.append(call, answer, pads);

  function prompt() {
    const notes = patterns[state.round];
    ticket.querySelector('.prize-hook').textContent = state.round
      ? t('Second bar. Read the top row backwards and swap left and right. Take your time.',
        '第二小节。把上面一行倒着读，再把左右互换。慢慢来，不限时。')
      : t('First bar. Mirror the top row. For each left, tap right and vice versa. No time limit.',
        '第一小节。像照镜子一样，看上面一行，见左敲右，见右敲左。不限时。');
    help.textContent = state.round
      ? t('Start at the last beat. L becomes R, then R becomes L. You can use the A and D keys.',
        '从最后一拍往前看。最右的「左」要敲右，前一拍「右」要敲左。也可以按 A 和 D。')
      : t('L R L L becomes R L R R. Try A and D on a keyboard.', '左、右、左、左，敲成右、左、右、右。也可以按 A 和 D。');
    call.replaceChildren(...[...notes].map((hand, i) => {
      const beat = el('span', 'beat-' + hand, word(hand));
      beat.style.animationDelay = (state.round ? notes.length - i - 1 : i) * .34 + 's';
      return beat;
    }));
  }
  function echo() {
    const notes = patterns[state.round];
    answer.replaceChildren(...[...notes].map((_, i) => {
      const hand = state.taps[i];
      return el('span', hand ? 'beat-' + hand : '', hand ? word(hand) : '·');
    }));
    status.textContent = t('Bar ', '小节 ') + (state.round + 1) + ' / 2 · ' + state.taps.length + ' / ' + notes.length;
    for (const [i, beat] of [...call.children].entries()) {
      beat.classList.toggle('now', (state.round ? notes.length - 1 - i : i) === state.taps.length);
    }
  }
  function tap(hand) {
    const pattern = mirror(state.round);
    if (state.taps === pattern) return;
    if (pattern[state.taps.length] !== hand) {
      status.textContent = t('Try the other side', '这一拍换一边试试');
      return;
    }
    state.taps += hand;
    if (state.taps === pattern && !state.round) {
      state.round = 1;
      state.taps = '';
      prompt();
    }
    echo();
    save('rhythm', state);
    if (state.taps === mirror(state.round)) {
      status.textContent = t('Perfect!', '全对了！');
      win();
    }
  }
  for (const hand of ['L','R']) {
    const pad = el('button', 'beat-' + hand, word(hand));
    pad.setAttribute('aria-label', hand === 'L' ? t('Left · A','左 · A') : t('Right · D','右 · D'));
    pad.addEventListener('click', () => tap(hand));
    pads.append(pad);
  }
  prompt();
  echo();
  if (state.taps === mirror(state.round)) win();
}

export function initHunt(shelf, room, refresh) {
  const dialog = document.getElementById('play-room');
  const list = !!document.querySelector('#list');
  const puzzles = {};
  const cards = document.querySelectorAll('.entry .project-card').length;
  const available = {
    turn: !!document.querySelector('.turn-page:not([hidden])'), charge: cards > 0, pair: cards > 1
  };
  const needed = moves.filter(name => available[name]);
  const entries = [...document.querySelectorAll('button[data-find]')].map(button => {
    const game = shelf.items.find(item => item.id === button.dataset.find);
    if (!list) {
      const picture = new Image();
      picture.src = game.stamp;
      picture.alt = '';
      picture.draggable = false;
      button.append(picture);
    }
    button.addEventListener('click', () => inspect(game, button.getBoundingClientRect(), 'hiding-place'));
    return { button, game };
  });

  const active = id => puzzles[id].replay || !shelf.seen.has(shelf.items.find(item => item.id === id));
  const ready = id => id === 'spire' ? needed.every(move => puzzles.spire.actions.includes(move))
    : id === 'fire' && puzzles.fire.step === skies.length;
  const toast = el('div', 'hunt-note');
  toast.setAttribute('role', 'status');
  let timer;

  function announce(text, host = dialog.open ? dialog : document.body) {
    if (toast.parentElement !== host) host.append(toast);
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 3350);
  }

  function update() {
    for (const { button, game } of entries) {
      const { id } = game;
      const seen = shelf.seen.has(game);
      const solved = ready(id);
      const challenge = puzzleIds.includes(id) && active(id) && !solved;
      button.classList.toggle('found', seen);
      button.classList.toggle('ready', solved && active(id));
      const name = seen || list ? label(game) : t(...game.clue);
      const action = challenge ? t('Solve puzzle', '解谜') : seen ? t('View stamp', '查看邮票') : t('Collect stamp', '收集邮票');
      button.setAttribute('aria-label', name + ' · ' + action);
    }
    refresh?.();
  }

  function sync(event) {
    shelf.restore();
    for (const id of puzzleIds) {
      if (event?.key && event.key !== storageKey(id)) continue;
      const updated = read(id);
      if (!puzzles[id]) puzzles[id] = updated;
      else if (preference(storageKey(id)) != null) Object.assign(puzzles[id], updated);
    }
    update();
  }

  function withReplay(game, fresh, origin) {
    const ticket = room.ticket(shelf, game, fresh, origin);
    if (puzzleIds.includes(game.id) && shelf.seen.has(game)) {
      const again = el('button', 'replay-puzzle', t('Play puzzle', '挑战谜题'));
      again.addEventListener('click', () => {
        puzzles[game.id] = restorePuzzle(game.id, { replay: true });
        save(game.id, puzzles[game.id]);
        update();
        inspect(game, undefined, 'again');
      });
      ticket.querySelector('.prize-actions').prepend(again);
    }
  }

  function inspect(game, origin, source = 'atlas') {
    toast.hidden = true;
    if (list) preference(shelfKey, 'games');
    const { id } = game;
    const direct = source === 'hiding-place';
    const quest = id === 'spire' || id === 'fire';
    const pending = puzzleIds.includes(id) && active(id);
    if (pending && quest && (!direct || !ready(id))) {
      return mission(room, room.ticket(shelf, game, false, origin), id, puzzles[id], needed);
    }
    if (pending && !quest && (direct || source === 'again')) {
      const ticket = room.ticket(shelf, game, false, origin);
      const render = id === 'portal' ? pipes : beats;
      const state = puzzles[id];
      render(ticket, state, () => {
        // Record the win before the celebration so even an immediate Back keeps it.
        const board = ticket.querySelector('.challenge');
        state.replay = false;
        save(id, state);
        const fresh = shelf.collect(game);
        update();
        setTimeout(() => {
          if (board.isConnected && dialog.open && !ticket.hidden) withReplay(game, fresh);
        }, motionEnabled() ? 480 : 0);
      });
      return;
    }
    if (direct && puzzles[id]?.replay) {
      puzzles[id].replay = false;
      save(id, puzzles[id]);
    }
    const fresh = direct && shelf.collect(game);
    if (direct) update();
    withReplay(game, fresh, origin);
  }

  function move(action) {
    const state = puzzles.spire;
    if (!active('spire') || !needed.includes(action) || state.actions.includes(action)) return;
    state.actions.push(action);
    save('spire', state);
    update();
    const total = state.actions.filter(name => needed.includes(name)).length;
    const short = innerWidth < 621;
    const progress = t('Tower ', '高塔 ') + total + '/' + needed.length;
    const complete = short ? t('Tap tower!', '点高塔！') : t('Tower ready! Tap it.', '高塔建好了，点一点！');
    announce(ready('spire') ? complete : short ? progress : progress + ' · ' + moveName(action),
      document.querySelector('.tower'));
  }

  function sky(source, choice) {
    if (!active('fire')) return;
    const state = puzzles.fire;
    const step = constellation(state.step, source, choice);
    if (state.step === step) return;
    const missed = state.step > step;
    state.step = step;
    save('fire', state);
    update();
    if (ready('fire')) announce(t('Spark found! Return to the campfire in the footer.', '拿到火种！回到页脚的篝火旁。'));
    else if (step === 3 && !missed) announce(t('Three signals! Rewind the skies in Game Atlas.', '收到三个信号！去图鉴里倒放夜空。'));
    else if (missed) announce(step >= 3 ? t('Sky reset. The three star signals are safe.', '夜空重置，三个星星信号还在。')
      : t('Signal lost. Check the campfire clue.', '信号中断，看看篝火的线索。'));
    else announce(t('Campfire signal ', '篝火信号 ') + step + '/6');
  }

  document.querySelector('.papers')?.addEventListener('click', event => {
    const paper = event.target.closest('[data-paper]');
    if (paper) sky('paper', paper.dataset.paper);
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const pad = { KeyA: 'L', KeyD: 'R' }[event.code];
    if (pad) dialog.querySelector('.prize:not([hidden]) .beat-pads .beat-' + pad)?.click();
  });
  dialog.addEventListener('close', () => { toast.hidden = true; });
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  document.addEventListener('languagechange', () => { toast.hidden = true; update(); });
  sync();
  return { inspect, move, sky };
}
