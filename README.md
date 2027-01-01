# Snowelle

[中文作品集](https://snowelleportfolio.github.io/?lang=zh) · [English portfolio](https://snowelleportfolio.github.io/?lang=en) · [作品旅行册](https://snowelleportfolio.github.io/?lang=zh#works)

## 新增、删除和排序作品

所有作品都在 [index.html](index.html) 的 `.project-grid` 内。一个 `<article class="entry">` 到对应的 `</article>` 是一件完整作品。

- **新增**　复制一个区块，或使用下面的最小示例。把 `href="?project=my-project"` 改成唯一、稳定的短名，填写标题、分类、中英文文案和素材路径。如果复制了旧项目，请移除新副本的 `data-project`，这个字段是原项目的历史网址别名。
- **删除**　移除该作品的整个区块。收藏和明信片会忽略已移除的作品。原网址会回到首页。
- **排序**　移动整个区块，保持链接里的短名不变。序号、上一件和下一件、分类计数、星轨、扭蛋池和收藏总数都会重算。无需修改首页字母或脚本。

短名使用小写英文、数字与连字符。建议定好后保留，因为分享链接、明信片和收藏进度都用它识别作品。保留原作品的 `data-project` 可继续支持过去分享的链接。角色与星星贴纸使用独立的标识，不占用项目短名。

### 最小示例

把封面放到仓库里，再把下面的路径和尺寸换成自己的。推荐 3∶2 横向插画。只有封面也能发布，未设置贴纸时会用封面代替，未设置小剧场时会隐藏翻页按钮。

```html
<article class="entry">
  <a class="project-card sky" data-category="games" href="?project=my-project" style="--lean:-3deg">
    <div class="cover">
      <span class="sticker" aria-hidden="true"></span>
      <img src="app/img/pop/covers/my-project.webp" width="1152" height="768" alt="" loading="lazy">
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
| 立体书纸景 | 在作品链接上选填 `data-scene="app/img/pop/scenes/sail.svg"`。可复用的文件有 `sail`、`deck`、`beat`、`sun`、`eclipse`、`garden`、`orbit`、`airmail`，扩展名都是 `.svg`。 |
| 贴纸 | 在封面容器里添加 `<img class="token" draggable="false" width="160" height="160" alt="" src="app/img/pop/stickers/ship.svg">`，替换成你的方形透明插图。 |
| 截图 | 参照已有作品，在该区块的 `template` 内加入 `span.project-shots`。每张图填写原始宽高和双语替代文字。原截图按填写顺序在作品详情里展示。 |
| 视频和展板 | 参考已有模板的 `section.watch`、`section.boards`。没有对应素材时移除整段。视频放到 `app/videos/` 并通过 Git LFS 提交。 |
| 双语 | 英文写在文本节点里，对应中文写在同一元素的 `data-zh`、`data-zh-alt` 或 `data-zh-aria-label` 里。 |

自绘小剧场时，可参考[帆船场景](app/img/pop/scenes/sail.svg)。角标 `pin` 使用 160 × 140 画布。`stage`（背景）、`lead`（主角）、`detail`（配角）和 `front`（前景）使用同一张 600 × 400 画布。`app/css/journey.css` 中的动画按 SVG 文件名匹配。

## 互动玩法

- **施法**　拖动第一屏的星星，瞄准任意字母后松手。点击字母可直接施法，点击夏雪儿随机施法。星星获得焦点后可用左右键瞄准、回车发射、Esc 取消。法术只影响视觉和旅途中的符文，作品始终可以直接浏览。
- **旅行册**　随滚动打开立体书。点击夏雪儿飞到下一站，上下拖她选择目的地，松手出发。也可用上下方向键、Home、End 选择，回车确认，Esc 取消。路线跟随当前分类。切到「速览」可改为紧凑的封面网格。
- **翻页与贴纸**　点击「小剧场」或横向滑动插画，翻到封面背后的场景。滚动页面或在画面上移动鼠标，远近的纸片会错开。点插画或标题打开详情，查看真实截图、视频和展板。点按或拖走贴纸即可收藏，打开作品详情也会自动收藏。扭蛋机会优先抽未收集的作品，旅行册里的扭蛋只从当前分类里抽。
- **明信片**　点已收集的贴纸或进入贴纸邮局即可制作海边帆船、晚霞电车或星夜摩天轮明信片。集齐当前全部作品的贴纸后可用极光雪山背景。画布获得焦点后按空格切换贴纸，方向键移动，加减号缩放，R 旋转，Delete 移除。图片在本机生成，可下载 1800 × 1200 PNG。
- **偏好**　语言、动效、当前法术、浏览模式、收藏和贴纸布局保存在当前浏览器，明信片留言仅留在当前页面。页面跟随系统的减少动态效果偏好，也可以用右上角按钮暂停动效。

## 本地预览与发布

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 [本地首页](http://127.0.0.1:8000/)。预览无需安装前端依赖。若本地视频只有 LFS 指针，运行 `git lfs pull` 获取原件。

`npm test` 检查项目链接、双语资料、发布资源、插画图层、明信片选项、星星轨迹和扭蛋规则。向 `main` 推送后，[GitHub Actions](https://github.com/SnowellePortfolio/snowelleportfolio.github.io/actions) 打包引用到的插画，并为详情生成网页用的图片和视频，再发布到 GitHub Pages。原件不会被改写。

本地构建需要 Node.js、Git LFS、FFmpeg 和 FFprobe。先把新素材加入 Git，确保 `_site` 目录尚不存在，然后运行 `npm run build`。

## 文件位置

- `app/img/pop/` 存放夏雪儿的 7 张动作与表情插画、符文图集、作品封面、分层场景和贴纸。角色造型参考 SnowelleModel 和 MyDesktopPet，网页不依赖模型文件、桌宠程序或旧渲染帧。
- `app/js/journey.js` 处理书页和路线，`flight.js` 处理选站，`spells.js` 处理星星与符文，`motion.js` 处理角色动作和动效偏好。
- `app/js/custom.js` 处理导航，`gallery-init.js` 处理画廊，`i18n.js` 处理语言。`play.js`、`machine.js`、`kinetics.js`、`postcard.js` 分别处理收藏、扭蛋、物理和明信片。`paper.js` 绘制 4 种明信片背景。更新模块的缓存版本时同步修改 HTML 中的预加载链接和脚本中的导入地址。
- `app/css/` 存放页面样式，`app/fonts/snowelle/` 包含本地字体和 OFL 许可。
