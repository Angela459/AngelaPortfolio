import { preference, t } from './i18n.js?v=pop1';

// Stable IDs let the two pages share discoveries without changing old book saves.
export const shelfKey = 'Snowelle.atlas.shelf.v1';
const keys = {
  works: 'Snowelle.stickers.v1',
  portraits: 'Snowelle.portraits.v1',
  games: 'Snowelle.games.v1'
};

export const portraits = [
  {
    id: 'hello', color: '#ffcb5d', seal: 'star',
    title: ['First hello', '初次见面'],
    note: ['She straightens her cape and gives a little nod from the open book.', '夏雪儿抚平斗篷的白边，站在摊开的书上，轻轻点了点头。']
  },
  {
    id: 'wish', color: '#cebbff', seal: 'star',
    title: ['A quiet wish', '闭眼许愿'],
    note: ['As the star lifts off, she cups her hands. This wish is hers to keep.', '星星飞出去的时候，她把双手合在一起。这个愿望，先不说给别人听。']
  },
  {
    id: 'reader', color: '#87dffc', seal: 'cards',
    title: ['One more page', '再看一页'],
    note: ['The book has already taken flight. She’s still finishing the last line.', '书已经飞起来了，她还在读刚才那一页的最后一行。']
  },
  {
    id: 'letter', color: '#ffb2cd', seal: 'mail',
    title: ['A letter for you', '给你的一封信'],
    note: ['She’s trying to hand you an envelope without meeting your eyes.', '想把信交到你手里，又有点不好意思抬头。']
  },
  {
    id: 'listen', color: '#8fe8cb', seal: 'time',
    title: ['All ears', '我在听'],
    note: ['She peeks over the edge. Take your time, she’s listening.', '她从纸边探出头来。慢慢说，她有在认真听。']
  }
].map(item => ({
  ...item, group: 'portraits', stamp: 'app/img/mage/' + item.id + '.webp?v=violet1',
  seal: 'app/img/stickers/' + item.seal + '.svg'
}));

export const games = [
  {
    id: 'glider', color: '#7addfa',
    title: ['The Legend of Zelda: Breath of the Wild', '塞尔达传说：旷野之息'],
    clue: ['A warm updraft', '乘风而起'],
    hint: ['Look for a striped glider between the big letters and the flying star on the opening page.', '首页的大字和星星之间，飘着一架条纹滑翔伞。'],
    note: ['Leap from the ridge. Let the wind decide where to land.', '从山尖一跃而下，落脚的地方就交给风来决定。']
  },
  {
    id: 'spire', color: '#ff9e95',
    title: ['Slay the Spire', '杀戮尖塔'],
    clue: ['The crooked tower', '歪歪的高塔'],
    hint: ['A tower made of cards leans against the My work heading.', '在「我的作品」标题旁，找一座从卡牌里长出来的塔。'],
    note: ['A little taller with each card. Which one would you leave behind?', '每选一张牌，塔就高一层。这一层，要不要跳过？']
  },
  {
    id: 'thread', color: '#ffa4c8',
    title: ['It Takes Two', '双人成行'],
    clue: ['Two loose ends', '两根线头'],
    hint: ['Stack two different project cards. Find the knot where their pages meet. Shift + Enter works too.', '把一张作品手牌叠到另一张上，找找双页书脊上的线结。键盘也能用 Shift + 回车叠牌。'],
    note: ['Two threads travel through the book and meet at the spine.', '两根线各自穿过书页，最后在书脊上打了一个结。']
  },
  {
    id: 'bench', color: '#b5b5ff',
    title: ['Hollow Knight', '空洞骑士'],
    clue: ['A place to rest', '歇歇脚'],
    hint: ['Just past the hand of cards, a light is on above the striped edge of the atlas.', '往下翻过手牌，在图鉴信封的条纹边上找一盏小路灯。'],
    note: ['A bench, a pool of light, and a moment to breathe before the next descent.', '坐在长椅上歇一会儿。等灯影安静下来，再往更深处去。']
  },
  {
    id: 'parcel', color: '#83e9db',
    title: ['Animal Crossing: New Horizons', '集合啦！动物森友会'],
    clue: ['Air mail', '空中来信'],
    hint: ['In the Games I’ve played section, check the sky over the handheld console.', '在首页「我玩过的游戏」那一屏，抬头看看掌机上方的天空。'],
    note: ['A red balloon drifts over the island with a tiny parcel just for you.', '红气球绕过小岛，正好把礼物送到你手上。']
  },
  {
    id: 'berry', color: '#c3e778',
    title: ['Stardew Valley', '星露谷物语'],
    clue: ['First harvest', '第一茬收成'],
    hint: ['A strawberry is growing out of the skills sheet in About me.', '「关于我」的技能表边上，有一颗草莓熟了。'],
    note: ['One tiny seed and a few rainy mornings later, the first strawberry is ready.', '从一粒种子开始，经过几个下雨的早晨，终于等到第一颗草莓。']
  },
  {
    id: 'fire', color: '#ffb465',
    title: ['Outer Wilds', '星际拓荒'],
    clue: ['The last spark', '最后一簇火'],
    hint: ['At the very bottom of the site, look for a campfire near Snowelle’s signature.', '一直走到网站最底下，在 Snowelle 的落款旁找一簇篝火。'],
    note: ['There’s still time to toast a marshmallow before the stars go out.', '在星光熄灭之前，还来得及把一颗棉花糖烤到金黄。']
  },
  {
    id: 'pom', color: '#ff938a',
    title: ['Hades', '哈迪斯'],
    clue: ['A fallen fruit', '一颗落果'],
    hint: ['Open any project and look between the previous and next links at the end.', '打开任意作品详情，翻到底，在上一个和下一个作品之间找找。'],
    note: ['Split the pomegranate. Save one bright seed for the next escape.', '掰开石榴，留一颗最亮的籽，带去下一次逃脱。']
  },
  {
    id: 'portal', color: '#8ed9ff',
    title: ['Portal 2', '传送门 2'],
    clue: ['One way in, one way out', '一进一出'],
    hint: ['On page one of the full game list, look for two colours under a puzzle game.', '打开完整游戏清单，第一页的「解谜与逻辑」里，有个名字下面藏着两种颜色。'],
    note: ['Out through orange, back through blue. The box lands before you do.', '从橙色那头出去，再从蓝色这头回来。箱子比你早一步落地。']
  },
  {
    id: 'rhythm', color: '#ffcf54',
    title: ['Rhythm Tengoku', '节奏天国'],
    clue: ['A tiny beat', '藏起来的节拍'],
    hint: ['On page two of the full game list, one GBA / NDS title is keeping time.', '完整清单的第二页，GBA / NDS 模拟器游戏里，有个名字在打拍子。'],
    note: ['A pause, a tap, then another. Even the spaces between the notes count.', '空一拍，敲一下。原来没有声音的地方，也藏着节奏。']
  }
].map(item => ({ ...item, group: 'games', stamp: 'app/img/treasures/' + item.id + '.svg' }));

export function readIds(key) {
  try {
    const saved = JSON.parse(preference(key));
    if (Array.isArray(saved)) return saved;
  } catch { /* Ignore malformed or unavailable browser data. */ }
  return [];
}

export const label = item => typeof item.title === 'string' ? item.title : t(...item.title);

export function collection(group, items) {
  const key = keys[group];
  const seen = new Set();
  const byId = new Map(items.map(item => [item.id, item]));

  function restore() {
    for (const id of readIds(key)) if (byId.has(id)) seen.add(byId.get(id));
  }
  restore();

  function collect(item) {
    if (seen.has(item) || byId.get(item.id) !== item) return false;
    restore();
    const fresh = !seen.has(item);
    seen.add(item);
    preference(key, JSON.stringify([...seen].map(entry => entry.id)));
    return fresh;
  }

  return { group, items, seen, restore, collect };
}

// The clues on the list are real game titles. Only the home page uses pictorial buttons.
export function hideGames(shelf, found, refresh) {
  const buttons = [...document.querySelectorAll('button[data-find]')];
  const entries = buttons.map(button => {
    const game = games.find(item => item.id === button.dataset.find);
    if (!button.closest('#list')) {
      const picture = new Image();
      picture.src = game.stamp;
      picture.alt = '';
      picture.draggable = false;
      button.append(picture);
    }
    button.addEventListener('click', () => {
      const fresh = shelf.collect(game);
      update();
      found(game, fresh, button);
    });
    return { button, game };
  });

  function update() {
    for (const { button, game } of entries) {
      const seen = shelf.seen.has(game);
      button.classList.toggle('found', seen);
      const name = seen || button.closest('#list') ? label(game) : t(...game.clue);
      button.setAttribute('aria-label', name + (seen ? t(' · View stamp', ' · 查看邮票') : t(' · Collect stamp', ' · 收集邮票')));
    }
    refresh?.();
  }
  function sync() {
    shelf.restore();
    update();
  }
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  document.addEventListener('languagechange', update);
  update();
}
