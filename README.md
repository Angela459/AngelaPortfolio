# Snowelle

[中文作品集](https://snowelleportfolio.github.io/?lang=zh) · [English portfolio](https://snowelleportfolio.github.io/?lang=en)

网站由 HTML、CSS、原生 JavaScript 和 SVG 构成。首页的雪猫和字效可以互动，右上角的暂停按钮可以停止装饰动画和图片轮播。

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
- `app/js/` 中的 custom、gallery-init、motion 和 i18n 四个模块分别负责导航、画廊、动画和语言。修改模块的缓存版本时，同时更新 HTML 中的预加载地址和 JavaScript 中的导入地址。
- `app/fonts/snowelle/` 包含本地字体和对应的 OFL 许可。ZCOOL KuaiLe 只包含标题用字，其他汉字会回退到系统字体。

## 检查与发布

在本地运行 `npm test` 可检查旧项目链接、双语内容和资源路径。推送至 `main` 后，[GitHub Actions](https://github.com/SnowellePortfolio/snowelleportfolio.github.io/actions) 会先运行检查，再将图片转换为 WebP、处理视频、部署到 GitHub Pages。原始媒体不会被改写。

如需在本地生成发布文件，先安装 Git LFS、FFmpeg 和 FFprobe，确保 `_site` 目录尚不存在，然后运行 `npm run build`。
