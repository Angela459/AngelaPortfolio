// The English text stays in index.html so the page also works without a translation.
(() => {
  'use strict';

  const zh = {
    pageTitle: 'Snowelle｜游戏玩家与开发者',
    description: 'Snowelle 的个人作品集，收录了用 Unity 开发的游戏、VR 互动体验和移动应用。',
    home: '首页',
    homeHint: '很高兴认识你',
    about: '关于我',
    aboutHint: '我的故事',
    works: '作品集',
    worksHint: '游戏、应用与创意实践',
    hello: '你好，我是一名',
    gamer: '游戏玩家',
    organizer: '活动组织者',
    designer: '设计师',
    developer: '开发者',
    welcome: '欢迎来到我的作品集。\n很高兴你能来看看！\n点击下方按钮，了解我的故事和作品。',
    explore: '开始探索',
    madeWith: '用',
    by: '制作 ·',

    aboutTitle: '从儿时的梦想走向游戏开发',
    myStory: '受儿时经历的影响，我一直很向往和朋友们聚在一起、自由自在地说笑的时光。大家可以有不同的性别、国籍和性格，因为相同的爱好走到一起，彼此平等。游戏恰好给了我这样的空间。在游戏里，我们往往可以放下现实中的利益考量，单纯地享受共同的热爱。回头看，我走上游戏开发这条路，究竟是偶然还是必然？我也说不准。',
    engineering: '软件工程',
    management: '项目管理',
    events: '活动组织',
    gameDesign: '游戏设计',
    innovative: '创新设计',
    innovativeText: '从实际问题出发，用创意找到独特的设计方案。',
    reflective: '反思与复盘',
    reflectiveText: '回顾过去的经历，找出自己最看重的东西，带着它们继续创作。',
    storytelling: '结构化叙事',
    storytellingText: '用 STAR 方法讲清一个项目的背景、任务、行动和结果。',
    goals: '目标与成果',
    goalsText: '用具体数据衡量设计成效，也记录过程中获得的启发。',
    communication: '沟通与协作',
    communicationText: '遇到歧义时主动追问，让团队准确理解设计背后的想法。',
    vision: '创作与愿景',
    visionText: '用简洁、生动的故事，把个人成长与职业目标联系起来。',
    quote: '电子游戏并非生活的必需品，但快乐是。',
    iwata: '岩田聪',
    nintendo: '任天堂社长',

    worksTitle: '热爱开发，也享受不断学习',
    learning: '做设计时，我喜欢把问题钻研透。工作之余，我也会关注游戏和技术的新动向，常常因为好奇就动手做个小项目。对我来说，写代码的乐趣远不止完成手头的任务。哪怕没有项目在做，我也喜欢试试新技术。比如，折腾桌面宠物让我学会了搭建 Java 环境、修改注册表和配置 JSON。给微信接入聊天机器人，又让我接触到 Python 环境、服务器和 NAS。我也一直在尝试新的 AI 工具，它们给我的开发工作帮了不少忙。',
    details: '查看详情',
    overview: '项目概览',
    introduction: '项目介绍',
    video: '演示视频',
    unsupportedVideo: '你的浏览器不支持播放此视频。',
    youtube: '在 YouTube 上观看',
    layout: '作品展板',

    dreamTitle: 'Dream Pirate · 3D 互动叙事游戏',
    dreamTags: '沉浸体验 · 剧情驱动 · 互动叙事',
    dreamText: '《Dream Pirate》是一款用 Unity 开发的 3D 互动叙事游戏。玩家扮演一位上世纪末出生在中国的年轻人。他因接触盗版游戏而萌生了自己做游戏的梦想，长大后如愿进入了一家游戏公司。这家公司却最终在盗版的冲击下破产了。',
    dreamDates: '项目周期 · 2024 年 4 月至 10 月',
    dreamTech: '技术与设计 · Unity、C#、3D 建模、叙事设计',

    ringTitle: 'Inverted Ring · 三人合作奇幻卡牌游戏',
    ringTags: '合作策略 · 身份反转 · 成长主题',
    ringText: '在《Inverted Ring》中，三名玩家各自选择职业，合作探索三层地图，在抽卡对战、击败首领的过程中解锁身份反转。游戏围绕成长展开。这里没有完美的英雄，童年的幻想与成人的现实既相互冲突，又彼此依存。游戏想邀请玩家思考，接纳内心的矛盾，或许才能看见完整的自己。',
    ringDates: '项目周期 · 2025 年 4 月至 8 月',
    ringTech: '技术与设计 · 卡牌游戏设计、多人系统、平衡性设计',

    beatTitle: 'Beat Slash Block · Unity VR 节奏游戏',
    beatTags: 'VR 音游 · 动作机制 · 体感交互',
    beatText: '《Beat Slash Block》是一款用 Unity 开发的 VR 节奏游戏。我把格挡、蓄力等动作游戏机制融入节奏玩法。玩家跟随节拍，用真实的肢体动作攻击敌人，在战斗中体验音乐与动作的配合。',
    beatDates: '项目周期 · 2025 年 8 月至 12 月',
    beatTech: '技术与设计 · Unity、C#、VR 开发、节奏游戏机制',

    wakeTitle: 'WakeUpRPG · 用 Unity 将晨间日常变成游戏',
    wakeTags: 'NFC 技术 · 任务游戏化 · 晨间习惯',
    wakeText: 'WakeUpRPG 是一款利用 NFC 技术培养晨间习惯的效率应用。用户给 NFC 标签设定任务，再把它们放在床头、早餐桌等位置。每次扫描标签，应用都会触发一场特定的 RPG 战斗或挑战，让起床后的待办事项连成一段冒险，鼓励用户依次完成。',
    wakeDates: '项目周期 · 2025 年 9 月至 12 月',
    wakeTech: '技术与设计 · Unity、C#、NFC 集成、移动端开发',

    survivalTitle: 'Vampire Survivors Clone · Unity 生存游戏复刻',
    survivalTags: '生存玩法 · 局外成长 · 系统设计',
    survivalText: '我们用 Unity 复刻了《吸血鬼幸存者》。在这个六人团队里，我担任系统程序员，负责搭建数值系统、实现局外成长机制以及开发全部界面交互。游戏复现了十余种武器和配饰，支持每局 10 分钟的生存挑战。',
    survivalDates: '项目周期 · 2025 年 1 月至 5 月',
    survivalTech: '技术与设计 · Unity、C#、系统编程、界面开发、局外成长机制',

    museumTitle: 'Realm of Eastern Architecture · VR 古建博物馆',
    museumTags: '虚拟现实 · 文化遗产 · 互动博物馆',
    museumText: '《Realm of Eastern Architecture》是一款以中国传统建筑为主题的 VR 博物馆游戏。我们五人合作完成了这个项目，我负责实现全部交互，另外四名成员负责建模。玩家可以探索四个场景，亲手给瓦片上釉、为屋脊上的走兽排序，还能尝试拼装榫卯。',
    museumDates: '项目周期 · 2025 年 6 月至 10 月',
    museumTech: '技术与设计 · Unity、VR 开发、C#、交互设计、3D 建模',

    starryTitle: 'StarryTimer · 手机计时应用',
    starryTags: '移动应用 · 成长机制 · 个性化设置',
    starryText: '我用 Processing 开发了 StarryTimer，一款带有成长机制、支持个性化设置的手机计时器。每完成一次计时，夜空中就会多一颗星星。每颗星都记录着你的一次努力，日积月累，整片夜空便被点亮。',
    starryDates: '项目周期 · 2025 年 2 月至 4 月',
    starryTech: '技术与设计 · Processing、移动端开发、界面设计、成长系统',

    wemaiTitle: 'WeMai · MaiBot 微信适配器',
    wemaiTags: '微信适配 · 聊天机器人集成 · 界面自动化',
    wemaiText: 'WeMai 是聊天机器人项目 MaiBot 的微信适配器。MaiBot 在 GitHub 上已获得约 4,100 颗星。WeMai 通过自动操作微信界面来接收和转发消息，支持识别聊天中的图片，也能发送表情包。',
    wemaiDates: '项目周期 · 2025 年 11 月至 2026 年 1 月',
    wemaiTech: '技术与设计 · Python、微信 API、界面自动化、消息处理',
    github: '在 GitHub 上查看',
    explanation: '项目详解',
    aboutMaiBot: '关于 MaiBot',
    maiBotText: 'MaiBot 是一款开源的拟人化 AI 聊天机器人，希望让群聊中的对话更自然、更有温度。它借助多个模型协同工作，把自然语言处理与模拟人类思考、规划的机制结合起来。作为群聊中的虚拟伙伴，它会犯错，也会学习和成长。它能感知和表达情绪，长期记住对话，在互动中逐渐形成自己的个性，还能使用表情包、学会群友之间特有的说法。',
    architecture: '系统架构',
    architectureText: 'WeMai 负责在微信和 MaiBot 之间双向转发消息。整个系统由四个核心组件组成。',
    listener: '微信监听器',
    listenerText: '通过界面自动化监听微信消息。',
    processor: '消息处理器',
    processorText: '在微信与 MaiBot 之间转换消息格式。',
    producer: '消息队列生产者',
    producerText: '接收 MaiBot 的回复，并将其写入 Redis 队列。',
    consumer: '消息队列消费者',
    consumerText: '从 Redis 队列读取消息，再发回微信。',
    diagram: `graph TD
      A[main.py] --> B[wx_Listener.py]
      A --> C[mq_Producer.py]
      A --> D[mq_Consumer.py]
      B --> E[wx_Processer.py]
      B -->|监听微信消息| F[微信]
      E -->|转换消息格式| G[MaiBot API]
      C -->|接收 MaiBot 回复| G
      C -->|写入队列| H[Redis]
      D -->|读取队列| H
      D -->|发送消息| F`
  };

  const storageKey = 'AngelaPortfolio.language';
  const switcher = document.getElementById('language-switch');
  const buttons = switcher.querySelectorAll('button[data-lang]');

  // Keep the original nodes (including line breaks) and leave links, images,
  // players and event listeners in place while the visitor switches languages.
  const labels = Array.from(document.querySelectorAll('[data-i18n]'), element => ({
    element,
    english: Array.from(element.childNodes),
    chinese: zh[element.dataset.i18n]
  }));
  const attributes = [];
  for (const name of ['alt', 'aria-label', 'title', 'content']) {
    const source = name === 'content' ? 'data-i18n-content' : 'data-zh-' + name;
    document.querySelectorAll('[' + source + ']').forEach(element => {
      const value = element.getAttribute(source);
      attributes.push({
        element, name,
        english: element.getAttribute(name),
        chinese: name === 'content' ? zh[value] : value
      });
    });
  }

  function initialLanguage() {
    const requested = new URLSearchParams(location.search).get('lang');
    if (requested === 'zh' || requested === 'en') return requested;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch {
      // Browser privacy settings can block local storage.
    }
    return /^zh\b/i.test(navigator.language) ? 'zh' : 'en';
  }

  function applyLanguage(language) {
    const isChinese = language === 'zh';
    const locale = isChinese ? 'zh-CN' : 'en';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    }
    if (document.documentElement.lang === locale) return;

    document.documentElement.lang = locale;
    for (const { element, english, chinese } of labels) {
      if (isChinese) element.textContent = chinese;
      else element.replaceChildren(...english);
    }
    for (const { element, name, english, chinese } of attributes) {
      element.setAttribute(name, isChinese ? chinese : english);
    }
    document.dispatchEvent(new Event('portfolio:languagechange'));
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.lang;
      applyLanguage(language);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // The URL still remembers the choice on refresh.
      }
      if (location.protocol === 'https:' || location.protocol === 'http:') {
        const url = new URL(location.href);
        url.searchParams.set('lang', language);
        history.replaceState(history.state, '', url);
      }
    });
  }

  applyLanguage(initialLanguage());
  switcher.hidden = false;
})();
