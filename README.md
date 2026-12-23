# Tejing Wang — Personal Website

Live at **[dank666.github.io](https://dank666.github.io)** · Source: [github.com/dank666/dank666.github.io](https://github.com/dank666/dank666.github.io)

我的个人学术主页，用于展示教育背景、科研经历、项目与论文，主要面向未来的博士申请。

A personal academic homepage for **Tejing Wang (王特警)** — an Artificial Intelligence undergraduate at Shaanxi Normal University, School of Artificial Intelligence and Computer Science. Built to support future PhD applications abroad.

> **这份 README 有两个读者：** 路过的人（看"这是什么"，读下面的 *What it is*）和未来的我自己（看"怎么维护"）。
> 如果你是未来的我：**直接跳到 [2. 速查表](#2-速查表我想做某件事)**，找到你要做的事，照着做就行。忘了怎么发布就看 [3. 标准流程](#3-每次修改的标准流程)。改错了不要慌，[3.4](#34-改错了怎么办) 里有补救办法。

## 目录

- [What it is](#what-it-is)
- [1. 三分钟看懂：网站是怎么运转的](#1-三分钟看懂网站是怎么运转的)
- [2. 速查表：我想做某件事](#2-速查表我想做某件事)
- [3. 每次修改的标准流程](#3-每次修改的标准流程)
- [4. 中英文双语是怎么工作的（必读）](#4-中英文双语是怎么工作的必读)
- [5. 数据文件里的内容：News、Publications、Awards、Projects](#5-数据文件里的内容newspublicationsawardsprojects)
- [6. 直接在 index.html 里手写的部分](#6-直接在-indexhtml-里手写的部分)
- [7. 增加、删除、调整板块和导航](#7-增加删除调整板块和导航)
- [8. 图片：怎么压缩、命名、放进页面](#8-图片怎么压缩命名放进页面)
- [9. 简历 CV](#9-简历-cv)
- [10. Notes 页（论文库和短文笔记）](#10-notes-页论文库和短文笔记)
- [11. 概念格演示](#11-概念格演示)
- [12. 统计（GoatCounter）](#12-统计goatcounter)
- [13. 访客地图（Cloudflare Worker）](#13-访客地图cloudflare-worker)
- [14. Constellation 打卡（Cloudflare Worker）](#14-constellation-打卡cloudflare-worker)
- [15. 外观：配色、字体、宽度](#15-外观配色字体宽度)
- [16. 自动检查和测试](#16-自动检查和测试)
- [17. 排错：出了问题看这里](#17-排错出了问题看这里)
- [18. 文件说明](#18-文件说明)
- [19. 设计取舍：为什么是这样](#19-设计取舍为什么是这样)
- [20. 定期维护清单](#20-定期维护清单)
- [License](#license)

---

## What it is

- **Three languages (EN / 中文 / DE)** — a one-click language toggle; the choice is remembered across pages.
- **Dark mode** — follows the system setting; a toggle button lets a visitor override it.
- **Sections** — About, Research Statement, Publications, News, Education, Experience, Projects, Skills, Awards, Contact.
- **Content in a data file** — News, Publications, Awards and Projects live in `data/content.mjs` as `{ en, zh }` pairs; a small dependency-free script writes them into `index.html` as plain static HTML and refuses to build if either language is missing.
- **Publication cards** with status tags and PDF / arXiv / Code / BibTeX buttons; **project cards** with schematic figures and screenshot galleries; **folded awards**.
- **Notes** (`reading.html`) — short notes plus a searchable library of papers I've read.
- **Concept lattice demo** (`lattice.html`) — a cross table beside its live-drawn classical or three-way concept lattice: select a concept to see it as a rectangle in the table, read off the table’s implications, compare against a reference table, import CSV / `.cxt`, export SVG, share a link to any table. The maths is tested against a brute-force implementation.
- **Visitor map** — anonymous, city-level visit counts on a world map, in a small block above the footer that only appears when its data loads (Cloudflare Worker + D1; no IPs stored).
- **Analytics** — privacy-friendly GoatCounter page views, referrers (`?ref=`) and which sections get read.
- Scroll-spy navigation, responsive down to mobile, skip-to-content link, reduced-motion support, social-preview meta tags, structured data, emails assembled by script (not in the page source).

**Tech stack:** plain HTML / CSS / vanilla JavaScript hosted on GitHub Pages — no framework and nothing to install to *view* the site. The only tooling is one optional Node script (`tools/build.mjs`, no dependencies) used while editing. The only third-party code is a few D3 modules and map data in `vendor/` (no CDN).

---

## 1. 三分钟看懂：网站是怎么运转的

网站是**纯静态**的：仓库里的文件就是网站本身，推送到 GitHub 后，GitHub Pages 把它们原样发布出去。没有服务器、没有数据库（访客地图除外，它是一个独立的小后端）。

你要改的东西，按"在哪里改"分成五类：

| 要改的内容 | 去哪里改 | 改完要构建吗 |
| --- | --- | --- |
| News、Publications、Awards、Projects | `data/content.mjs` | **要**：`node tools/build.mjs` |
| 首屏、About、Research、Education、Experience、Skills、Contact、页脚、导航栏、网页标题 | `index.html`（直接手写） | 不用 |
| Notes 页（论文库 + 短文笔记） | `reading.html` 里的 `PAPERS` / `NOTES` / `PROJECTS` 数组 | 不用 |
| 概念格演示的示例表格 | `lattice.js` 里的 `PRESETS` | 不用 |
| 图片、简历、头像 | `images/`、`CV.pdf` | 不用 |

**三条必须记住的规则：**

1. **中英文成对出现。** 页面上每段可翻译的文字都有中文和英文两份，改一份就要同时改另一份（[第 4 节](#4-中英文双语是怎么工作的必读)）。
2. **`index.html` 里标着 `GENERATED` 的区块不要手改。** 它们是由 `data/content.mjs` 生成的，手改会在下一次构建时被覆盖（[第 5 节](#5-数据文件里的内容newspublicationsawardsprojects)）。
3. **先在本地看，再推送。** 推送就等于发布，全世界都能看到（[第 3 节](#3-每次修改的标准流程)）。

---

## 2. 速查表：我想做某件事

"构建"指改完后要运行一次 `node tools/build.mjs`。

| 我想…… | 改哪里 | 构建？ | 详细说明 |
| --- | --- | --- | --- |
| 加一条 News | `data/content.mjs` 的 `news` 最前面 | 要 | [5.1](#51-news动态) |
| 改 / 删一条 News | 同上 | 要 | [5.1](#51-news动态) |
| 加一篇"撰写中 / 审稿中"的论文 | `data/content.mjs` 的 `publications` | 要 | [5.2](#52-publications论文发表) |
| 论文录用 / 发表了，补上 PDF、arXiv、代码、BibTeX | 同一项的 `status` 和 `links` | 要 | [5.2](#52-publications论文发表) |
| 加一个奖项 / 软著 / 一个新的奖项分组 | `data/content.mjs` 的 `awards` | 要 | [5.3](#53-awards获奖) |
| 加一个项目 / 改项目描述 / 给项目加图或示意图 | `data/content.mjs` 的 `projects` | 要 | [5.4](#54-projects项目经历) |
| 改教育背景 / 科研经历 | `index.html`（搜 `id="education"` / `id="experience"`） | 不用 | [6.4](#64-education-和-experience) |
| 改 About / 研究陈述 | `index.html`（搜 `id="about"` / `id="research"`） | 不用 | [6.3](#63-about-和-research) |
| 改技能 | `index.html`（搜 `skill-list`） | 不用 | [6.5](#65-skills) |
| 改邮箱 / 加 Google Scholar / 改 ORCID | `index.html`（搜 `id="contact"`） | 不用 | [6.6](#66-contact联系方式) |
| 改首屏的名字、副标题、"欢迎合作"那句话 | `index.html`（搜 `class="hero"`） | 不用 | [6.2](#62-首屏hero) |
| 上传 / 更新简历 | 仓库根目录的 `CV.pdf` | 不用 | [9](#9-简历-cv) |
| 换头像 | `images/avatar.webp` 和 `images/avatar.jpg` | 不用 | [8.4](#84-头像) |
| 往 Notes 里加一篇论文 / 一篇短文笔记 | `reading.html` 的 `PAPERS` / `NOTES` | 不用 | [10](#10-notes-页论文库和短文笔记) |
| 加一个全新的板块（比如 Teaching） | `index.html` + 导航栏 | 不用 | [7.1](#71-加一个新板块) |
| 删掉 / 移动一个板块 | `index.html` + 导航栏（生成式板块还要动 `tools/build.mjs`） | 视情况 | [7.2](#72-删除一个板块) |
| 把某个链接放进"More"菜单，或拿出来 | `index.html` 的导航栏 | 不用 | [7.4](#74-导航栏) |
| 改网页标题 / 描述 / 微信和邮件里的分享预览 | 每个页面的 `<head>` | 不用 | [7.5](#75-网页标题描述分享预览) |
| 加一个新页面 | 复制现有页面 + 检查清单 | 不用 | [7.6](#76-新增一个独立页面) |
| 压缩一张图片、给图片起名字 | 终端命令 | 不用 | [8](#8-图片怎么压缩命名放进页面) |
| 改配色 / 字体 / 页面宽度 | 每个页面 `<style>` 开头的变量 | 不用 | [15](#15-外观配色字体宽度) |
| 概念格演示里加一个示例表格 | `lattice.js` 的 `PRESETS` | 不用 | [11](#11-概念格演示) |
| 给简历、邮件里的链接加来源标记 | 在链接后面加 `?ref=cv` | 不用 | [12](#12-统计goatcounter) |
| 关掉 / 换掉统计 | `analytics.js` 里的 `GOATCOUNTER_CODE` | 不用 | [12](#12-统计goatcounter) |
| 看访客地图的数据 / 删掉测试数据 | `wrangler d1` 命令 | 不用 | [13](#13-访客地图cloudflare-worker) |
| 查看 / 修正 Constellation 的打卡记录 | `wrangler d1` 命令 | 不用 | [14](#14-constellation-打卡cloudflare-worker) |
| 推送后发现改错了 | `git revert` | 不用 | [3.4](#34-改错了怎么办) |
| 页面没更新 / 报错 / 显示不对 | 排错表 | — | [17](#17-排错出了问题看这里) |

---

## 3. 每次修改的标准流程

### 3.1 需要什么

| 工具 | 用来做什么 | 怎么确认装好了 |
| --- | --- | --- |
| **Git** | 保存历史、推送发布 | `git --version` |
| **Python 3** | 在本地起一个预览服务器（macOS 自带） | `python3 --version` |
| **Node.js 20 或更新** | 运行构建脚本和测试（**只有改 `data/content.mjs` 时才需要**） | `node -v`，没有的话到 [nodejs.org](https://nodejs.org) 下载（GitHub 上的自动检查用的是 22） |
| **webp**（可选） | 把图片转成 WebP（见[第 8 节](#8-图片怎么压缩命名放进页面)） | `cwebp -version`，没有的话 `brew install webp` |
| 一个代码编辑器（推荐 VS Code） | 改文件、按 `Cmd+F` 搜索 | — |

**搜索是最重要的技巧。** `index.html` 有两千行，别去翻，直接搜：`id="education"`、`id="contact"`、`skill-list`、`class="hero"`、`GENERATED`。

### 3.2 标准流程

在终端里进入仓库目录（`cd /Users/wangtejing/Projects/PersonalWedsite`），然后：

```bash
# 0. 开始前（好习惯）：确认没有别的未提交改动
git status

# 1. 改文件（编辑器里改 data/content.mjs 或 index.html 等）

# 2. 如果改了 data/content.mjs：构建，把内容写进 index.html
node tools/build.mjs

# 3. 本地预览
python3 -m http.server          # 然后浏览器打开 http://localhost:8000 ；Ctrl+C 停止

# 4. 提交前的最后检查（和 GitHub 上的自动检查是同一个）
node tools/build.mjs --check

# 5. 看看到底改了什么
git status
git diff

# 6. 提交并推送（推送 = 发布）
git add -A
git commit -m "Add a news item about the master's offer"
git push
```

**第 3 步预览时要看什么：**

- 页面**中英文各看一遍**（右上角 EN / 中）。
- **深色模式**看一眼（右上角月亮图标）。
- **手机宽度**看一眼：Chrome 里按 `Cmd+Option+I` 打开开发者工具，再按 `Cmd+Shift+M` 切换设备模式。
- **控制台没有红色报错**：`Cmd+Option+J` 打开控制台。手写 JavaScript 数据（`reading.html`、`lattice.js`）时漏一个逗号，整个功能就会失效，控制台会告诉你是哪一行。

**推送之后：**

1. 等一两分钟。GitHub Pages 自动发布，线上页面会更新。
2. 打开线上页面，用 `Cmd+Shift+R` **强制刷新**（浏览器和 GitHub 会缓存文件约 10 分钟，不强制刷新可能看到旧的）。
3. 在仓库页面的 **Actions** 标签里，最新一次 "Checks" 应该是绿色的 ✓。红色 ✗ 见 [16](#16-自动检查和测试)。

### 3.3 提交信息怎么写

用一句简短的英文说清"做了什么"就行，比如 `Add a news item`、`Update publication status to accepted`、`Fix typo in About`。以后翻历史（`git log`）时靠它找东西。

### 3.4 改错了怎么办

先判断改动**到了哪一步**：

| 情况 | 怎么办 |
| --- | --- |
| 改乱了，还没提交，想**放弃某个文件的所有修改** | `git restore 文件名`（⚠️ 这个文件里没提交的修改会**永久丢失**） |
| 想放弃**所有**没提交的修改 | `git restore .`（⚠️ 同上，全部丢失） |
| 刚提交了，**还没推送**，想撤销这次提交但保留改动 | `git reset --soft HEAD~1` |
| **已经推送**，想撤销某次提交 | `git log --oneline -10` 找到那次提交的编号，然后 `git revert 编号`，再 `git push`（`revert` 会新建一个"撤销提交"，不会改写历史，最安全） |
| 想把**某个文件恢复成旧版本** | `git log --oneline -- 文件名` 找到编号，然后 `git restore --source=编号 文件名` |
| 想**看历史上某次提交改了什么** | `git show 编号` |
| `git push` 被拒绝（`rejected`、`non-fast-forward`） | 远程有你本地没有的提交：先 `git pull --rebase`，再 `git push` |
| 不确定发生了什么 | 先 `git status`，把输出看懂；实在不行，把终端内容发给 Claude |

### 3.5 让 Claude 帮忙

你平时是在这个仓库里用 Claude Code 改网站的，这完全可以继续：告诉它"要改什么"，它会改文件、构建、给你看效果；你说 "push" 它才提交推送。
比较好的说法：**"帮我在 News 里加一条：2026 年 10 月……，先别推送，让我看看效果。"**

---

## 4. 中英文双语是怎么工作的（必读）

页面上几乎每段可翻译的文字，都是**成对**写的：

```html
<p class="lang-en">English text.</p>
<p class="lang-zh">中文文字。</p>
```

页面根节点 `<html>` 上有一个 `data-lang="en"` 或 `"zh"` 属性（右上角的 EN / 中 按钮切换它，选择存在浏览器的 `localStorage` 里，默认英文），CSS 据此把**不是当前语言**的那份隐藏掉。所以：

- **每处文字必须写两份，紧挨着放。** 只写了一份，另一种语言下那里就是一片空白。
- **短的文字**（按钮、标签）用 `<span>`：`<span class="lang-en">About</span><span class="lang-zh">关于</span>`。
- **数据文件**里用 `{ en: "…", zh: "…" }`，缺任何一边构建都会报错，所以不会漏。
- **少数例外**：名字（`<h1 data-i18n data-lang-en="Tejing Wang" data-lang-zh="王特警">`）由脚本切换，两种写法都在属性里；GitHub、ORCID、邮箱这类没有译法的标签只写一份。
- **JavaScript 生成的文字**（访客地图、概念格、Notes 页的列表）读的是同一个 `data-lang`，在各自的数据里也都是中英成对的。
- **第三种语言：德语。** 每个页面右上角多一个 DE 按钮，对应 `data-lang="de"`。页面上每处文字在中文那份后面还有第三份 `class="lang-de"`；名字那类由脚本切换的地方多一个 `data-lang-de` 属性；数据文件里是 `{ en: "…", zh: "…", de: "…" }`。**德语是可选的**：数据文件里没写 `de` 的条目在德语模式下显示英文，构建时会列出提醒但不报错；直接写在 HTML 里的文字如果漏了 `lang-de` 那一份，德语模式下那里是空白，所以改这些地方时要三份一起改。Notes 页的数据里德语字段是 `label_de`、`note_de`、`title_de`、`body_de`，概念格示例里是每一项的第三个值（`[英文名, 中文名, 德文名]`），同样都可以不写，不写就显示英文；概念格和星座页脚本里固定的界面文字，德语放在各自文件里的一张对照表中（`lattice.js` 的 `DE`、`constellation.js` 的 `STATUS_DE`），按英文原文查找。
- **文字里的特殊字符**：HTML 里 `&` 要写成 `&amp;`，`<` 写成 `&lt;`。在 JavaScript 字符串里的引号见 [5.0](#50-写数据时的规则) 和 [10.5](#105-写-javascript-数据时的几个陷阱)。

---

## 5. 数据文件里的内容：News、Publications、Awards、Projects

这四个板块的内容都在 **`data/content.mjs`**。改完之后运行一次：

```bash
node tools/build.mjs
```

它会把内容写进 `index.html` 里两行注释之间的区块：

```html
<!-- BEGIN GENERATED: news — edit data/content.mjs, then run "node tools/build.mjs" -->
…这里的内容会被整个替换…
<!-- END GENERATED: news -->
```

**不要手改这些注释之间的内容，也不要删这两行注释**——手改会在下一次构建时消失。`node tools/build.mjs --check` 只检查、不修改，用来确认 `index.html` 和数据是同步的。

### 5.0 写数据时的规则

数据文件是 JavaScript，格式要求比 HTML 严一点：

- **每一项之间要有逗号**（`},` 结尾）。漏逗号是最常见的错误。
- **字符串用双引号** `"…"`。字符串里如果要出现英文双引号，写成 `\"`；中文里建议直接用中文引号 `“ ”` 或 `「 」`，最省事。
- **文字是 HTML**：`&` 要写成 `&amp;`；可以在里面用 `<em>Journal Name</em>`、`<a href="链接" target="_blank">链接文字</a>`。`<em>` 专门用来标**期刊或会议名**（会用衬线斜体显示），只包拉丁字母写的名字，不要包中文。
- 想写 BibTeX 这类**多行**文字，用 ``String.raw`…` ``（见 5.2）；普通文字不要用反引号。
- 改完数据文件后，构建报错会用一行话告诉你问题在哪一条（见 [5.5](#55-构建报错对照表)）。

### 5.1 News（动态）

在 `news` 数组的**最前面**加一条（越新的越靠前）：

**模板：新增一条 News**

```js
  {
    date: "2026-10",
    text: {
      en: "English description of the update.",
      zh: "中文描述。"
    }
  },
```

- **投稿不算 News，录用才算。** 投稿的论文只在 Publications 里以"审稿中"出现；录用或发表时再加一条 News。
- `date` 写 `"年-月"`（两位月份，比如 `"2026-09"`）。页面上的 "Sep 2026" 和 "2026 年 9 月" 是自动生成的。
- 页面上常驻显示最新 **3** 条，更早的自动折叠进"显示更早的动态"按钮。这个 3 是文件顶部的 `NEWS_VISIBLE`，想改就改它。
- **改**一条：直接改对应的文字。**删**一条：把整个 `{ … },` 删掉。**调整顺序**：剪切粘贴（页面按你在数组里的顺序显示，不会自己排序）。

### 5.2 Publications（论文发表）

在 `publications` 数组里加一项。每篇论文显示为一张卡片：一个**状态标签**、标题、一行说明，以及填了链接之后才出现的 **PDF / arXiv / Code / BibTeX** 按钮。

**模板：新增一篇论文（撰写中或审稿中）**

```js
  {
    status: "under-review",
    title: {
      en: "Paper Title in English",
      zh: "论文中文标题"
    },
    authors: ["Tejing Wang", "Fei Hao"],
    meta: {
      en: "<em>Journal or Conference Name</em>",
      zh: "<em>Journal or Conference Name</em>"
    },
    links: { pdf: "", arxiv: "", code: "", bibtex: "" }
  },
```

- **`status`** 只能是这四个值之一：`"in-preparation"`（撰写中）、`"under-review"`（审稿中）、`"preprint"`（预印本）、`"published"`（已发表）。写错了构建会报错并列出可选值。
- **撰写中的稿件单独成组**：`status` 是 `"in-preparation"` 的论文不进主列表，构建时会自动排到主列表下面、一个小标题 **Manuscripts in Preparation（撰写中的稿件）** 之下，不管它在数组里的位置。小标题已经说明了状态，所以这些卡片上不再显示状态标签。投稿之后把 `status` 改成 `"under-review"`，它就回到主列表；没有撰写中的稿件时，小标题也不出现。小标题的文字在 `tools/build.mjs` 里（搜 `MANUSCRIPTS`）。
- **`authors`** 是作者列表，按论文上的顺序、照论文上的写法填英文名，可选。它显示在标题下面一行，中英德三种语言都一样（论文是英文的，名字不翻译）。你自己的名字会用正文颜色、稍粗的字重突出出来；"你自己"是哪个名字由文件里的 `AUTHOR_SELF` 决定。作者列表已经说明了你是第几作者，所以 `meta` 里不必再写"第一作者"。
- **`meta`** 是状态标签旁边那行小字，通常只写刊名，可选；没有就删掉这个字段。**期刊或会议名用 `<em>…</em>` 包起来**，它会用衬线斜体显示（中英文两份都包）。只包拉丁字母写的名字；如果是中文刊名就不要包，中文不用斜体。
- **`links`**：只有填了的链接才会显示成按钮，没填的不显示；四个都没填时，卡片上就没有按钮这一行。

**论文被录用 / 发表之后**，把这一项改成下面这样（`status` 改成 `"published"`，补上链接）：

**模板：论文发表后的完整写法**

```js
  {
    status: "published",
    title: {
      en: "<a href=\"https://doi.org/10.xxxx/xxxxx\" target=\"_blank\">Paper Title in English</a>",
      zh: "<a href=\"https://doi.org/10.xxxx/xxxxx\" target=\"_blank\">论文中文标题</a>"
    },
    authors: ["Tejing Wang", "Fei Hao"],
    meta: {
      en: "<em>Journal Name</em>, 2027",
      zh: "<em>Journal Name</em>，2027"
    },
    links: {
      pdf: "https://example.com/paper.pdf",
      arxiv: "https://arxiv.org/abs/2601.00000",
      code: "https://github.com/dank666/your-repo",
      bibtex: String.raw`@article{wang2027example,
  title   = {Paper Title in English},
  author  = {Wang, Tejing and Hao, Fei},
  journal = {Journal Name},
  year    = {2027}
}`
    }
  },
```

- **想让标题本身可以点击**：像上面那样，在标题文字外面包一层 `<a href="…">`（中英文两份都要包）。
- **`pdf`、`arxiv`、`code`** 填网址；**`bibtex`** 直接把整条 BibTeX 文本填进去，读者点 BibTeX 按钮就会把它**复制到剪贴板**。
- **BibTeX 一定要写成 ``String.raw`…` ``这种形式**（`String.raw` 加一对反引号，可以多行）。BibTeX 里常有反斜杠（`{\"o}`、`\textit`、`\&`、`\url`），而普通的 JavaScript 多行字符串会曲解反斜杠：`\t` 会变成制表符，`\u` 后面不是十六进制数字时甚至直接报 `SyntaxError`。`String.raw` 会把每个字符原样保留。
- 想让没填的链接也显示出来（灰色虚线的"占位"，意思是"论文发表后提供"）：把文件里的 `SHOW_PLACEHOLDER_LINKS` 改成 `true`。

### 5.3 Awards（获奖）

奖项分成"组"（现在有 Competitions 和 Software Copyrights 两组），每组是一张卡。

**模板：往已有的一组里加一项**（加到那一组的 `items` 数组里；**把最强的放前面**）

```js
      {
        en: "Prize name, Competition name (Year)",
        zh: "赛事名称 · 奖项名称（年份）"
      },
```

**模板：新增一整组**（加到 `awards` 数组里）

```js
  {
    title: { en: "Scholarships", zh: "奖学金" },
    items: [
      { en: "Scholarship name (Year)", zh: "奖学金名称（年份）" },
    ]
  },
```

- 竞赛那一组有一行 `visible: 3`，意思是**默认只显示前 3 项**，其余折叠在"Show N more / 再显示 N 项"按钮后面。想多显示几项就改这个数字；不想折叠就删掉这一行；别的组想折叠就给它加一行 `visible: 数字`。
- 因为是按顺序显示的，**最强的奖项要放在最前面**。

### 5.4 Projects（项目经历）

在 `projects` 数组里加一项，**排在前面的先显示**。`title` 和 `description` 是必须的，其余都可选。

**模板：新增一个项目**

```js
  {
    title:       { en: "Project Name", zh: "项目名称" },
    tagline:     { en: "Role · status · advisor", zh: "角色 · 状态 · 导师" },
    description: { en: "English description.", zh: "中文描述。" },
    figure: {
      type: "flow",
      steps: [
        { label: { en: "Input", zh: "输入" }, title: { en: "What goes in", zh: "输入什么" } },
        { label: { en: "Method", zh: "方法" }, title: { en: "What is done", zh: "做了什么" } },
        { label: { en: "Output", zh: "输出" }, title: { en: "What comes out", zh: "得到什么" } }
      ],
      caption: { en: "Schematic overview.", zh: "示意图。" }
    },
    links:   [{ label: { en: "Read more →", zh: "了解更多 →" }, href: "reading.html" }],
    gallery: [{ src: "images/my-project-screenshot.webp", alt: "Description of the image", width: 1280, height: 690 }]
  },
```

各个可选字段：

- **`tagline`**：标题下面的一行小字（角色、时间、导师、是否完成）。
- **`figure`**（示意图），三种类型选一种：
  - `type: "flow"`：几个方框加箭头，表示"输入 → 方法 → 输出"（手机上自动竖排）。
  - `type: "scope"`：一个中心框加几个并列的标签，表示"范围"。写法：`{ type: "scope", title: { en: "…", zh: "…" }, items: [{ en: "…", zh: "…" }, …], caption: { en: "…", zh: "…" } }`（目前没有项目用到）。标签之间会自动画成树形连接线，**适合 2 到 5 个较短的标签**；手机上标签会换行，连接线会自动隐藏、只显示成一组。`caption`（图注）是可选的，不想要就删掉这个字段。
  - `type: "image"`：放你自己画的图：`{ type: "image", src: "images/my-figure.webp", alt: "图的文字说明", width: 1200, height: 600, caption: { en: "…", zh: "…" } }`。
- **`links`**：项目卡下方的一行链接，可以放多个。
- **`gallery`**：截图画廊。点击缩略图会放大（有灯箱，`Esc` 关闭，左右方向键切换）。
  - `src` 是图片路径（先把图片放进 `images/`，见[第 8 节](#8-图片怎么压缩命名放进页面)）。
  - `width` / `height` 是图片的**实际像素尺寸**（用来提前占好位置，避免加载时页面跳动）。
  - `alt` 是给读屏软件和图片加载失败时看的文字说明，**每张图都要写**。

### 5.5 构建报错对照表

构建失败时会打印一行 `Build failed: …`，对照下面找原因：

| 报错里的话 | 原因和解决 |
| --- | --- |
| `news[0].text: needs a non-empty "en" AND "zh" text` | 第 1 条 News 的中文或英文是空的 / 漏写了。`[0]` 是数组里的第几项（从 0 开始数） |
| `news[2].date: expected 'YYYY-MM'` | 日期格式不对，要写成 `"2026-09"` 这种（月份两位数） |
| `publications[1].status: expected one of …` | `status` 写错了，只能是 `in-preparation` / `under-review` / `preprint` / `published` |
| `projects[0].figure.type: expected 'flow', 'scope' or 'image'` | 示意图的 `type` 写错了 |
| `projects[0].figure.steps: a flow needs at least 2 steps` | `flow` 至少要有 2 个步骤 |
| `index.html has no "GENERATED: xxx" block` | `index.html` 里对应的 `GENERATED` 注释被删了，或者你删了整个板块却没同步改 `tools/build.mjs`（见 [7.2](#72-删除一个板块)） |
| 屏幕上出现 `data/content.mjs:行号`、那一行的内容和 `SyntaxError: Unexpected identifier …` | JavaScript 语法错误。最常见的是**上一行末尾漏了逗号**：Node 报的是**漏逗号的下一行**（它到那里才发现不对劲），所以要**看它指的那一行和上一行**。其他原因：引号没配对、字符串里有没转义的 `"`、花括号没配对 |
| `Cannot find module` / `command not found: node` | 没装 Node，或不在仓库目录里运行 |

---

## 6. 直接在 index.html 里手写的部分

这些板块没有放进数据文件，直接改 `index.html`。**每处文字都要中英文两份**（[第 4 节](#4-中英文双语是怎么工作的必读)）。

### 6.1 怎么找到要改的地方

用编辑器搜索（`Cmd+F`）：

| 要改 | 搜 |
| --- | --- |
| 首屏（名字、副标题、联系方式、合作说明） | `class="hero"` |
| About | `id="about"` |
| Research 陈述 | `id="research"` |
| Education | `id="education"` |
| Experience | `id="experience"` |
| Skills | `skill-list` |
| Contact | `id="contact"` |
| 页脚 | `class="footer"` |
| 导航栏 | `class="nav-links"` |
| 网页标题、描述、分享预览 | `og:title` |
| 结构化数据（搜索引擎看的） | `application/ld+json` |
| 四个生成式板块 | `GENERATED` |

**别对 `index.html` 使用编辑器的"格式化文档 / Format Document"**：它会重排缩进、折断长句，让改动变得很大很乱。

### 6.2 首屏（hero）

搜 `class="hero"`，里面有：

- **名字**：`<h1 data-i18n data-lang-en="Tejing Wang" data-lang-zh="王特警">Tejing Wang</h1>`——改名字要改**两个属性和中间的文字**共三处。紧跟在它后面的 `<span class="hero-latin lang-zh">Tejing Wang</span>` 是**中文模式下**显示在中文名旁边的罗马字名（衬线体、灰色），改名时也要改。名字还出现在很多别的地方（导航栏左上角、网页标题、分享预览、结构化数据、页脚版权、`reading.html` 和 `lattice.html`），改名后在整个仓库里搜 `Tejing Wang` 和 `王特警`，把所有出现的地方一起改。
- **一句话身份介绍**：`<p class="hero-lede lang-en">` 和 `<p class="hero-lede lang-zh">` 各一份，写"我是谁、在哪里"（导师写在 About 第一段里，名字带链接）。身份变了（比如正式入学）要记得改这里。英文那份用衬线体显示、字号更大，中文那份保持正文字体。
- **研究方向标签**：`<p class="subtitle lang-en">` 和 `<p class="subtitle lang-zh">` 各一份，每个方向包在一个 `<span class="nw">…</span>` 里，显示成一行强调色的文字，方向之间的间隔号 `·` 是样式自动加的。加一个方向就加一个这样的 `<span>`，**不要**自己再写 `·`（自动加的间隔号在换行时不会落在行首或行尾，手写的会）。
- **概念格演示的链接** `class="hero-demo"`：研究方向下面那一行，指向 `lattice.html`。它和下面联系方式那一行是同一种写法（小图标 + 文字，灰色，鼠标悬停时变成强调色），两行之间只隔一个行距，看上去是一组链接；这样强调色的文字仍然只有研究方向那一行。三种语言的文字都在同一个 `<a>` 里；每份文字的**最后一个词和箭头**包在 `<span class="hero-demo-end">` 里，保证窄屏换行时箭头不会单独掉到下一行。改措辞时保持这个结构。不想要了就删掉这一整段 `<p>`。
- **联系方式那一行** `class="hero-contact"`：下载简历、学校邮箱、GitHub、ORCID、LinkedIn、Twitter（X）。下载简历排在最前，是一个加粗带下划线的强调色链接，**只有仓库里有 `CV.pdf` 时才显示**（见[第 9 节](#9-简历-cv)）；其余每一项是"小图标 + 名字"（邮箱的写法见 6.6）。
  - 图标是直接写在 HTML 里的 `<svg class="hero-icon">`，颜色跟着文字走（不用品牌色），深色模式和鼠标悬停时会自动变色。**加一项时照着旁边的写法抄一份**，换掉链接、名字和 `<svg>` 里的图形；图标要用**单色**的，尺寸由样式统一成 16px。
  - **Google Scholar 目前没有放上来**（还没有主页，页面上不留"待添加"的占位）。有了主页之后，在 ORCID 那一项后面加上下面这段，Contact 板块里也加一项（见 6.6）：

    ```html
            <span class="sep" aria-hidden="true">·</span>
            <a href="你的主页网址" target="_blank" rel="noopener"><svg class="hero-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.242 13.769 0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/></svg>Google Scholar</a>
    ```

- **头像下面那行跳舞的小人** `class="dancing-men"`：福尔摩斯故事《跳舞的小人》（1903）里的密码，每个小人是一个字母，举旗表示一个单词结束；鼠标移上去（手机上点一下）会显示字母。由 `dancing-men.js` 画出来。换一句话就改 `data-message="ELEMENTARY"`，注意：
  - **只能用这 11 个已经画好的字母：A C E H L M N O R T Y**，其余字母会被跳过。原著一共出现过 18 个字母，另外 7 个（B D G I P S V）要用时在 `dancing-men.js` 的 `FIGURES` 里照原著插图补画；F J K Q U W X Z 原著里没有，不要自己编。
  - 头像宽度下**最多放 10 个字母**左右，再长就会超出头像。
  - 不想要了就删掉这一行 `<button>`。
- **"欢迎合作"那句话** `class="hero-open"`：想改措辞或暂时去掉，直接改或删这一整段 `<p>`。Contact 里还有一句同样的 `class="contact-open"`，要一起改。

### 6.3 About 和 Research

搜 `id="about"` / `id="research"`。里面是一个个成对的段落：

**两个板块的分工**（避免写重复）：About 只写**事实**——我是谁、在哪里读书、跟谁读、研究兴趣有哪些、下一步打算；研究陈述写**想法**——我关心什么问题、已经做了什么、接下来想做什么。"为什么关心这个问题"这类话只放在研究陈述里，About 里不要再说一遍。

**模板：新增一段（放在 `<div class="card">` 里面，中英文各一份）**

```html
          <p class="lang-en">
            English paragraph.
          </p>
          <p class="lang-zh">
            中文段落。
          </p>
```

段落里的链接写法：`<a href="https://…" target="_blank">链接文字</a>`。

**把研究陈述里的某一句标成引言句**（用衬线斜体显示）：在**英文**段落里把那句话包起来，`<span class="statement-quote">That one sentence.</span>`。中文那份不用包，包了也不会有任何变化，因为中文不用斜体（见 [15.2](#152-字体和宽度)）。

### 6.4 Education 和 Experience

搜 `id="education"` / `id="experience"`。每一条是一个 `timeline-item`，**越新的放越上面**。

**模板：Education 新增一条（加在 `<div class="timeline">` 里最前面）**

```html
        <div class="timeline-item">
          <div class="timeline-meta lang-en">
            <span>University Name</span>
            <span>2027 – 2030</span>
          </div>
          <div class="timeline-meta lang-zh">
            <span>学校中文名</span>
            <span>2027 年 – 2030 年</span>
          </div>
          <h3 class="lang-en">Degree Name</h3>
          <h3 class="lang-zh">学位名称</h3>
          <p class="lang-en">School or Department · City, Country</p>
          <p class="lang-zh">学院 · 城市，国家</p>
        </div>
```

**模板：Experience 新增一条**

```html
        <div class="timeline-item">
          <div class="timeline-meta lang-en">
            <span>Institution Name</span>
            <span>Mon YYYY – Mon YYYY</span>
          </div>
          <div class="timeline-meta lang-zh">
            <span>机构中文名</span>
            <span>YYYY 年 M 月 – YYYY 年 M 月</span>
          </div>
          <p class="lang-en">
            Role · Supervised by
            <a href="https://example.com" target="_blank">Prof. Name</a>
          </p>
          <p class="lang-zh">
            职位 · 导师：
            <a href="https://example.com" target="_blank">某某教授</a>
          </p>
          <p class="lang-en">What I worked on, in one or two sentences.</p>
          <p class="lang-zh">做了什么，一两句话。</p>
        </div>
```

**写描述时的原则**：只写你实际做过的、能被人核实的事；没做完的项目就写"参与了 / 了解了 / 学习了"，不要写成"完成了"。

### 6.5 Skills

搜 `skill-list`。每一类是一行（`skill-row`），前面的排在前面显示。

**模板：新增一类技能**

```html
        <div class="skill-row">
          <dt><span class="lang-en">Category</span><span class="lang-zh">类别</span></dt>
          <dd><span class="lang-en">Comma-separated skills.</span><span class="lang-zh">用顿号分隔的技能。</span></dd>
        </div>
```

### 6.6 Contact（联系方式）

搜 `id="contact"`。每一项是一个 `contact-item`。

**邮箱**不是直接写在 HTML 里的：地址被拆成 `data-u`（@ 前面的部分）和 `data-d`（@ 后面的部分）两个属性，由页面脚本在浏览器里拼起来，所以**只读网页源码的简单爬虫找不到**（没开 JavaScript 时页面显示成 `name [at] domain [dot] tld`）。

**模板：新增或修改一个邮箱**（首屏和 Contact 各有这样的写法，两处都要改）

```html
<a class="email-link" href="#contact" data-u="name" data-d="example.edu">name [at] example [dot] edu</a>
```

例如 `wtejing@gmail.com` 是 `data-u="wtejing" data-d="gmail.com"`。要改邮箱，就改这三处：`data-u`、`data-d`，和中间显示的 `[at] [dot]` 版本。

**不想把地址显示出来，只显示一个名字**（目前没有用到，留着备用）：加一个 `data-label` 属性，中间的文字写成要显示的名字。点击仍然是发邮件，但页面上看不到地址：

```html
<a class="email-link" href="#contact" data-u="name" data-d="gmail.com" data-label="Gmail">Gmail</a>
```

> 这只能挡住最简单的爬虫。请注意：Git 历史里早先提交过的明文地址是**删不掉**的，别人仍然能在仓库历史里翻到。

**模板：加上 Google Scholar**（页面上现在没有这一项；有了主页之后，把下面这段加在 ORCID 那个 `contact-item` 的前面）

```html
        <div class="contact-item">
          <div class="contact-label">Google Scholar</div>
          <div class="contact-value"><a href="https://scholar.google.com/citations?user=你的ID" target="_blank" rel="noopener">Google Scholar profile</a></div>
        </div>
```

ORCID、GitHub 是同样的写法。**CV 那一行**带着 `data-cv hidden`：它和首屏的下载简历链接一样，只有仓库里有 `CV.pdf` 时才显示（见[第 9 节](#9-简历-cv)），这两个属性不要删。加了新的个人主页链接（Scholar、LinkedIn 等）后，顺手把它也加进 [6.8 结构化数据](#68-结构化数据搜索引擎看的)的 `sameAs` 里。

### 6.7 页脚

- **"Last updated"是自动的**：页面加载时向服务器询问这个页面的最后修改时间（在 GitHub Pages 上就是最近一次推送发布的时间），不用手改。`node tools/build.mjs` 每次运行也会把 HTML 里的兜底文字刷新成当月，只在页面拿不到服务器时间时才会看到它。
- **隐私说明**：页脚有两句，平时显示"仅统计城市级别的匿名访问次数"，**统计脚本（第 12 节）启用后**会自动换成"同时包含页面浏览统计"那一句，不用手动切换。
- 版权年份在 `class="footer"` 里，每年手动改一下。
- **版权那行后面的小星星**（`class="footer-star"`）是去 Constellation 打卡页的唯一入口：这一页不放进导航，只作为彩蛋留在页脚。星星平时是淡灰色，鼠标移上去变成强调色，提示文字随语言切换（`data-title-en` / `data-title-zh` / `data-title-de`）。

### 6.8 结构化数据（搜索引擎看的）

搜 `application/ld+json`。这是一小段给搜索引擎看的"名片"（姓名、职位、学校、`knowsAbout`（擅长的领域）、`sameAs`（你在别处的主页））。改了研究方向、职位、或加了 Scholar / LinkedIn 之后，顺手更新这里：`knowsAbout` 里只写你确实可以被认为擅长的领域；`sameAs` 里放你在别的网站的个人主页链接。**别在这里放邮箱**（会被爬虫直接读到）。

---

## 7. 增加、删除、调整板块和导航

### 7.1 加一个新板块

假设要加一个 "Teaching" 板块。分两步：

**第 1 步：在 `index.html` 里加板块**（放在你想让它出现的位置，即某个 `</section>` 后面、下一个 `<section` 前面）：

**模板：新板块**

```html
    <section class="section" id="teaching">
      <div class="section-header">
        <h2 class="section-title"><span class="lang-en">Teaching</span><span class="lang-zh">教学</span></h2>
      </div>

      <div class="list">
        <div class="card">
          <h3 class="lang-en">Item title</h3>
          <h3 class="lang-zh">条目标题</h3>
          <p class="lang-en">English description.</p>
          <p class="lang-zh">中文描述。</p>
        </div>
      </div>
    </section>
```

**第 2 步：在导航栏里加一个链接**（搜 `class="nav-links"`），`href="#teaching"` 要和板块的 `id="teaching"` **完全一致**：

```html
            <a href="#teaching"><span class="lang-en">Teaching</span><span class="lang-zh">教学</span></a>
```

放进主栏还是"More"菜单见 [7.4](#74-导航栏)。

**这些是自动的，不用你管：**

- 板块标题前面的**编号**（01、02……）按出现顺序自动编。
- **版式**自动套用：宽屏上标题在左边一栏、内容在右边一栏，板块之间是一条细线（线头有一小段强调色）；窄于 900px 时标题回到内容上方。
- **滚动到哪个板块，导航里对应的链接就高亮**（前提是板块有 `id`）。
- **统计**（第 12 节）会自动给它加上"板块被阅读"的事件。

`id` 只能用**小写英文字母、数字和短横线**。

### 7.2 删除一个板块

**手写的板块**（About、Research、Education、Experience、Skills、Contact）：

1. 在 `index.html` 里删掉整段 `<section class="section" id="…"> … </section>`。
2. 在导航栏里删掉对应的 `<a href="#…">…</a>`。
3. 完成。编号会自动重排。

**生成式板块**（News、Publications、Awards、Projects）：除了上面两步，还要**告诉构建脚本别再找它**，否则构建会报错 `index.html has no "GENERATED: xxx" block`：

1. 在 `index.html` 里删掉整段板块（包含里面的 `GENERATED` 两行注释）。
2. 删掉导航栏里的链接。
3. 打开 `tools/build.mjs`，搜 `const blocks`，把对应的一行删掉。例如删除 Projects 板块，就删 `projects: renderProjects` 这一行（注意别留下多余的逗号）。
4. 运行 `node tools/build.mjs` 确认不再报错。数据文件里对应的数据可以留着，也可以一起删。

> **只是想暂时不展示、以后还要用？不用删。** 给 `<section>` 标签加上 `hidden` 属性，并删掉（或注释掉）导航栏里对应的链接：
>
> ```html
> <section class="section" id="awards" hidden>
> ```
>
> 板块就完全不显示了（编号会自动跳过它，生成式板块也不影响构建）。以后要恢复，把 `hidden` 去掉、把导航链接加回来即可。**不要用 `<!-- -->` 去注释生成式板块**：里面的 `GENERATED` 标记本身就是注释，会把外层的注释提前截断，页面会乱。

### 7.3 调整板块顺序

在 `index.html` 里**剪切整段 `<section> … </section>`，粘贴到新位置**即可。编号自动重排。导航栏里的链接顺序是**独立**的，要顺便调整一下（[7.4](#74-导航栏)）。

### 7.4 导航栏

搜 `class="nav-links"`，导航分两部分：

- **主栏**：`<nav class="nav-links">` 里直接排着的 `<a>`，一直显示。
- **More 菜单**：`<div class="nav-more-menu" id="navMoreMenu">` 里的 `<a>`，点"More"才出现。

**想把某个链接放进主栏或拿出来，就把那一行 `<a …>…</a>` 剪切粘贴到另一部分。** 主栏放太多会挤（屏幕宽度小于 900px 时，More 菜单会自动展开成一行可以横向滚动的链接，不受影响；右边还有没露出来的链接时，这一行的右端会渐隐并显示一个小箭头 `›`，提示可以横向滑动，滑到头就消失）。目前的经验是主栏放 6 个以内。

链接可以指向本页板块（`href="#id"`）或别的页面（`href="reading.html"`）。

**子页面的导航**（`reading.html`、`lattice.html`、`constellation.html`）是另一套：顶部列出主页、笔记、概念格演示，可以直接互相跳转，左上角的名字也能点回主页。每个页面里这几行是一样的，只有**当前页面那一行**多了 `class="active" aria-current="page"`（显示成带下划线）。所以加、删、改名一个页面时，三个子页面的这段导航都要改一遍。**星座（Constellation）不在任何导航里**（打卡是私事，不该和学术内容并列），入口只有主页页脚的小星星（见 [6.7](#67-页脚)）；只有 `constellation.html` 自己的导航里留着它那一行，标成当前页。三个子页面里这段导航外面都包了一层 `<div class="nav-links-wrap">`：手机上链接排不下、可以横向滑动时，右端会渐隐并显示一个小箭头 `›`，滑到头就消失（和主页的做法一样）。

### 7.5 网页标题、描述、分享预览

每个页面（`index.html`、`reading.html`、`lattice.html`）的 `<head>` 里有一组 meta 标签，决定了**浏览器标签页标题、搜索结果里的描述、以及在微信/邮件/Slack 里分享链接时的预览卡片**。搜 `og:title` 就能找到。要改的是这些（每个页面各自独立）：

| 标签 | 作用 |
| --- | --- |
| `<title>` | 浏览器标签页标题，也是搜索结果的标题 |
| `<meta name="description">` | 搜索结果里的描述 |
| `og:title` / `twitter:title` | 分享预览的标题（通常和 `<title>` 一致） |
| `og:description` / `twitter:description` | 分享预览的描述 |
| `og:url` | 这个页面的正式网址 |
| `og:image` / `twitter:image` | 分享预览的图片，**必须是完整网址**（`https://dank666.github.io/images/avatar.jpg`），并且用 **JPG 或 PNG**（不要用 WebP，有的平台不显示） |

改了预览图或标题后，**微信、LinkedIn 等平台会缓存旧的预览**，可能要等一阵才刷新。

### 7.6 新增一个独立页面

最省事的办法是**复制 `reading.html` 当模板**（它有完整的顶栏、语言切换、深色模式），改名，然后逐项检查：

- [ ] `<title>`、`description`、`og:*`、`twitter:*` 都改成新页面的
- [ ] 页面底部有 `<script src="analytics.js" defer></script>`（统计才会覆盖这个页面）
- [ ] 页脚里有 `id="analyticsNote"` 那一段（统计启用时页脚说明才准确；可以照抄 `reading.html`）
- [ ] 中英文内容都成对
- [ ] 在 `sitemap.xml` 里加一条 `<url><loc>https://dank666.github.io/新页面.html</loc></url>`
- [ ] 从主页导航（主栏或 More 菜单）链到它
- [ ] 把它加进**每个子页面**顶部的页面导航（见 [7.4](#74-导航栏) 末尾），新页面自己的那一条带上 `class="active" aria-current="page"`
- [ ] 本地预览：中英文、深色模式、手机宽度、控制台无报错

---

## 8. 图片：怎么压缩、命名、放进页面

### 8.1 原则

- **格式用 WebP**（比 JPG 小三成左右，所有现代浏览器都支持）。头像和分享预览图例外，见下面。
- **宽度不超过 1400 像素，体积几百 KB 以内。** 手机拍的原图动辄几 MB，会让网站变慢。
- **文件名用小写英文、数字和短横线，要有意义**：`nextscience-home-feed.webp` 是好名字，`IMG_4911.jpeg`、`截图 2026-09-01.png` 不是。
- **不要有空格和中文。** GitHub Pages 区分大小写，`Photo.JPG` 和 `photo.jpg` 是两个文件，**大小写写错本地能看到、线上就是裂图**——所以一律小写。
- 图片放在 **`images/`** 目录。

### 8.2 命令（macOS）

```bash
# 1. 装一次转换工具
brew install webp

# 2. 如果原图很大：先把最长边缩到 1400 像素（macOS 自带 sips）
sips -Z 1400 原图.jpg --out /tmp/resized.jpg

# 3. 转成 WebP，直接输出到 images/ 并起一个有意义的名字
cwebp -q 82 -m 6 /tmp/resized.jpg -o images/my-project-screenshot.webp

# 4. 查看图片的实际尺寸（要填进数据文件的 width / height）
sips -g pixelWidth -g pixelHeight images/my-project-screenshot.webp
```

`-q 82` 是画质（0 到 100，82 基本看不出损失）。不想用命令行的话，可以用网页版 [Squoosh](https://squoosh.app/)：拖进图片，选 WebP，下载。

### 8.3 放进页面

- **项目截图 / 示意图**：路径和尺寸写进 `data/content.mjs`（[5.4](#54-projects项目经历)）：`{ src: "images/xxx.webp", alt: "文字说明", width: 1280, height: 690 }`，然后构建。
- **Notes 页、其他手写页面里的图片**：`<img src="images/xxx.webp" alt="文字说明" width="1280" height="690" loading="lazy" decoding="async">`。`loading="lazy"` 让图片滚动到附近才加载；`alt` 一定要写。

### 8.4 头像

- 头像有**两个文件**：`images/avatar.webp`（主用）和 `images/avatar.jpg`（给不支持 WebP 的老浏览器，也**用作微信/邮件里链接预览图**），是同一张照片。**换头像要两个都换。**
- 目前是 700×700（1:1）。头像显示在一个圆形框里，四角会被裁切，所以**把脸放在照片中间**。
- 命令：

```bash
# 假设新照片是 new-photo.jpg，先裁成/缩成约 700 像素宽
sips -Z 700 new-photo.jpg --out images/avatar.jpg
cwebp -q 82 images/avatar.jpg -o images/avatar.webp
sips -g pixelWidth -g pixelHeight images/avatar.jpg     # 看一下实际尺寸
```

- 如果新照片的尺寸不是 700×700，去 `index.html` 里搜 `class="avatar"`，把那个 `<img>` 的 `width`、`height` 改成实际尺寸。
- **想让头像显示得更大或更小**：在 `index.html` 的样式里搜 `.avatar-wrap`，改 `width` 和 `height`。一共三档：桌面是 `200px`；文件靠后的 `@media (max-width: 900px)` 里是 `160px`；`@media (max-width: 640px)`（手机）里是 `96px`，这一档头像在名字上方。前两档要同时把 `.hero-card` 的 `grid-template-columns` 第一列改成同样的数字，否则文字和头像之间的间距会不对。桌面这一档最好连 `--label-col` 一起改（见 [15.2](#152-字体和宽度)）：头像和下面各板块的标题共用左边这一栏，宽度一致才对得齐。

### 8.5 网站图标

`favicon.svg`、`favicon.ico`、`icon-16.png`、`icon-32.png`、`apple-touch-icon.png` 都在仓库根目录，是浏览器标签页和手机主屏幕上的小图标。**换图标时保持文件名和尺寸不变**，直接覆盖就行。

- `favicon.svg` 是源文件：深蓝色圆底，上面是白色衬线体的 "T" 和浅蓝色斜体的 "w"。字母是画出来的图形而不是文字，所以在任何电脑上都长得一样。它的颜色是写死的（深蓝 `#12355b`、浅蓝 `#6ea9d8`），不跟页面的 `--accent` 走。
- 其余几个是和它配套的位图：`icon-16.png`、`icon-32.png`（圆形，四周透明）、`apple-touch-icon.png`（180×180，**方形不透明**的白底，因为 iOS 会自己裁圆角，透明处会变黑）、`favicon.ico`（里面是 16、32、48 三个尺寸）。换了 `favicon.svg` 之后这几个要一起换，可以让 Claude 做。
- **导航栏左上角名字前面的小标**就是 `favicon.svg` 这个文件本身（四个页面里搜 `logo-mark`，是一个 `<img>`），所以换了图标它会自动跟着变，浅色和深色模式下是同一个样子。点它（或旁边的名字）：在主页是回到顶部，在子页面是回到主页。

### 8.6 删图

图片不用了：删掉文件，同时去数据文件或 HTML 里删掉引用它的那一行（否则线上会出现裂图）。历史里还会保留旧文件，这是正常的。

---

## 9. 简历 CV

- 把 PDF 命名为 **`CV.pdf`** 放在仓库**根目录**。主页首屏的"下载简历"链接和 Contact 里的 CV 那一行会自动出现，点击直接打开 PDF，不用改任何代码。
- 在 `CV.pdf` 上传之前，这两处**都不显示**：页面加载时会用一次 HEAD 请求检查 `CV.pdf` 在不在，确认存在才把它们显示出来（在 `index.html` 里它们带着 `data-cv hidden` 两个属性）。所以页面上不会出现打不开的链接，也没有"还没上传"的提示。
- **更新简历**：用同名的新文件覆盖旧文件，提交推送。浏览器可能缓存旧版本约 10 分钟。
- 想知道简历被点了几次：在简历 PDF 里写的个人主页链接后面加 `?ref=cv`（见[第 12 节](#12-统计goatcounter)）。

---

## 10. Notes 页（论文库和短文笔记）

`reading.html`（页面显示名称是 **Notes / 笔记**）里有两种条目：**论文**（读过的论文，可以附上自己的阅读笔记）和**短文笔记**（自己写的短文）。它们的数据都在文件里的 JavaScript 数组中，不用碰 HTML。

### 10.0 用论文库工具增删改（推荐）

不用手改 `reading.html`，在 Finder 里双击 **`tools/papers/start.command`**（或在终端运行 `node tools/papers/server.mjs`），浏览器会打开一个本地页面"论文库"：

- **新增**：在最上面的框里粘贴 DOI、arXiv 编号、论文网址或标题，点"查找"，标题、作者、年份、期刊、链接会自动填好（来源 Crossref / arXiv；年份按首次公开算，链接优先用 DOI，和 10.2 的约定一致）。再选项目和分类，写阅读笔记，保存。
- **修改 / 删除**：点左上角"列表"（或按 `/`）拉出论文列表，点一篇就收起列表、在全宽的编辑区里打开（列表可以搜索、按项目筛选，"未发布 / 没有笔记 / 缺译文"三个快捷筛选在篇数那一行右边；Esc 收起）。
- **项目和分类**：右上角"项目"，或在论文的项目一栏点"＋ 新项目"。可以新建项目、改中英德名称、添加或删除分类；编号（`id`）按英文名自动生成，保存后不再改。还有论文的项目不能删除，删除一个还在用的分类前会提示有几篇论文用到它。
- **笔记翻译**：中文、德文框上面有两个链接。"Google 翻译"会带着英文原文打开谷歌翻译，把译文贴回来就行；"从英文翻译"调用硅基流动的免费模型（Qwen3-8B，限流时换 GLM-4-9B）直接填进去，只能当初稿，⌘Z 可以撤回。
- **保存**只改 `reading.html` 里这一篇的那几行，其余内容（注释、顺序、别的条目）一个字节都不动；保存前会检查页面脚本能不能正常运行，有问题就不写入。新论文放在同一项目的最后一篇后面。
- **发布**：右上角"发布"会列出这次新增、修改、删除的论文和项目，确认后提交 `reading.html` 并推送到 GitHub（只提交这一个文件，别的改动不受影响）。GitHub 上有本地没有的提交时会停下来，提示先 `git pull`。
- **预览网页**：打开本地的 Notes 页，看保存后的效果。

翻译用的 API key 放在仓库**外面**的 `~/.config/personal-website/llm.env`（仓库是公开的，key 不能放进来），格式是 `LLM_BASE_URL=`、`LLM_API_KEY=`、`LLM_MODEL=`、`LLM_FALLBACK=` 四行；任何兼容 OpenAI 接口的服务都能用，改完不用重启。没有这个文件也没关系，"Google 翻译"照样能用。

工具只监听本机（127.0.0.1），关掉终端窗口就停止。代码在 `tools/papers/`（`store.mjs` 负责读写 `PAPERS` 和 `PROJECTS`，有测试 `tests/papers-store.test.mjs`）。下面 10.1–10.6 是手改时的说明，用工具时可以不看。

### 10.1 结构

在文件里搜这三个：

- `var PROJECTS = [` ——项目，以及每个项目下面的分类（`groups`）
- `var PAPERS = [` ——论文条目
- `var NOTES = [` ——短文笔记条目

页面是"项目 → 分类 → 条目"三层：

- **分类**：搜索框下面那排按钮（全部 / 规划 / 记忆 / 验证 / 已有综述，后面的数字是篇数）。选"全部"时列表按分类分成几段，每段一个小标题，段内按年份从新到旧；点某个分类就只看那一类。
- **"有笔记"按钮**（篇数那一行的右端）：一键只看写了阅读笔记的论文（以及全部短文笔记）。它和分类、搜索可以叠加，按钮上的数字是在当前分类和搜索条件下有笔记的篇数；再点一次取消。一篇论文只要写了 `note_en` / `note_zh` / `note_de` 中的任何一个，就算"有笔记"，不需要另外做标记。
- **列表的排法**：同一年的论文排在一起，年份只在左边写一次（滚动时会停在那里），换年份的地方有一条细线；手机上年份写在这一组的上方。每篇是两行：标题，下面一行灰色的"作者 · 期刊或会议"。**作者超过 4 位时只显示前 3 位加 "et al."**（中文模式是"等"），鼠标停在上面能看到完整名单，搜索时仍然按完整名单匹配。有阅读笔记的论文，笔记紧跟在下面，左边一条强调色的竖线。
- **一篇论文属于哪个分类**，看它的 `topics` 里有没有那个分类的 `id`（比如 `topics: ['planning']`）。属于某个分类的标签不会再显示在条目上，其余标签显示成条目下面一行强调色的小字，点一下可以按它筛选。
- **项目**：现在有三个，神经符号智能体综述（`agent-survey`）、线索格（`cuelattice`）和 GeoMCQ（`geomcq`，地理选择题论文的参考文献）。有两个以上项目时，搜索框下面先是一排项目按钮（全部项目 / 各个项目，后面的数字是篇数，随搜索变化），选中某个项目后下面才出现它的分类按钮。
- **"全部项目"是默认页面，是一个总览**：每个项目一段，段标题是项目名和篇数，下面一行灰色小字列出它的分类（点一下就进入该项目的该分类），然后是它最新的 3 篇（个数由脚本里的 `PREVIEW_COUNT` 决定），最后一个"查看全部 N 篇 →"按钮进入这个项目。一旦搜索、点了"有笔记"或某个标签，总览就改成把每个项目里所有符合条件的条目都列出来。
- 卡片上不写项目名，也不写所属分类的标签（这些已经是段标题和按钮）。只有一个项目时没有项目按钮，项目名写在分类按钮前面。
- `NOTES` 里只要有一条，页面就会自动出现"全部 / 笔记 / 论文"的类型筛选。

### 10.2 加一篇论文

**模板：新增一篇论文**（加到 `PAPERS` 数组里）

```js
    {
      title_en: 'Paper title in English',
      authors: 'Author One, Author Two',
      year: 2026,
      venue: 'Journal or Conference Name',
      link: 'https://example.com/paper',
      project: 'agent-survey',
      topics: ['some-topic', 'another-topic'],
      note_en: 'Your own reading note in English.',
      note_zh: '你自己的中文阅读笔记。'
    },
```

- `link` 没有的话留空字符串 `''`，标题就不会变成链接。
- `project` 必须是 `PROJECTS` 里某一项的 `id`。一篇论文同时属于几个项目时写成列表，比如 `project: ['cuelattice', 'geomcq'],`（Qi、Wei、Yao 2014 就是这样）：它会出现在每个项目里，但总数只算一次。不要为此把同一篇论文写两遍。
- `topics` 是自己起的标签，用来筛选，用英文小写加短横线。其中要有一个是所属项目某个分类的 `id`（见 [10.4](#104-加一个新的项目或分类)），否则这篇会落到列表最后的"其他"里。
- `title_zh` 是可选的：论文有正式的中文标题时才加这一行（`title_zh: '中文标题',`）；不写的话中文模式下也显示英文标题。不用再把期刊和年份写进标题，下面那行已经有了。
- `note_en` / `note_zh` 是可选的：还没写阅读笔记的论文可以两行都不写，页面上就不显示"阅读笔记"那一块；写了之后，这篇会自动出现在"有笔记"的筛选结果里。
- **从综述的文献表批量补论文时的对应关系**（现有条目都是这样填的）：`title_en`、`authors` 取自参考文献的 BibTeX；`year` 用分类总表的 `year_first_public`（首次公开的年份）；`venue` 用 BibTeX 里的期刊或会议名，没有就写 `'arXiv'`；`link` 优先用 DOI（`https://doi.org/…`），其次 arXiv 编号；`topics` 按支柱填 `planning` / `memory` / `verification`。

### 10.3 加一篇短文笔记

**模板：新增一篇短文笔记**（加到 `NOTES` 数组里；文件里也有一份注释掉的模板）

```js
    {
      title_en: 'Note title',
      title_zh: '笔记标题',
      date: '2026-10',
      project: 'agent-survey',
      about: { title_en: 'Paper title', title_zh: '论文标题', link: 'https://example.com/paper' },
      topics: ['some-topic'],
      body_en: ['First paragraph.', 'Second paragraph.'],
      body_zh: ['第一段。', '第二段。']
    },
```

- `about` 是可选的：这篇笔记讲的是哪篇论文（显示成一行带链接的"关于论文"）。不需要就删掉。
- `project` 也是可选的。
- `body_en` / `body_zh` 是**字符串数组**，每个字符串是一段，段与段之间用逗号隔开。**两个数组的段数最好一样。**

### 10.4 加一个新的项目或分类

先在 `PROJECTS` 里加一项，论文或笔记里才能用它的 `id`：

```js
    {
      id: 'new-project-id',
      label_en: 'Project Name',
      label_zh: '项目中文名',
      groups: [
        { id: 'some-topic', label_en: 'Some Topic', label_zh: '某个分类' },
        { id: 'another-topic', label_en: 'Another Topic', label_zh: '另一个分类' }
      ]
    },
```

- `groups` 是可选的；不写的话这个项目的条目就是一个不分段的列表。
- **给现有项目加一个分类**：在它的 `groups` 里加一行，再把这个 `id` 写进相应论文的 `topics`。`groups` 里的顺序就是页面上按钮和分段的顺序。

### 10.5 写 JavaScript 数据时的几个陷阱

`reading.html` 里的字符串用的是**单引号** `'…'`：

- **文字里有英文单引号（撇号）**，比如 `I've`、`Fei Hao's`，**必须写成 `\'`**：`'I\'ve read this'`；或者整个字符串改用双引号 `"I've read this"`。不处理的话，整个页面的脚本会报错、内容全部消失。
- **每一项之间要有逗号，最后一项后面的逗号可以有也可以没有。**
- 改完**一定要打开浏览器控制台**（`Cmd+Option+J`）看有没有红色报错，有的话它会指出是哪一行。

### 10.6 删除和修改

- **删除**：把整个 `{ … },` 删掉。
- **修改**：直接改里面的文字。
- **改页面顶部的介绍**（"Short notes from my research, together with…"）：搜 `class="page-header"`，那里是普通的中英文成对 HTML。

---

## 11. 概念格演示

`lattice.html` 是一个纯前端的页面：左边是一张"对象×属性"的交叉表，右边实时画出它的经典概念格或三支概念格。**不需要后端，也不需要构建。**

- **计算部分**在 `lattice-core.js`（纯函数，不碰页面），**界面**在 `lattice.js`，**页面文字和样式**在 `lattice.html`。界面里由脚本生成的文字（按钮提示、统计、报错等）集中在 `lattice.js` 的 `STR` 里，每条是 `[英文, 中文, 德文]`。
- **页面上有什么**：
  - **表格**：点单元格添加或去掉叉号；点对象名或属性名会弹出一个小编辑框，可以改名或删除；表格末尾的 "+ 对象 / + 属性" 用来添加。属性名竖排：拉丁字母转 90° 自下而上读，中文逐字直排（脚本按名字里有没有汉字自动判断）。**撤销**按钮（或 `Cmd/Ctrl+Z`）可以退回最近 60 步。
  - **概念格**：三个按钮切换概念的种类，按钮上的数字是该种类的概念个数。节点上半部分填色表示这里标有属性，下半部分填色表示标有对象（教材里的画法）。跨了几层的边如果会穿过一个无关的节点，会画成弧线绕开。
  - **选中一个概念**（点节点，或点下面列表里的一行）：概念格里它上方和下方的概念保持高亮，其余变淡；表格里它的对象行、属性列变成强调色，交叉处的叉号连成一个矩形（"概念就是表格里的一个极大矩形"）；三支概念下，"肯定不具有"的属性名加删除线，对应的格子画斜纹。
  - **蕴含规则**：列出表格的规范基（Duquenne–Guigues basis），也就是能推出其余所有规则的最少一组规则，每条后面是满足前提的对象个数；前提里的属性在表中从不同时出现的，单独列在"从不同时出现"下面。点一条规则会选中对应的概念。
  - **与参考表对比**：点"与参考表对比"会把当前表存为参考；之后改动（或导入一张对象、属性都相同的表）时，表格里用实线圈标出"仅当前表有"的叉号、用虚线圈标出"仅参考表有"的；概念格里带外圈的节点是另一张表没有的概念；蕴含规则里会标出在另一张表中不成立的规则。可以在"当前表 / 参考表"之间切换看哪一张的概念格。**页面不预置任何对比数据**，参考表就是你自己存下的那张。
  - **导入**：粘贴或选择文件。支持带表头的 CSV / TSV（第一行是属性名，之后每个对象一行，有该属性的位置写 `x` 或 `1`）和 Burmeister 的 `.cxt` 格式。
  - **下载 SVG**：把当前的概念格存成独立的 SVG 文件（样式已写进文件里，可以直接放进幻灯片或论文）。
  - **复制链接**：整张表（名称、叉号、参考表、概念种类）都编码在网址的 `#` 后面，所以把地址发给别人，打开就是同一张表。格式写在 `lattice.js` 里 `encodeState` 上面的注释里。
- **版式**：宽屏上左右两栏，左栏的宽度跟着表格走（脚本把表格宽度写进 `--ctx-w`），较短的一栏在滚动时会停在视线里；窄于 900px 时变成单栏，顺序是表格、概念格、对比。
- **加一个示例表格**：在 `lattice.js` 里搜 `var PRESETS = {`，在里面加一项：

**模板：新增一个示例表格**

```js
    myexample: {
      label: ['My example', '我的例子'],
      objects: [['object A', '对象甲'], ['object B', '对象乙'], ['object C', '对象丙']],
      attrs: [['attribute 1', '属性一'], ['attribute 2', '属性二'], ['attribute 3', '属性三']],
      rows: [[0, 1], [1, 2], [0, 2]]
    },
```

  - `label` 和 `objects`、`attrs` 里的每一项都是 `[英文名, 中文名]`，后面可以再加第三个德文名（不写的话德语模式下显示英文）。
  - `rows` 里的**第 i 行**，列出**第 i 个对象具有的属性的下标（从 0 开始数）**。上面的例子里，对象甲有属性一、二，对象乙有属性二、三，对象丙有属性一、三。
  - 前面一项和这一项之间要有逗号。
- **大小限制**：表格最大 12×12、画出来的概念数上限 400，是 `lattice.js` 开头的 `MAX_OBJECTS`、`MAX_ATTRS`、`DRAW_LIMIT`。
- **页面里"三支概念"的定义**采用的是常见表述：三支概念等价于"给每个属性增加一个'否定'副本之后的概念"。如果你论文里的定义或记号不同，改 `lattice.html` 里的说明文字（搜 `lat-def`）和 `lattice-core.js` 顶部的注释。
- **改了 `lattice-core.js` 的计算逻辑之后，一定要运行测试**：`node tests/lattice-core.test.js`。它会拿一个独立的暴力算法逐项对照结果（概念、覆盖关系、标注位置、画图的层次，以及蕴含规则是否恰好是规范基），全部通过才说明算对了（[第 16 节](#16-自动检查和测试)）。改界面和示例表格不需要测试。

---

## 12. 统计（GoatCounter）

`analytics.js` 已经启用，统计后台在 **`https://dank666.goatcounter.com`**（登录后看）。它统计页面浏览、来源，以及主页每个板块有没有被读到；**不使用 cookie，不存 IP，不收集个人信息**。

- **所有页面只加载 `analytics.js` 这一个文件**（主页、Notes、概念格演示都已经加了）。**不要**再把 GoatCounter 官方给的那段 `<script>` 贴进页面，否则每次访问会被记两次。
- **开关**：`analytics.js` 里的 `GOATCOUNTER_CODE` 就是 `.goatcounter.com` 前面那一段。改成空字符串 `''` 就**完全关闭**（页面里不会多任何东西，页脚的隐私说明也自动恢复成只提访客地图的那句）；换成别的站点就填新的代码。
- **知道谁点了哪个链接**：给你发出去的链接加上 `?ref=` 参数，GoatCounter 会把它当作来源显示：
  - 简历里的主页链接：`https://dank666.github.io/?ref=cv`
  - 邮件签名：`https://dank666.github.io/?ref=email`
  - LinkedIn：`https://dank666.github.io/?ref=linkedin`
  - **建议按"用途"分组，不要给每个收件人单独编号**，那样就成了在追踪个人。
- **把自己排除在统计之外**：在你常用的浏览器里打开一次 `https://dank666.github.io/#toggle-goatcounter`。
- **板块阅读**：主页每个板块被读到时会记一次事件，路径形如 `section/about`、`section/research`……在后台的页面列表里能看到，具体位置以你后台界面为准。
- **不会被统计的**：本地预览（localhost、局域网地址、`file://`）、开启了 Do Not Track 的访客、被你排除的浏览器。
- **注意**：和访客地图一样，**中国大陆的网络多半连不上 GoatCounter**，所以这些数据主要反映海外访问。

---

## 13. 访客地图（Cloudflare Worker）

页脚上方的 **Visitors** 小区块在世界地图上按城市显示访问量：圆点越大越深，访问越多。它不是一个正式板块：没有编号，也不在导航里；**只有数据加载成功时才显示**，加载失败或还没有数据时整块隐藏，不留空框。只记录**城市级别**的匿名次数（经纬度取整到约 0.1°），**不存 IP，也不存 User-Agent**。

### 13.1 它是怎么工作的

- **前端** `visitors.js`：有人打开主页时，如果这个浏览器今天还没计过数，就向 Worker 发一次 `POST /hit`（`localStorage` 里的 `visitor-last-hit` 记着日期，所以**同一个浏览器每天只算一次**）；滚动到页脚附近时再 `GET /stats` 取数据画图，画好了才把区块显示出来（HTML 里它带着 `hidden`）。任何请求失败都是静默处理，区块保持隐藏，不影响页面其他部分。
- **后端** `visitor-worker/`（Cloudflare Worker + D1 数据库）：`POST /hit` 只接受来自 `https://dank666.github.io` 的请求；`GET /stats` 另外允许 localhost（本地预览用）。明显的爬虫（User-Agent 里有 bot、curl 等）不计数。
- **只统计线上访问**：在 localhost 或 `file://` 打开页面**不会**增加计数。
- **Worker 地址**填在 `visitors.js` 最顶部的 `API_BASE`（留空时区块不显示）。
- **圆点不会互相遮挡**：定位会把一个大城市拆成几个区（比如香港的 Kwai Chung、Hong Kong、Sha Tin），画图时把同一国家或地区里相距 40 公里以内的记录合成一个点（`MERGE_KM`），提示文字写成"Kwai Chung 等 3 处"；圆点大小跟着地图宽度走、有上限（`R_MIN`、`R_MAX`），访问再多也不会无限变大；仍然碰到一起的点会自动错开一点点，错不开就画小一些（`separate`）。这些只影响画图，数据库里的记录不变。
- **总访问数** = 数据库里所有城市的次数之和；**国家或地区数** = 不同的国家代码个数。
- 这是"尽力而为"的统计：来源检查可以被伪造，别把它当作严格准确的数字。

### 13.2 日常维护命令

**这些命令都在 `visitor-worker/` 目录里运行**（`cd visitor-worker`），需要已登录 Cloudflare（`npx wrangler login`，登录过期了就再登一次）。

```bash
# 看数据：访问最多的 20 个城市
npx wrangler d1 execute visitor-map --remote --command "SELECT city, country, count FROM visits ORDER BY count DESC LIMIT 20"

# 看总数和国家数
npx wrangler d1 execute visitor-map --remote --command "SELECT SUM(count) AS total, COUNT(DISTINCT country) AS countries FROM visits"

# 删掉某个城市的记录（比如你自己测试时留下的）
npx wrangler d1 execute visitor-map --remote --command "DELETE FROM visits WHERE city = 'Kwai Chung' AND country = 'HK'"

# 清空全部数据（⚠️ 不可恢复）
npx wrangler d1 execute visitor-map --remote --command "DELETE FROM visits"
```

**验证 Worker 是不是活着**（在任何目录）：

```bash
curl -s https://visitor-map.dank666.workers.dev/stats -H "Origin: https://dank666.github.io"
# 应该返回 {"total":…,"countries":…,"points":[…]}
```

### 13.3 改了 Worker 代码之后

改了 `visitor-worker/src/index.js`（比如放宽或收紧来源检查）后，要**重新部署**才生效：`cd visitor-worker && npx wrangler deploy`。Worker 的地址不变。

### 13.4 从零重新部署（换账号或换库时才需要）

在 `visitor-worker/` 目录下，需要 Cloudflare 账号，都是手动执行：

1. `npx wrangler login`
2. `npx wrangler d1 create visitor-map`，把输出里的 `database_id` 填进 `wrangler.toml`
3. `npx wrangler d1 execute visitor-map --remote --file=schema.sql`
4. `npx wrangler deploy`，记下输出的 `https://visitor-map.<你的子域>.workers.dev`，填进 `visitors.js` 的 `API_BASE`，再提交推送

### 13.5 已知限制

**中国大陆的网络通常连不上 `*.workers.dev`。** 大陆访客的访问不会被记录，他们也看不到 Visitors 区块（加载失败时整块隐藏）。所以地图主要反映海外访客。要改善的话，可以给 Worker 绑定自己的域名（Cloudflare 的 Custom Domain），再把 `visitors.js` 里的 `API_BASE` 换成新域名，但这也不保证所有大陆网络都能连上；或者换成国内可访问的后端。

---

## 14. Constellation 打卡（Cloudflare Worker）

**Constellation** 页（`constellation.html`）是一个每天打卡的小工具：每完成一天计划中的事，就点亮一颗星星；星星按日期确定性地排布成一片会生长的星空，随着星星越来越多，整片天空也会更亮更绚烂。**漏掉的一天不会摘掉任何星星**——数据库里干脆不存在"失败"这种状态，只有"这天有没有星"，所以断掉一天不会让已经积累的星空变丑或倒退，只是那天没有新的星光。

### 14.1 它是怎么工作的

- **前端** `constellation.html` + `constellation.js`：公开可见，任何人打开都能看到星空和统计（点亮的星星数、当前连续天数、最长纪录）。`GET /checkins` 不需要认证。把鼠标移到一颗星上（手机上点一下）会显示它的日期和备注，日期按当前语言书写。
- **打卡是拥有者专属的**：星空下面那行说明文字的右端有一个不起眼的"拥有者登录"链接，输入一个私人 token（存在这台设备的 `localStorage` 里，`constellation-token`），星空下面才会出现一行打卡的控件（备注、"点亮今天的星星"、撤销今天、退出登录）。`POST /checkin`、`DELETE /checkin` 都要求请求头带 `Authorization: Bearer <token>`，Worker 端用密钥 `ADMIN_TOKEN` 核对——这不是银行级别的安全性，但足够挡住随手路过的访客，对这种低风险的个人打卡数据够用了。
- **后端** `constellation-worker/`（Cloudflare Worker + D1 数据库），和 `visitor-worker/` 是完全独立的两个 Worker，互不影响。
- **Worker 地址**填在 `constellation.js` 最顶部的 `API_BASE`（留空时页面显示"还没有星星"，不会报错）。

### 14.2 首次部署

在 `constellation-worker/` 目录下，需要 Cloudflare 账号，都是手动执行：

```bash
cd constellation-worker
npx wrangler login
npx wrangler d1 create constellation-log        # 把输出里的 database_id 填进 wrangler.toml
npx wrangler d1 execute constellation-log --remote --file=schema.sql
npx wrangler secret put ADMIN_TOKEN             # 粘贴一个自己起的长随机字符串，这就是打卡用的密码
npx wrangler deploy                             # 记下输出的 https://constellation-log.<你的子域>.workers.dev
```

部署完之后：

1. 把 Worker 地址填进 `constellation.js` 顶部的 `API_BASE`，提交推送。
2. 打开线上的 `constellation.html`，点"拥有者登录"，粘贴刚才 `wrangler secret put` 时设置的那个 token，保存。这台设备以后就会一直记得，直到你手动"退出登录"或清空浏览器数据。
3. 换一台设备（比如手机）也想打卡：同样打开页面，用同一个 token 登录一次即可——数据是共享的，token 只是"谁能写"的凭证，不是"哪台设备"的凭证。

### 14.3 日常维护命令

**这些命令都在 `constellation-worker/` 目录里运行**，需要已登录 Cloudflare。

```bash
# 看所有打卡记录
npx wrangler d1 execute constellation-log --remote --command "SELECT * FROM checkins ORDER BY date"

# 补一条漏打的卡（比如忘了在网页上点）
npx wrangler d1 execute constellation-log --remote --command "INSERT OR REPLACE INTO checkins (date, note, created_at) VALUES ('2026-01-01', '', datetime('now'))"

# 删掉某一天（手滑点错了）
npx wrangler d1 execute constellation-log --remote --command "DELETE FROM checkins WHERE date = '2026-01-01'"

# 换一个新的 token（原 token 立刻失效，所有设备要重新登录）
npx wrangler secret put ADMIN_TOKEN
```

**验证 Worker 是不是活着**（在任何目录）：

```bash
curl -s https://constellation-log.<你的子域>.workers.dev/checkins -H "Origin: https://dank666.github.io"
# 应该返回 {"days":[…],"stats":{…}}
```

### 14.4 设计取舍

- **没有"失败"状态，只是不写。** 早期考虑过"漏打卡就让星星变暗"之类的惩罚性视觉效果，但这类设计容易触发"破罐子破摔"——一旦画面被弄丑，人反而更容易干脆放弃。所以这里只做纯粹的正向积累：有就加分，没有就不变。
- **星星的位置只取决于它自己的序号（第几颗），和总数无关**（用黄金角螺旋 + 按日期哈希的抖动），这样新增一颗星星不会让已有的星星跳动或重新排布。
- **星星少的时候镜头会拉近。** 螺旋的大小是按一年的星星调的，只有几颗星时它们会挤在画面正中一小团，所以画的时候整体放大（最多 4 倍），让星座占住画面；星星变多，镜头慢慢拉远，到大约 150 颗以后就是原大。放大的只是"镜头"，星星之间的相对位置不变，图形不会重排。相关的两个数在 `constellation.js` 开头：`ZOOM_FILL`（放大时最外圈的星离中心多远，占画面的比例）和 `ZOOM_MAX`（最多放大几倍）；把 `ZOOM_MAX` 改成 `1` 就完全关掉这个效果。
- **认证很轻量**，因为数据本身价值很低（打卡日期 + 一句可选备注），主要目的是挡住"随手点了别人的按钮"，不是防真正的攻击者。

---

## 15. 外观：配色、字体、宽度

### 15.1 配色

**每个页面**（`index.html`、`reading.html`、`lattice.html`）的 `<style>` 开头都定义了一组颜色变量，页面上所有颜色都引用它们。搜 `--accent:`，每个页面有**三处**：

1. 浅色模式：`:root { … }`
2. 系统是深色时的默认：`@media (prefers-color-scheme: dark)` 里的 `:root:not([data-theme="light"])`
3. 手动切到深色：`:root[data-theme="dark"]`

| 变量 | 用在哪里 |
| --- | --- |
| `--bg` | 页面背景。浅色模式是略带暖色的纸白 `#fbfaf6`，不是纯白 |
| `--text` | 正文文字 |
| `--muted` | 次要文字（灰色的说明） |
| `--line` | 分隔线、边框 |
| `--accent` | 强调色（链接、研究方向那一行、论文状态、板块分隔线的线头、时间线圆点） |
| `--accent-soft` | 强调色的浅底（示意图方框、选中项的底色） |

**改强调色**（比如把蓝色换成深绿）：把四个页面（还有 `constellation.html`）里、每个页面三处的 `--accent`（和需要的话 `--accent-soft`）都改掉，一共 12 处。强调色要和正文的黑色**拉得开**：太深的颜色（比如接近黑的深蓝）在页面上和黑色分不出来，整页看上去就是一片黑灰。深色模式下的强调色要**更亮**一些，否则在深色背景上看不清。改完在**浅色、深色两种模式下**都检查一遍。

**如果改的是背景色 `--bg`，还要检查几处"写死"的颜色**（它们不跟变量走，浅色和深色各有一套，在 `index.html` 的样式里搜 `rgba(` 就能找到）：

| 元素 | 写死颜色的规则 |
| --- | --- |
| 顶部导航栏的半透明底色 | `.navbar` 的 `background: rgba(251, 250, 246, 0.92)`（就是 `--bg` 的颜色加上透明度），深色下是 `rgba(20, 22, 26, 0.88)` |
| 头像圆框的底色 | `.avatar-wrap`：浅色 `#f1efea`，深色 `#22252a` |
| 右下角"返回顶部"按钮 | `.back-to-top`：浅色 `#fbfaf6`，深色 `#1c1e22` |

### 15.2 字体和宽度

- **字体**：英文和数字用两款自己托管的字体，文件在 `fonts/` 里（不走 Google Fonts，大陆打不开）；**中文不加载任何网络字体**，用的是系统自带的（苹方、微软雅黑）。每个页面的 `<style>` 开头有两段 `@font-face` 和两个变量：
  - `--font-body`（Inter）：正文、导航栏、日期、按钮，以及所有 22px 以下的标题（卡片标题、Notes 页的分组标题）。`body` 用的就是它，其余元素都是继承来的。
  - `--font-display`（EB Garamond）：**只用于 22px 以上的文字**。现在有四处：每个页面的 `h1`、主页各板块的标题（都是字重 600、字距 `-0.01em`）、首屏那句英文简介（正体）、中文模式下名字旁边的罗马字名。
  - **中文没有对应的衬线字体**，这些地方在中文模式下显示的是系统黑体，所以板块标题的中文字号另外设得小一些（搜 `[data-lang="zh"] .section-title`）。
  - 要换字体：把新的 woff2 放进 `fonts/`，改四个页面里的 `@font-face`、这两个变量，以及 `<head>` 里那行 `<link rel="preload">`。来源、版本和许可见 `fonts/README.md`。
  - **EB Garamond 的斜体**（另一个文件，只有 500 这一个字重，只在主页和 Notes 页加载）只用在两处：**期刊 / 会议名**（主页上论文卡片、动态、项目副标题里用 `<em>` 包起来的名字，Notes 页是 `.paper-venue`），以及研究陈述里用 `class="statement-quote"` 标出来的那句话（见 [6.3](#63-about-和-research)）。它比旁边的正文放大到 `1.15em`，因为这款字的小写字母本来就比 Inter 矮得多。其他地方如果用到斜体，还是 Inter，由浏览器把正体倾斜出来。
  - **中文一律不用斜体**（中文没有斜体，倾斜出来的只是变形的正体）：`.lang-zh { font-style: normal; }` 保证中文不会从外层继承到斜体。所以**不要给中文套 `<em>`**，要强调就用 `<strong>`；`<em>` 只留给拉丁字母写的期刊名这类内容。
- **字号和行高**：`html { font-size: 106.25% }` 把基准字号定为 17px，页面上所有 `rem` 字号都跟着它等比缩放；`body` 的行高是 `1.65`。
- **正文宽度**：`--max-width` 变量。主页是 `760px`，Notes 页和概念格演示更宽。改大了正文行就更长、更难读，一般不建议超过 820px。
- **正文每行的长度**：主页的段落占满整栏（760px，英文每行约 90 个字符），右边缘和分隔线、论文卡片、截图是同一条线。只有首屏那句简介另外限宽（`.hero-lede` 的 `max-width`），因为它是展示性的一句话。**中文段落两端对齐**（`text-align: justify`），任何宽度下右边都是一条齐的边。**英文和德文段落左对齐**，宽屏上也一样：两端对齐会把英文的词距拉开，窄屏上尤其明显，左对齐更好读。只有一两行的简短条目（获奖、技能、联系方式）在哪种语言里都不做两端对齐。Notes 页的笔记正文和概念格页的说明文字是成段阅读的内容，限制在 `33em`–`34em`（英文每行约 70 个字符）；单位用 `em`，各种字号下每行的字数都差不多。
- **主页的两栏**：宽屏上主页左边多一栏，放头像和各板块的标题，宽度是 `--label-col`（`200px`），和正文之间的间隔是 `--col-gap`（`40px`）。三者相加就是整个页面的宽度，顶部导航栏用的也是这个宽度，所以导航栏、头像、标题、正文左右都对得齐。窄于 900px 时这两个变量变成 0，页面回到单栏。
- **圆角**：方框（卡片、示意图、截图、地图）统一用 `--radius`（`8px`）；按钮（展开 / 收起、论文链接、Notes 页的筛选）统一是全圆角（`999px`）。新加的样式照这两种来，不要再引入别的圆角数值。**标签类的内容不做成胶囊**：研究方向是一行文字，论文状态是一个加宽字距的小号标注，下载简历是带下划线的链接。
- **板块标题和正文的对齐**：标题比正文大，靠网格的基线对齐（`align-self: baseline`）和右边第一行文字落在同一条基线上，所以改标题字号不需要再调位置。
- **标点**：英文用弯引号和弯撇号（`’`、`“ ”`），不用键盘上的直引号 `'`、`"`；中文引号用 `“ ”`；起止年月之间用短破折号 `–`。新写内容时照这个来。
- **文字只有两种颜色**：正文、事实性内容用 `--text`；日期、项目副标题、图注、备注这类辅助信息用 `--muted`。不要把大段正文设成 `--muted`，那样整页会是一片灰、分不出主次。

### 15.3 深色模式

深色模式**基本不需要单独维护**：只要你写的样式用的是上面的变量（`var(--bg)`、`var(--accent)`…），就会自动跟随。所以**新写样式时不要写死颜色**（比如 `#ffffff`），否则深色模式下会出现刺眼的白块。上面 15.1 列出的三处是历史遗留的例外，改背景色时要单独照顾。

**首屏的星空（只在深色模式）**由 `night-sky.js` 画：数据就是 Constellation 页的打卡记录（[第 14 节](#14-constellation-打卡cloudflare-worker)），每打卡一天多一颗星，排列方式也和那一页相同；第 7、30、100…颗是金色的。

- 打开页面时按日期顺序逐颗点亮一次，之后静止。系统设置了"减少动态效果"时直接显示完整的星空。
- 窗口宽度 1100px 以上时，星座画在文字右侧；更窄时没有空位，星星散布在整个首屏，不画连线。离文字太近的星星不显示。
- 浅色模式下不请求数据、不画任何东西；后端连不上时页面只是没有星星，不会报错。
- **排列公式和 `constellation.js` 里的是同一套**，改一边要同时改另一边，否则两页的星座形状会不一样。
- 不想要了就删掉 `index.html` 末尾的 `<script src="night-sky.js" defer></script>`。

---

## 16. 自动检查和测试

推送到 GitHub 后，`.github/workflows/check.yml` 会自动运行（在仓库页面的 **Actions** 标签里看，名字是 "Checks"）。它**只检查，不会部署或修改任何东西**，做两件事：

1. `node tools/build.mjs --check`：确认 `index.html` 里生成的内容和 `data/content.mjs` 一致。
2. `node tests/lattice-core.test.js`：概念格算法的测试。

**红色 ✗ 怎么办：**

- 点进去看是哪一步失败。
- **"index.html is out of date"**：你改了数据没有构建（或者手改了 `GENERATED` 区块里的东西）。在本地运行 `node tools/build.mjs`，再提交推送。
- **概念格测试失败**：说明你改动的 `lattice-core.js` 算错了。在本地运行 `node tests/lattice-core.test.js` 看具体是哪一项。

**在本地运行同样的检查：**

```bash
node tools/build.mjs --check
node tests/lattice-core.test.js
```

`tests/lattice-core.test.js` 会拿一个独立的暴力算法，对几百个随机表格和边界情况逐项核对概念格算法（还核对了经典的"Living beings and water"例子应有 19 个概念）；蕴含规则则按伪内涵的定义逐个子集核对，并检查用这些规则求闭包与表格里的闭包完全一致。全部通过才算过。

---

## 17. 排错：出了问题看这里

| 现象 | 可能的原因 → 怎么办 |
| --- | --- |
| **推送了但线上没变** | ① 等 1 到 2 分钟；② 用 `Cmd+Shift+R` 强制刷新；③ 到仓库的 Actions 标签看有没有部署失败 |
| **本地预览没变** | 改了 `data/content.mjs` 但**忘了运行 `node tools/build.mjs`** |
| **构建报错** | 看 [5.5 报错对照表](#55-构建报错对照表) |
| **图片不显示（裂图）** | ① 路径写错；② **大小写不一致**（线上区分大小写，本地不一定）；③ 文件名里有空格或中文；④ 图片文件忘了 `git add` |
| **某段文字在一种语言下空白** | 那里只写了 `lang-en` 或 `lang-zh` 其中一份，补上另一份 |
| **Notes 页的内容全没了 / 某个功能突然失效** | `reading.html` / `lattice.js` 的 JavaScript 数据里有语法错误。打开控制台（`Cmd+Option+J`）看红色报错的行号：多半是**漏逗号**、字符串里的**撇号没转义**（`'I've'` 要写成 `'I\'ve'`）、引号没配对 |
| **手机上页面横向能滑动** | 某个元素太宽（多半是加了很宽的图或表格）。给图片加 `max-width: 100%`，或用 `images/` 里合适尺寸的图 |
| **页脚上方没有访客地图** | 它只在数据加载成功时才显示。① 当前网络连不上 Worker（中国大陆网络常见，见 [13.5](#135-已知限制)）；② 数据库里还没有记录（新部署时正常）；③ 一直如此的话，检查 `visitors.js` 的 `API_BASE`，以及用 [13.2](#132-日常维护命令) 里的 `curl` 看 Worker 是否活着 |
| **统计后台一直没有数据** | ① 是不是从 localhost 或已排除的浏览器访问的；② 是不是开了 Do Not Track；③ `analytics.js` 里的 `GOATCOUNTER_CODE` 是否为空；④ 大陆网络连不上 |
| **页面上没有"Download CV"** | 仓库根目录没有 `CV.pdf`（文件名大小写要完全一致），见[第 9 节](#9-简历-cv) |
| **深色模式下有刺眼的白块** | 某处样式写死了颜色。改用 `var(--bg)` 这类变量（[15.3](#153-深色模式)） |
| **`git push` 被拒绝** | `git pull --rebase` 之后再 `git push` |
| **我不知道自己现在处在什么状态** | `git status` 看有哪些未提交的改动，`git log --oneline -5` 看最近几次提交 |
| **微信里分享的预览图不对** | 平台缓存了旧预览，过一阵会刷新；确认 `og:image` 是完整网址且是 JPG/PNG |

---

## 18. 文件说明

```
.
├── index.html            主页（所有板块）。含四个由 data/content.mjs 生成的区块
├── reading.html          Notes 页：论文库 + 短文笔记（数据在文件里的 PAPERS / NOTES / PROJECTS 数组）
├── lattice.html          概念格演示的页面
├── lattice.js            概念格演示：表格、画图、选中与对比、导入导出、链接；示例表格 PRESETS、界面文字 STR
├── lattice-core.js       概念格演示：概念、蕴含规则、图的层次布局的计算（纯函数，有测试保护）
├── constellation.html    Constellation 页：每完成一天就点亮一颗星星的打卡工具
├── constellation.js      Constellation：星图的绘制、打卡/撤销请求（Worker 地址 API_BASE 在文件开头）
├── 404.html              网址不存在时显示的页面（"消失的页面一案"）；里面的路径都以 / 开头，不能改成相对路径
├── dancing-men.js        《跳舞的小人》密码：把 data-message 里的文字画成小人（主页头像下方和 404 页，见 6.2）
├── night-sky.js          主页首屏的星空（只在深色模式，数据来自 Constellation 打卡，见 15.3）
├── analytics.js          GoatCounter 统计（站点代码 GOATCOUNTER_CODE 在文件开头）
├── visitors.js           访客地图：记录一次访问、画地图（Worker 地址 API_BASE 在文件开头）
├── data/
│   └── content.mjs       News、Publications、Awards、Projects 的内容——日常最常改的文件
├── tools/
│   ├── build.mjs         把 data/content.mjs 写进 index.html（node tools/build.mjs）
│   └── papers/           论文库工具：本地页面，增删改 reading.html 里的论文并一键发布（双击 start.command，见 10.0）
├── tests/
│   ├── lattice-core.test.js   概念格算法的测试
│   └── papers-store.test.mjs  论文库工具读写 reading.html 的测试（也检查 reading.html 的脚本能否运行）
├── .github/workflows/
│   └── check.yml         GitHub 上的自动检查（不部署）
├── images/               头像、项目截图（WebP；头像另有 JPG 备用）
├── fonts/                自己托管的两款字体 Inter 和 EB Garamond（只含拉丁字符，详见 fonts/README.md）
├── vendor/               访客地图用的 D3 模块和世界地图数据（没有 CDN 依赖，详见 vendor/README.md）
├── visitor-worker/       访客地图的后端（Cloudflare Worker + D1），单独部署，不随网站发布
│   ├── src/index.js      Worker 代码
│   ├── schema.sql        数据库表结构
│   └── wrangler.toml     Worker 配置（数据库 id 不是密钥）
├── constellation-worker/ Constellation 打卡数据的后端（Cloudflare Worker + D1），单独部署，不随网站发布
│   ├── src/index.js      Worker 代码
│   ├── schema.sql        数据库表结构
│   └── wrangler.toml     Worker 配置（数据库 id 不是密钥；ADMIN_TOKEN 是密钥，另外设置）
├── CV.pdf                （尚未添加）放进来，"下载简历"链接就自动出现
├── favicon.svg / favicon.ico / icon-16.png / icon-32.png / apple-touch-icon.png   网站图标
├── robots.txt            给搜索引擎的抓取规则（允许全部）
├── sitemap.xml           给搜索引擎的页面清单（加新页面时要补一条）
├── LICENSE               MIT 许可（只覆盖代码，见文末）
└── README.md             就是这份文档
```

**哪些文件不要乱动：** `vendor/`（第三方代码）、`lattice-core.js`（改了要跑测试）、`tools/build.mjs`（除非你要增删生成式板块）、`.github/workflows/check.yml`。

---

## 19. 设计取舍：为什么是这样

- **纯静态、不用框架**：GitHub Pages 免费托管，没有服务器要维护，不会"过期"。没有 npm 依赖，也就没有依赖过期或安全更新的烦恼。
- **内容进数据文件、再生成静态 HTML，而不是在浏览器里用 JavaScript 渲染**：搜索引擎和 AI 阅读工具往往**不执行 JavaScript**，如果内容是脚本渲染的，它们看到的是空白的论文和项目。生成成静态 HTML 就不会有这个问题。同时数据文件强制中英文成对，避免"改了一边忘了另一边"。
- **构建脚本零依赖、只有一个文件**：不需要 `npm install`，任何装了 Node 的机器都能跑，六个月不碰也不会坏。
- **其余板块仍然手写 HTML**：它们改得很少、每段都是独特的长文字，放进数据文件反而更麻烦。
- **CI 只检查、不部署**：不改变 GitHub Pages 原有的发布方式，出错的后果最小。
- **"Last updated"由页面向服务器询问**，而不是让机器人往仓库里提交日期：不产生额外的提交，也不会让你下次推送时因为"本地落后"而被拒绝。
- **邮箱由脚本拼出来**：只能挡最简单的爬虫，但成本几乎为零。
- **中国大陆访问**：网站本身（GitHub Pages）大陆一般能打开，但访客地图和统计依赖的境外服务常常连不上，所以这两项只反映海外访问。

---

## 20. 定期维护清单

**每次更新内容后**

- [ ] 中英文都看过了，深色模式看过了，手机宽度看过了
- [ ] 控制台没有红色报错
- [ ] `node tools/build.mjs --check` 通过（改了数据的话）
- [ ] 推送后 Actions 是绿色的，线上页面强制刷新后确认

**每个月**

- [ ] 有没有新的 News 要加（拿到 offer、论文状态变化、参加活动等）
- [ ] 论文状态有没有变化（投稿 → 审稿 → 录用），有了 PDF、arXiv、代码就补上链接
- [ ] 看一眼统计后台，了解谁在看、从哪里来

**每个学期 / 每年**

- [ ] Education 里的"预计毕业时间"、Experience 里的时间是否还准确
- [ ] 页脚的版权年份
- [ ] CV.pdf 是否是最新版
- [ ] 主页上所有外部链接（导师主页、学校主页、论文链接）是否还能打开
- [ ] 研究陈述、About 里的描述是否和你现在的研究方向一致
- [ ] 项目描述里"进行中 / 已结束 / 未完成"的状态是否准确
- [ ] 访客地图：Worker 还活着吗（[13.2](#132-日常维护命令) 的 `curl`）；Cloudflare 登录过期了就 `npx wrangler login`
- [ ] Constellation：Worker 还活着吗（[14.3](#143-日常维护命令) 的 `curl`）
- [ ] Node 版本：偶尔 `node -v`，低于 20 就升级

---

## License

The **code** in this repository (HTML, CSS, and JavaScript) is licensed under the [MIT License](LICENSE) — feel free to use it as a reference or starting point for your own site.

The **written content, personal photos, and project images** are not covered by that license. All rights to that material are reserved by Tejing Wang; please don't reuse the bio text, research statement, or images without permission.

Contact: see the [Contact section of the website](https://dank666.github.io/#contact) · GitHub: [@dank666](https://github.com/dank666)
