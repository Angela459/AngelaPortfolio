const key = 'AngelaPortfolio.language';
const switcher = document.querySelector('#language-switch');
const originals = new WeakMap();

export function preference(name, value) {
  try {
    if (value === undefined) return localStorage.getItem(name);
    localStorage.setItem(name, value);
  } catch {
    // Browsers with storage disabled can still use the URL and controls.
  }
}

function requested() {
  const param = new URL(location.href).searchParams.get('lang');
  const language = [param, preference(key), navigator.language].find(v => /^(zh|en)(-|$)/i.test(v));
  return /^zh/i.test(language) ? 'zh' : 'en';
}

let language = requested();
export const lang = () => language;
export const t = (english, chinese) => language === 'zh' ? chinese : english;

// Only replace leaf text and attributes, never elements such as the video player.
export function translate(root = document) {
  for (const name of ['data-zh', 'data-zh-alt', 'data-zh-aria-label']) {
    const attr = name.slice(8);
    for (const node of root.querySelectorAll('[' + name + ']')) {
      if (!originals.has(node)) originals.set(node, {});
      const saved = originals.get(node);
      if (!(name in saved)) saved[name] = attr ? node.getAttribute(attr) : node.textContent;
      const value = t(saved[name], node.getAttribute(name));
      if (attr) node.setAttribute(attr, value);
      else node.textContent = value;
    }
  }
}

export function updateMeta(card) {
  const title = card ? card.querySelector('h3').textContent + ' | Snowelle'
    : t('Snowelle | Gamer & Developer', 'Snowelle｜游戏玩家与开发者');
  const description = card ? document.querySelector('.project-story p').textContent
    : t('I play games. I make them, too. Explore my games, VR experiences and mobile apps.',
        '玩游戏，也做游戏。这里是 Snowelle 的个人作品集，收录了我开发的游戏、VR 互动体验和移动应用。');
  const url = new URL(location.pathname, location.origin);
  if (card) url.searchParams.set('project', card.dataset.slug);
  document.title = title;
  document.querySelector('link[rel="canonical"]').href = url;
  document.querySelector('meta[property="og:url"]').content = url;
  document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(m => m.content = title);
  document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')
    .forEach(m => m.content = description);
}

export function setLanguage(value) {
  language = value;
  document.documentElement.lang = t('en', 'zh-CN');
  switcher.lang = t('zh-CN', 'en');
  switcher.textContent = t('中文', 'EN');
  switcher.setAttribute('aria-label', t('切换到中文', 'Switch to English'));
  translate();
  document.dispatchEvent(new Event('languagechange'));
}

export function initLanguage() {
  setLanguage(language);
  switcher.addEventListener('click', () => {
    const next = t('zh', 'en');
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(history.state, '', url);
    preference(key, next);
    setLanguage(next);
  });
}
