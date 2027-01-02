# Snowelle

[中文作品集](https://snowelleportfolio.github.io/?lang=zh) · [English portfolio](https://snowelleportfolio.github.io/?lang=en) · [作品旅行册](https://snowelleportfolio.github.io/?lang=zh#works) · [我玩过的游戏](https://snowelleportfolio.github.io/games.html?lang=zh) · [游戏图鉴](https://snowelleportfolio.github.io/?lang=zh#atlas)

## 新增、删除和排序作品

所有作品都在 [index.html](index.html) 的 `.project-grid` 内。一个 `<article class="entry">` 到对应的 `</article>` 是一件完整作品。

- **新增**　复制一个区块，或使用下面的最小示例。把 `href="?project=my-project"` 改成唯一、稳定的短名，填写标题、分类、中英文文案和素材路径。如果复制了旧项目，请移除新副本的 `data-project`，这个字段是原项目的历史网址别名。
- **删除**　移除该作品的整个区块。书签和游戏图鉴会忽略已移除的作品。原网址会回到首页。
- **排序**　移动整个区块，保持链接里的短名不变。手牌顺序、序号、前后作品、分类计数、抽牌范围、扭蛋池和收藏总数都会自动更新。无需修改首页字母或脚本。

短名使用小写英文、数字与连字符。建议定好后保留，因为分享链接、书签和图鉴进度都用它识别作品。保留原作品的 `data-project` 可继续支持过去分享的链接。

### 最小示例

把封面放到仓库里，再把下面的路径和尺寸换成自己的。只有封面也能发布。没有设置独立贴纸、书页截图或视频时，旅行册会使用封面，自动隐藏不适用的按钮。

```html
<article class="entry">
  <a class="project-card sky" data-category="games" href="?project=my-project" style="--lean:-3deg">
    <div class="cover">
      <span class="sticker" aria-hidden="true"></span>
      <img src="app/img/works/my-project/cover.jpg" width="1024" height="1400" alt="" loading="lazy">
      <span class="open-icon"><svg class="icon" aria-hidden="true"><use href="#i-diagonal"/></svg></span>
    </div>
    <h3 translate="no">My Project</h3>
    <p class="kind"><span data-zh="叙事游戏">Narrative game</span><span aria-hidden="true"> · </span>2026</p>
    <p class="teaser" data-zh="你会把这封信交给谁？">Who gets the letter?</p>
  </a>
  <template>
    <div class="project-story">
      <p data-zh="这里写项目背景和你负责的工作。">Describe the project and your contribution.</p>
    </div>
  </template>
</article>
```

### 给书页添加细节

| 想修改的地方 | 修改方式 |
| --- | --- |
| 分类 | `data-category` 可选 `games`、`vr`、`apps`。空分类自动隐藏。添加其他分类时，在 `.filters` 中加一个同名 `data-filter` 按钮。 |
| 主题色 | `project-card` 后的颜色类可选 `sky`、`peach`、`grape`、`melon`、`lime`、`honey`、`pink`、`sea`。 |
| 手牌封面、立体书纸景与出牌动画 | 手牌使用作品的原封面。在作品链接上选填 `data-scene`。可以复用 `sail`（海浪）、`deck`（扑克牌）、`beat`（节拍）、`sun`（日出）、`eclipse`（月夜）、`garden`（楼阁）、`orbit`（星轨）、`airmail`（纸飞机）。省略时使用默认卡框和星空动画。 |
| 贴纸 | 在封面容器里添加 `<img class="token" draggable="false" width="160" height="160" alt="" src="app/img/stickers/ship.svg">`，替换成你的方形透明插图。 |
| 截图 | 参照已有作品，在该区块的 `template` 内加入 `span.project-shots`。每张图填写原始宽高和双语替代文字。书页横图单张显示，竖图最多展示三张。 |
| 预览顺序 | 作品链接上可写 `data-preview="2"` 或 `data-preview="1,4,3"`，数字从 1 开始。未列出的截图会按原顺序跟上，详情页画廊的顺序不变。 |
| 视频和展板 | 参考已有模板的 `section.watch`、`section.boards`。没有对应素材时移除整段。视频放到 `app/videos/` 并通过 Git LFS 提交。 |
| 双语 | 英文写在文本节点里，对应中文写在同一元素的 `data-zh`、`data-zh-alt` 或 `data-zh-aria-label` 里。 |

## 更新「我玩过的游戏」

首页「看作品」旁的手柄按钮和顶部导航都能打开 [我玩过的游戏](games.html)，旧的 `#games` 链接也会跳到这个独立页面。这里的游戏不参与作品抽卡或图鉴收集。

清单优先排在一页。屏幕空间不足时按完整分类分成两页，可以点页码、左右滑动或按左右方向键翻页。要分享某一类，在网址末尾加上分类短名，例如 [GBA / NDS 模拟器游戏](https://snowelleportfolio.github.io/games.html?lang=zh#handheld)。

- 在对应类型的 `<ul>` 中增减或移动一行。例如 `<li data-zh="杀戮尖塔">Slay the Spire</li>`。中英文名称相同时只写 `<li>OMORI</li>`。
- 新增类型时在 `#sheet-1` 中复制整个 `section.genre`，修改类型标题和唯一的英文短名。章节的 `aria-labelledby` 与标题的 `id` 保持相同，格式为类型短名加 `-title`。
- 序号、总数和分页根据正文自动计算。每类末尾会自动加上「等」或「etc.」。同一款游戏只放在一个主要类型下，跨平台的记录合并，扩展和强化版随本体列出。

## 互动玩法

- **施法**　拖动第一屏的星星，夏雪儿会合起双手许愿。沿掌心的星线瞄准字母，松开施法。也可以直接点击字母，或点击夏雪儿随机施法。星星获得焦点后可用左右键瞄准、回车发射、Esc 取消。法术会改变沿途的符文和纸飞机尾迹，作品始终可以直接浏览。
- **出牌**　点一张手牌快速展示作品。按住蓄力或向上甩牌，松手后展开对应的漫画场景。往下拖回原位可取消。可以随时出下一张牌，不用等动画结束。
- **双卡连携**　抓起一张牌，叠到另一张牌上松手，两件作品会分别在左右页展开。抓住牌靠近手牌区的左右边缘，整排会自动滚动。点书脊上的夏雪儿拆牌，也可以直接选择其他作品。
- **抽牌**　点「抽一张」在当前分类里随机抽取。按住会摊开最多三张暗牌，左右移动挑一张，松手揭晓。只消耗最后选中的那张牌。抽完一轮后自动洗牌。
- **横向浏览**　左右甩动大图或介绍文字可切换作品。手牌放不下时，直接横滑或拖动整排。单页中点击夏雪儿看下一件，横向拖动她预选，松手打开。
- **键盘**　旅行册内用左右键切换作品，Home、End 跳到首尾。聚焦另一张手牌按 Shift + Enter 与当前作品配对。在「抽一张」上按住空格，用左右键挑暗牌，松开空格揭晓。Esc 取消拖动、收回暗牌或拆牌。
- **照片和详情**　点「翻照片」或单页中选中的手牌，可翻看同一件作品的截图。双页可以分别翻照片。点大图、标题或「看作品」打开详情，返回时保留原来的分类和配对。
- **书签**　点按或拖走书上的贴纸，将书签贴到小卡上。再次点按可取消书签，图鉴进度会保留。
- **游戏图鉴**　查看详情、翻照片、选择手牌或抽到作品会点亮对应徽章。联动出牌点亮两件作品。打开图鉴可直接查看任一作品，也能在晴空、晚霞、星夜和极光四张风景间切换。
- **回程**　点页脚的「回到顶部」，星形转场会把幸运星送回首页。系统开启「减少动态效果」时直接返回。
- **偏好**　页面默认播放动效，并跟随系统的「减少动态效果」设置。语言、当前法术、书签、图鉴进度和风景选择保存在当前浏览器。

## 本地预览与发布

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 [本地首页](http://127.0.0.1:8000/)。预览无需安装前端依赖。若本地视频只有 LFS 指针，运行 `git lfs pull` 获取原件。

`npm test` 检查项目链接、双语资料、发布资源、卡面与扇形布局、游戏清单、抽牌和甩牌规则、星星轨迹与扭蛋规则。向 `main` 推送后，[GitHub Actions](https://github.com/SnowellePortfolio/snowelleportfolio.github.io/actions) 自动生成书页预览、详情图片和视频，再发布到 GitHub Pages。原件不会被改写。

本地构建需要 Node.js、Git LFS、FFmpeg 和 FFprobe。先把新素材加入 Git，确保 `_site` 目录尚不存在，然后运行 `npm run build`。

## 文件位置

- `app/img/mage/` 中的透明 WebP 角色图按场景配套使用。首页用 `hello`、`blink` 和 `wish`，旅行册用 `reader` 和 `drowse`，图鉴入口用 `letter` 和 `thanks`，页脚用 `listen`。替换图像时保持同组人物位置一致，并检查 `journey.css` 中眼睛、法杖和掌心的定位。站外分享图是 `app/img/favicon/og-image.png`。
- 网站图标在 `app/img/favicon/color-1/icon.svg`。导航和首页按钮共用其中的 `#gamepad`。换图标时同步更新同目录的 32、180、192、512 像素 PNG、根目录的 `favicon.ico` 和两个页面的图标版本号。
- 夏雪儿的头发用鲜紫色（参照 `#9930F8`），黑斗篷配奶白色宽滚边和紫色细线。法杖和掌心发出淡紫白光。替换角色图后，同步更新 `index.html` 里所有角色图的 `?v=` 版本号，避免眨眼时闪回旧配色。
- `app/js/journey.js` 处理单页、双页和路线，`hand.js` 处理手牌、蓄力与洗牌，`flight.js` 处理手势和键盘操作，`cast.js` 编排发牌、翻牌与落牌，`scenes.js` 绘制漫画场景。`spells.js` 处理星星与符文，`motion.js` 处理角色动作和动效偏好。
- `app/js/custom.js` 处理导航，`games.js` 处理游戏清单的分页、计数和分享，`gallery-init.js` 处理画廊，`i18n.js` 处理语言。`play.js`、`machine.js`、`kinetics.js`、`atlas.js` 分别处理收集进度、扭蛋、物理和图鉴风景。更新模块的缓存版本时同步修改 HTML 中的预加载链接和脚本中的导入地址。
- `app/css/` 存放页面样式，`app/img/stickers/` 存放贴纸，`app/fonts/snowelle/` 包含本地字体和 OFL 许可。
