# C.U.X.1 for Hugo

WordPress 主题 **C.U.X.1 v1.1.3**（作者 Crazy uncle / HUiTHEME）的 Hugo 移植版。
左半屏满幅背景图 + 右半屏文字流，首页是一张居中的「名片」，列表有三种卡片形态（标准 / 心情 / 大图）。

原主题的 `style.css` **一行未改**（只去掉了文件头的 WordPress 注释），所有 Hugo 侧需要补的东西都放在后加载的 `assets/css/extra.css` 里，所以视觉与原站一致。

- 作者：逆向移植自 WordPress 主题 C.U.X.1（原设计版权归 Crazy uncle / HUiTHEME）
- 要求：Hugo **0.146+**（extended 非必需）
- 语言：界面文案为中文，与 WordPress 原版一致

---

## 1. 三分钟接入

```bash
# 1) 把 cux1 整个目录拷进你的站点
cp -r cux1 你的站点/themes/

# 2) 站点根目录 hugo.toml 里指定主题
```

最小可用配置（完整带注释的版本见 `exampleSite/hugo.toml`，建议直接对照抄）：

```toml
baseURL = "https://your.site/"
title = "我的博客"
theme = "cux1"

[pagination]
  pagerSize = 10            # 每页文章数，「加载更多」每次追加这么多

[taxonomies]
  category = "categories"
  tag = "tags"

[outputs]
  home = ["HTML", "RSS", "JSON"]   # JSON 是站内搜索的数据源，必须保留

[params]
  authorName = "大叔是我男神"       # 名片昵称
  authorBio = "写点代码，拍点照片。" # 名片简介，可写 HTML
  authorLocation = "北京 · 中国"    # 名片坐标
  avatar = "/images/avatar.jpg"     # 头像（正方形）
  indexBg = "/images/bg.jpg"        # 首页/搜索/404 的左屏背景
  defaultThumb = "/images/nopic.jpg"# 文章没图时的兜底缩略图
  layout = "v2"                     # v1=4:6  v2=5:5  v3=不显示左屏
  beian = ""                        # 备案号，留空不显示

[menu]
  [[menu.main]]
    name = "文章"
    url = "/posts/"
    weight = 10
  [[menu.main]]
    name = "关于"
    url = "/about/"
    weight = 20
```

跑起来：

```bash
hugo server
```

首页 = `/`，文章列表 = `/posts/`，分类 = `/categories/`，标签 = `/tags/`。

---

## 2. WordPress 后台选项 → Hugo 参数

原主题在「外观 → 自定义」里有 4 组选项，一一对应：

| 原 WordPress 选项 | 字段名 | Hugo 参数 | 说明 |
|---|---|---|---|
| 首页设置 → 博主头像 | `ds_tx` | `avatar` | 名片头像 + 心情卡片头像的默认值 |
| 首页设置 → 博主昵称 | `ds_site_name` | `authorName` | 同时用于页脚版权 |
| 首页设置 → 博主描述 | `ds_site_txt` | `authorBio` | 支持 HTML |
| 首页设置 → 博主坐标 | `ds_site_add` | `authorLocation` | 留空则不显示带定位图标的那行 |
| 首页设置 → 首页背景图 | `ds_index_bg` | `indexBg` | 首页 / 搜索 / 404 的左屏图 |
| 综合设置 → 布局 | `ds_ui` | `layout` | `v1` 4:6、`v2` 5:5、`v3` 只有右栏居中 |
| 综合设置 → 备案号 | `ds_beian` | `beian` | |
| 综合设置 → 默认缩略图 | `ds_nopic` | `defaultThumb` | |
| SEO 设置 → 首页标题 | `ds_seo_t` | `seoTitle` | 留空则用 `title` |
| SEO 设置 → 首页描述 | `ds_seo_d` | `seoDescription` | |
| SEO 设置 → 首页关键词 | `ds_seo_k` | `seoKeywords` | |
| （主菜单） | `main` menu | `[[menu.main]]` | 名片下方那排链接 |

---

## 3. 文章写法

`archetypes/post.md` 已经写好模板，`hugo new posts/xxx.md` 直接可用。三个关键字段：

```yaml
---
title: 标题
date: 2026-12-06T10:20:00+08:00
categories: ["技术"]
tags: ["Hugo"]
image: /images/p1.jpg    # 左屏背景 + 列表缩略图；留空自动抓正文第一张图
postFormat: default      # default | chat | image
views: 1024              # 可选，静态站无浏览量统计，想显示就手填
comments: false          # 可选，单篇关评论
---
```

### 三种卡片形态（对应原主题的 WordPress 文章格式）

| `postFormat` | 原 WP 格式 | 样子 |
|---|---|---|
| `default` | 标准 | 左图右文，图 400×280 裁切 |
| `chat` | 心情 | 灰色气泡块 + 圆形头像，无标题（移动端），整块可点 |
| `image` | 大图 | 整宽大图 1200×600，标题/时间/分类/阅读量压在图上 |

`chat` 卡片还可以单独指定 `avatar: /images/me.jpg`，不写就用站点 `avatar`。

### 分类 / 标签封面

给某个分类单独配左屏背景图，在该分类下建 `_index.md`：

```
content/categories/技术/_index.md
```

```yaml
---
title: 技术
image: /images/p3.jpg     # 进入这个分类页时左屏显示这张
description: 写代码的那些事。   # 列表页标题下面那行灰字
---
```

`/categories/` 和 `/tags/` 总览页的标题也在同位置的 `_index.md` 里改（`title: 分类` / `title: 标签`）。

---

## 4. 站内搜索

1. 建页面 `content/search/_index.md`，**必须**带 `layout: search`：

```yaml
---
title: 搜索
layout: search
---
```

2. `hugo.toml` 的 `[outputs] home` 里保留 `JSON`（生成 `/index.json` 作为数据源）。

搜索会在输入时实时过滤标题 / 摘要 / 正文 / 分类，结果卡片复用列表样式，支持 `?q=关键词` 直接带参访问。

---

## 5. 评论

原主题的 WordPress 原生评论在静态站没有后端，改用 [Giscus](https://giscus.app)（GitHub Discussions，免费、无广告）：

```toml
[params.giscus]
  enable = true
  repo = "yourname/yourrepo"
  repoId = "R_kgDOxxxxxx"
  category = "Comments"
  categoryId = "DIC_kwDOxxxxxx"
  mapping = "pathname"
  theme = "light"
  lang = "zh-CN"
```

不填 `enable = true` 就不渲染评论区整块 DOM。
原主题的评论区样式（`#comments`、气泡、圆角头像）已经移植进 `extra.css`，Giscus 容器宽度会跟正文对齐。

---

## 6. 代码高亮

原主题用的是 CDN 上的 highlight.js 9.17 + 行号插件。Hugo 版改用内置 Chroma，配色同样取 monokai，并把「三色圆点 + 右上角语言名 + 左侧行号列」用 CSS 复刻了。

在 `hugo.toml` 里：

```toml
[markup]
  [markup.highlight]
    noClasses = false
    style = "monokai"
    lineNos = "table"      # 行号单独一列，和原主题一致
    tabWidth = 2
```

`assets/css/chroma.css` 是用 `hugo gen chromastyles --style=monokai` 生成的，改了配色就重新生成一次覆盖它。
代码块里的语言标签来自 `code[data-lang]`，不用额外配置。

---

## 7. PHP 模板 → Hugo 模板对照

想继续改主题的话看这张表：

| WordPress | Hugo | 说明 |
|---|---|---|
| `header.php` | `layouts/partials/head.html` + `seo.html` + `left.html` + `nav.html` | 左屏背景与三档布局的取值逻辑 |
| `index_txt.php` | `partials/home-card.html` | 名片，首页和侧边栏共用 |
| `index.php` | `layouts/index.html` | 首页只渲染名片 |
| `excerpt.php` | `partials/card.html` | 三种卡片；`has_post_format()` → `.Params.postFormat` |
| `category.php` / `tag.php` / `search.php` | `layouts/_default/list.html` | 分类/标签/搜索共用一个列表模板 |
| `single.php` / `page.php` | `layouts/_default/single.html` | 文章与独立页 |
| `comments.php` | `partials/comments.html` | WordPress 评论 → Giscus |
| `404.php` | `layouts/404.html` | SVG 原样保留 |
| `footer.php` | `partials/footer.html` | |
| `functions.php` | `partials/func/thumb.html`、`partials/post-nav.html`、`layouts/index.json` | 缩略图取址、上下篇、搜索数据 |
| `js/js.js` | `assets/js/main.js` | jQuery 版「加载更多」「汉堡菜单」重写为原生 JS |
| `ajax-comment/app.css` | `assets/css/extra.css` 第 8 节 | 评论样式 |
| `timthumb.php?w=&h=&zc=1` | `aspect-ratio` + `object-fit: cover` | 不再需要 PHP 裁图 |
| 主题选项 | `hugo.toml` 的 `[params]` | 见第 2 节 |
| 阅读量（`post_views`） | `views` front matter | 静态站无计数，可接 Umami/百度统计再回填 |
| 后台登录页美化、编辑器增强、分类固定链接、sitemap 过滤 | — | WordPress 专属，Hugo 不需要或有内置实现 |

---

## 8. 与原 WordPress 版的差异（有意为之）

1. **评论**：WP 原生评论 → Giscus。样式保留，但没有「回复嵌套层级」的 WP 后台管理。
2. **阅读量**：静态站不存在服务端计数，`views` 手填；想自动化就接统计服务的 API 在构建时写入。
3. **缩略图**：不再用 `timthumb.php` 现场裁图，改成 CSS 裁切。图片不再生成小尺寸副本，首屏流量会略高，但省掉 PHP 与缓存目录。
4. **大图卡片结构**：原版把 `div` 套在 `a` 里，里面又有分类链接，浏览器会把外层 `a` 自动闭合导致浮层错位。这里改成兄弟节点 + 整卡可点的实现，视觉不变。
5. **输入礼花特效（POWERMODE）**：原主题在评论框打字会喷粒子/震屏。评论换成 iframe 后拿不到焦点事件，未移植；想要可以自行引入 `power-mode`。
6. **`is_mobile()` 判断服务器 UA**：改成纯 CSS 断点（768px），行为一致。
7. **搜索结果页**：WP 是服务端查询，Hugo 是前端过滤 `/index.json`，文章量几千以内没问题。

---

## 9. 从 WordPress 搬内容

```bash
# 在 WordPress 后台：工具 → 导出 → 全部内容（得到 .xml）
# 然后用官方转换器
npx wordpress-to-hugo-exporter           # 或装 WP 插件 "WordPress to Hugo Exporter"
```

转换后需要手工补三件事：

1. 把 `post_format` 映射成 `postFormat`（`aside`/`chat` → `chat`，`image` → `image`，其它保持 `default`）；
2. 封面图转成 `image:` 字段（原 WP 的 `thumb` 自定义域值直接粘过来）；
3. 文章里的 `<!--more-->` Hugo 认，可以保留。

---

## 10. 目录结构

```
cux1/
├── theme.toml
├── README.md
├── archetypes/post.md
├── assets/
│   ├── css/
│   │   ├── style.css        # 原 WordPress style.css，未改动
│   │   ├── chroma.css       # 代码高亮（hugo gen chromastyles --style=monokai）
│   │   └── extra.css        # 所有 Hugo 侧补丁
│   └── js/main.js           # 加载更多 / 汉堡菜单 / 站内搜索
├── layouts/
│   ├── baseof.html
│   ├── index.html
│   ├── index.json           # 搜索数据源
│   ├── 404.html
│   ├── _default/{list,single,terms,search}.html
│   └── partials/…
└── exampleSite/             # 可直接跑的示例站（5 篇文章 + 3 种卡片 + 搜索 + 分类封面）
```

跑示例站：

```bash
cd exampleSite
hugo server --themesDir ../..
```

---

## 授权

主题模板与 CSS 版权归原作者 Crazy uncle / HUiTHEME；
本 Hugo 移植部分（layouts / extra.css / main.js）随你使用、修改、分发。
