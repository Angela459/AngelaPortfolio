# Snowelle

[中文作品集](https://snowelleportfolio.github.io/?lang=zh) · [English portfolio](https://snowelleportfolio.github.io/?lang=en) · [作品旅行册](https://snowelleportfolio.github.io/?lang=zh#works)

## 新增、删除和排序作品

所有作品都在 [index.html](index.html) 的 `.project-grid` 内。一个 `<article class="entry">` 到对应的 `</article>` 是一件完整作品。

- **新增**　复制一个区块，或使用下面的最小示例。把 `href="?project=my-project"` 改成唯一、稳定的短名，填写标题、分类、中英文文案和素材路径。如果复制了旧项目，请移除新副本的 `data-project`，这个字段是原项目的历史网址别名。
- **删除**　移除该作品的整个区块。书签、收藏和明信片会忽略已移除的作品。原网址会回到首页。
- **排序**　移动整个区块，保持链接里的短名不变。手牌顺序、序号、前后作品、分类计数、抽牌范围、扭蛋池和收藏总数都会自动更新。无需修改首页字母或脚本。

短名使用小写英文、数字与连字符。建议定好后保留，因为分享链接、书签、明信片和收藏进度都用它识别作品。保留原作品的 `data-project` 可继续支持过去分享的链接。角色与星星贴纸使用独立的标识，不占用项目短名。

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
| 立体书纸景 | 在作品链接上选填 `data-scene`。可以复用 `sail`、`deck`、`beat`、`sun`、`eclipse`、`garden`、`orbit`、`airmail`，也可省略。 |
| 贴纸 | 在封面容器里添加 `<img class="token" draggable="false" width="160" height="160" alt="" src="app/img/stickers/ship.svg">`，替换成你的方形透明插图。 |
| 截图 | 参照已有作品，在该区块的 `template` 内加入 `span.project-shots`。每张图填写原始宽高和双语替代文字。书页横图单张显示，竖图最多展示三张。 |
| 预览顺序 | 作品链接上可写 `data-preview="2"` 或 `data-preview="1,4,3"`，数字从 1 开始。未列出的截图会按原顺序跟上，详情页画廊的顺序不变。 |
| 视频和展板 | 参考已有模板的 `section.watch`、`section.boards`。没有对应素材时移除整段。视频放到 `app/videos/` 并通过 Git LFS 提交。 |
| 双语 | 英文写在文本节点里，对应中文写在同一元素的 `data-zh`、`data-zh-alt` 或 `data-zh-aria-label` 里。 |

## 互动玩法

- **施法**　拖动第一屏的星星，夏雪儿会合起双手许愿。沿掌心的星线瞄准字母，松开施法。也可以直接点击字母，或点击夏雪儿随机施法。星星获得焦点后可用左右键瞄准、回车发射、Esc 取消。法术会改变沿途的符文和纸飞机尾迹，作品始终可以直接浏览。
- **横向旅行册**　点击手牌或把它向上抽出，松手后封面会翻成作品截图。左右甩动大图或介绍文字可切换作品。手牌放不下时，横向滑动或拖动整排小卡。上下滚动照常浏览网页。
- **选牌**　点「抽一张」从当前分类里随机抽取。点击夏雪儿看下一件，横向拖动她预选，松手打开。键盘焦点在旅行册内时，用左右键切换，Home、End 跳到首尾，Esc 取消拖动。
- **照片和详情**　点书角的「翻照片」或当前小卡翻看同一件作品的截图。点大图、标题或「看作品」打开详情，返回时保留原来的作品和分类。
- **书签与贴纸**　点按或拖走书上的贴纸，将书签贴到小卡上。再次点按可取消书签，明信片贴纸仍会保留。打开详情和在首页扭蛋机抽到作品也能获得贴纸。
- **明信片**　点已收集的贴纸或进入贴纸邮局即可制作。读书、许愿、回眸、送信四款夏雪儿贴纸和幸运星随时可用。集齐当前全部作品的贴纸后可用极光背景。画布获得焦点后按空格切换贴纸，方向键移动，加减号缩放，R 旋转，Delete 移除。图片在本机生成，可下载 1800 × 1200 PNG。
- **回程**　点页脚的「回到顶部」，星形转场会把幸运星送回首页。系统开启「减少动态效果」时直接返回。
- **偏好**　页面默认播放动效，并跟随系统的「减少动态效果」设置。语言、当前法术、书签、收藏和贴纸布局保存在当前浏览器，明信片留言仅留在当前页面。

## 本地预览与发布

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 [本地首页](http://127.0.0.1:8000/)。预览无需安装前端依赖。若本地视频只有 LFS 指针，运行 `git lfs pull` 获取原件。

`npm test` 检查项目链接、双语资料、发布资源、手牌布局、抽牌和甩牌规则、星星轨迹与扭蛋规则。向 `main` 推送后，[GitHub Actions](https://github.com/SnowellePortfolio/snowelleportfolio.github.io/actions) 自动生成书页预览、详情图片和视频，再发布到 GitHub Pages。原件不会被改写。

本地构建需要 Node.js、Git LFS、FFmpeg 和 FFprobe。先把新素材加入 Git，确保 `_site` 目录尚不存在，然后运行 `npm run build`。

## 文件位置

- `app/img/mage/` 中的透明 WebP 角色图按场景配套使用。首页用 `hello`、`blink` 和 `wish`，旅行册用 `reader` 和 `drowse`，邮局用 `letter` 和 `thanks`，页脚用 `listen`。替换图像时保持同组人物位置一致，并检查 `journey.css` 中眼睛、法杖和掌心的定位。站外分享图是 `app/img/favicon/og-image.png`。
- 夏雪儿的头发用鲜紫色（参照 `#9930F8`），黑斗篷配奶白色宽滚边和紫色细线。法杖和掌心发出淡紫白光。星夜和极光明信片会自动给角色贴纸加浅色纸边。替换角色图后，同步更新 `index.html` 里所有角色图的 `?v=` 版本号，避免眨眼时闪回旧配色。
- `app/js/journey.js` 处理书页和路线，`hand.js` 处理手牌与洗牌，`flight.js` 处理抽牌、甩牌与选牌，`spells.js` 处理星星与符文，`motion.js` 处理角色动作和动效偏好。
- `app/js/custom.js` 处理导航，`gallery-init.js` 处理画廊，`i18n.js` 处理语言。`play.js`、`machine.js`、`kinetics.js`、`postcard.js` 分别处理收藏、扭蛋、物理和明信片。更新模块的缓存版本时同步修改 HTML 中的预加载链接和脚本中的导入地址。
- `app/css/` 存放页面样式，`app/img/stickers/` 存放贴纸，`app/fonts/snowelle/` 包含本地字体和 OFL 许可。
