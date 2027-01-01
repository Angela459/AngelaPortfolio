# Snowelle

[中文作品集](https://snowelleportfolio.github.io/?lang=zh) · [English portfolio](https://snowelleportfolio.github.io/?lang=en)

网站由 HTML、CSS、原生 JavaScript 和 SVG 构成。首页的雪猫和字效可以互动，右上角的暂停按钮可以停止装饰动画和图片轮播。

## 互动玩法

- 首页的八个字母分别对应八件作品。拖动星星瞄准，松开发射，也可以直接点字母。聚焦星星后，用左右方向键选择，回车发射，Esc 取消。
- 点击雪猫可随机揭晓一件作品。扭蛋机支持顺时针转动猫爪或点击启动。作品墙的扭蛋只抽取当前分类，两种随机入口都优先选择还没有收集的作品。
- 直接打开详情同样可以收集贴纸。点击详情页的贴纸或首页的「明信片」进入贴纸邮局。点选或拖入贴纸，写好留言，生成明信片后可下载 1800 × 1200 的 PNG。集齐八枚即可使用极光背景。
- 画布获得焦点后，可按空格切换贴纸，方向键移动，加减号缩放，R 旋转，Delete 移除。贴纸进度和构图保存在当前浏览器，留言只存在当前页面，图片在本机生成。

## 本地预览

在仓库根目录执行以下命令，然后打开 [本地首页](http://127.0.0.1:8000/)。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

浏览页面无需安装前端依赖。视频原件存储在 Git LFS 中。如果本地只有指针文件，运行 `git lfs pull` 后即可播放。

## 修改内容

- `index.html` 包含作品封面和每个项目的详情模板。英文直接写在文本节点中，中文放在对应的 `data-zh`、`data-zh-alt` 和 `data-zh-aria-label` 属性中。
- 新链接读取封面的 `data-slug`，旧链接读取 `data-project`。保留后者可以让早前分享出去的网址继续使用。
- `app/css/main.css` 控制首页、作品墙和动效，`app/css/project-styles.css` 控制详情页和画廊。
- `app/js/` 中的 custom、gallery-init、motion 和 i18n 分别负责导航、画廊、动画和语言。修改模块的缓存版本时，同时更新 HTML 中的预加载地址和 JavaScript 中的导入地址。
- `app/css/play.css` 控制互动界面。play 连接首页和收藏，kinetics 处理星星轨迹与碰撞，machine 控制扭蛋机，postcard 绘制和导出明信片。
- `app/img/stickers/` 存放贴纸插图。调整作品顺序时，请同步更新字母按钮的标签、作品卡内的贴纸，以及 `app/js/play.js` 中的双语短介绍。
- `app/fonts/snowelle/` 包含本地字体和对应的 OFL 许可。ZCOOL KuaiLe 只包含标题用字，其他汉字会回退到系统字体。

## 检查与发布

在本地运行 `npm test` 可检查旧项目链接、双语内容、资源路径、贴纸配对、星星轨迹、抽取规则和扭蛋碰撞。推送至 `main` 后，[GitHub Actions](https://github.com/SnowellePortfolio/snowelleportfolio.github.io/actions) 会先运行检查，再将图片转换为 WebP、处理视频、部署到 GitHub Pages。原始媒体不会被改写。

如需在本地生成发布文件，先安装 Git LFS、FFmpeg 和 FFprobe，确保 `_site` 目录尚不存在，然后运行 `npm run build`。
