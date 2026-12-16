# Editorial Magazine Cover Skill（双轨电影 × 美术馆级封面生成技能）

> 一套可直接装进 **Antigravity / Claude Code / Codex / Cursor** 的开源自媒体封面生成 Agent Skill + 本地无损渲染引擎。  
> **12 套定稿高定母版 × 严格 3 种标准尺寸 × 零远程 CDN 依赖静态全字库 × macOS Apple Vision 真景深穿插抠图**。

---

## 视觉成品一览

### 轨道 A：`3:4` 与 `4:3` 电影封面母版（5 深 + 3 浅 · 有人/无人双兼容 · 深浅棋盘主页墙）

![8 套深浅双修电影封面总览](docs/showcase/dark_light_wall_4x2.jpg)

> 3 列主页墙深浅交替实景（视频号 / 小红书 / 抖音 3:4 网格）：

![3x2 主页墙深浅交替实景](docs/showcase/dark_light_profile_3x2.jpg)

---

### 轨道 B：`2.35:1` 公众号纯宽银幕艺术策展母版（4 套独立美术馆媒介）

![4 套纯宽银幕 2.35:1 公众号艺术封面](docs/showcase/cinemascope_4stack.jpg)

---

## 核心特性

1. **按画幅双轨分治，绝不互相将就**：
   - **`3:4`（`1080 × 1440`）与 `4:3`（`1440 × 1080`）** → **8 套电影封面母版**（`D1–D5` 深色电影感 + `L1–L3` 日光浅色系），**兼容真人主角与无人物视觉作品**（AI 按内容与文案自主判断有人、无人或混合出案），强调电影镜头语言与主页墙深浅呼吸节奏。
   - **`2.35:1`（`1800 × 766`）** → **4 套独立宽银幕艺术策展母版**（`W1` 古典厚涂油画 / `W2` 浅色超现实建筑 / `W3` 现代浮世绘木刻版画 / `W4` 包豪斯光学概念雕塑），彻底脱离真人写真，纯宽银幕自由构图。
2. **默认 4 套候选 + 首选建议由你拍板**：每次给新选题/视频做封面时，AI 先在主画幅产出 **4 套差异化候选方案**（拉开深浅、母版、有人/无人与文案切口）并附 **#1 首选建议与理由**；等你拍板定稿后，再补齐配套尺寸（如选定 `3:4` 后同步输出同款 `4:3`）。
3. **严格 `60 / 30 / 10` 三色同源纪律**：拒绝纯黑 `#000000`、纯白 `#FFFFFF` 与杂乱多色；强调色与画面人物轮廓光/光源严格同源。
4. **极简零杂讯红线**：无多余顶角装饰英文条、无假期号日期、无廉价圆角 APP 胶囊按钮，自带 `3.5%–4.5%` SVG 胶片/哑光纸张微颗粒。
5. **原生真景深穿插抠图（Depth-Sandwich）**：`D1`、`D4`、`L2` 在 macOS 下通过原生 Swift + Apple Vision (`scripts/cutout.swift`) 自动抠出前景主体（人像或高塔/雕塑等前景物体），让主体自然压住背后巨型英文刊头；纯风景无前景图也可用 `--no-cutout` 跳过抠图，同时内置了 3 套演示抠图，Windows / Linux 也可直接试跑或用 `--cutout` 传入 `rembg` 透明图。
6. **全套本地静态商用免版权字库**：开箱自带思源宋体（600/700）、汇文明朝体、阿里妈妈数黑体、HarmonyOS Sans SC、Anton、Bebas Neue、Instrument Serif Italic、DM Serif Display、Inter Tight、JetBrains Mono，**零断网回退风险**。

---

## 1 分钟安装与快速上手

### 环境要求

- **Node.js** `>= 18`
- 本地已安装 **Google Chrome**（或 Chromium / Edge；也可通过环境变量 `CHROME_PATH` 指定浏览器路径）
- *(可选，仅 macOS)* Xcode Command Line Tools（用于 `D1 / D4 / L2` 新照片自动 Apple Vision 抠图）

### 第 1 步：克隆并安装依赖

#### 方式 A：作为 Antigravity / Claude Code / Codex / Cursor 全局 Skill 安装（推荐）

```bash
# Antigravity 示例（Claude Code 替换为 ~/.claude/skills/editorial-magazine-cover）
git clone https://github.com/gl542150923/editorial-magazine-cover.git ~/.gemini/config/skills/editorial-magazine-cover
cd ~/.gemini/config/skills/editorial-magazine-cover
npm install
```

#### 方式 B：作为本地独立工具克隆使用

```bash
git clone https://github.com/gl542150923/editorial-magazine-cover.git
cd editorial-magazine-cover
npm install
```

### 第 2 步：放一张你自己的参考照（仅隐私保存在你本地）

如果你想让 AI Agent 为你的 `3:4` / `4:3` 封面生成「**长得像你本人**」的不同电影镜头剧照，只需将一张清晰的正面免冠照放入：

```text
assets/identity/me.jpg
```

> `assets/identity/` 下的所有图片已被 `.gitignore` 永久忽略，**绝不会被意外提交到公开仓库**。  
> 如果你只是先体验排版效果，仓库已内置演示剧照与 4 幅宽银幕艺术画，无需准备照片即可直接试跑！

### 第 3 步：验证运行

```bash
# 查看全部 12 套母版与 3 种锁定尺寸
npm run list

# 一键试跑：轨道 A（3:4 电影封面，有人或无人物底图均可）
node scripts/cover.mjs \
  --template D2 \
  --ratio 3:4 \
  --en "Action" \
  --tag "36 岁破局 · 晚间 1 小时" \
  --line1 "别急着找方向" \
  --line2 "先做件\n[小事]" \
  --sub "今晚少买一门课，动手上场" \
  --out output/demo_d2_3x4.png

# 一键试跑：轨道 B（2.35:1 公众号宽银幕艺术封面）
node scripts/cover.mjs \
  --template W1 \
  --en "Before Dawn" \
  --line1 "36 岁还迷茫" \
  --line2 "先做件[小事]" \
  --sub "把焦虑关在门外，今晚先上场" \
  --out output/demo_w1_235.png
```

---

## 在 AI Agent 中怎么用？（自然语言即可）

安装好 Skill 后，在任意对话里直接发文章或选题给 AI：

- **做视频号 / 小红书 / 抖音封面（默认自动出 4 套候选 + 首选建议）**：
  > 「用 `editorial-magazine-cover` 给这条视频做封面，文案如下……有人还是无人你自己判断。」
- **做视觉作品无人物封面**：
  > 「用 `editorial-magazine-cover` 从我这组高清空镜帧里挑 4 个不同方向出候选封面，给一个你的首选建议。」
- **做公众号首图**：
  > 「用 `editorial-magazine-cover` 给这篇文章做 `2.35:1` 公众号封面，出 4 套不同媒介候选供我拍板。」

AI 会自动严格按 `SKILL.md` 执行：**自主判断有人/无人/混合策略 → 生成主画幅 4 套差异化候选 → 无损渲染 PNG + `160px` 手机缩略图自检 → 呈现 4 套对比并给出 #1 首选建议 → 等你拍板后再补齐配套尺寸**。

---

## 12 套母版速查表

### 轨道 A：电影封面轨（`3:4` `1080×1440` & `4:3` `1440×1080` · 有人/无人双兼容）

| 编号 | 别名 | 风格名称 | 深 / 浅 | 60 / 30 / 10 配色 | 核心字体组合 | 自动抠图 |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| **`D1`** | `gq-depth` | GQ 景深穿插大片流 | 深 | `#0B0B0C` / `#F4F5F7` / `#C6F432` | `Anton` + `AlimamaShuHeiTi` | ✅ |
| **`D2`** | `navy-thirds` | 三分法左对齐剧照流 | 深 | `#14213D` / `#F4EDE0` / `#FF6B5B` | `InstrumentSerif Italic` + `SourceHanSerifCN` | — |
| **`D3`** | `wong-wide` | 王家卫大远景压底诗意流 | 深 | `#1F3D2B` / `#E8DCC4` / `#C2A8FF` | `DMSerifDisplay` + `HuiwenMincho` | — |
| **`D4`** | `cobalt-ghost` | 克莱因蓝镂空巨字 + 荧光块 | 深 | `#0A2463` / `#F4F5F7` / `#B9FC01` | `BebasNeue` + `AlimamaShuHeiTi` | ✅ |
| **`D5`** | `noir-numeral` | 雕塑巨数锚点 · 侧颜明暗 | 深 | `#141416` / `#F4EDE0` / `#F06A38` | `DMSerifDisplay Italic` + `SourceHanSerifCN` | — |
| **`L1`** | `warm-daylight` | 暖纸晨光 · Kinfolk 清透流 | 浅 | `#F4EFE6` / `#181A1F` / `#C45318` | `InstrumentSerif Italic` + `SourceHanSerifCN` | — |
| **`L2`** | `cream-cobalt` | 奶油宝蓝 · 浅底景深穿插 | 浅 | `#F4ECE0` / `#0032A8` / `#FF5545` | `Anton` + `SourceHanSerifCN` | ✅ |
| **`L3`** | `nordic-tech` | 北欧银白建筑 · 极简科技数字 | 浅 | `#E8ECEF` / `#14171F` / `#0369A1` | `DMSerifDisplay Italic` + `AlimamaShuHeiTi` | — |

### 轨道 B：公众号宽银幕艺术轨（纯 `2.35:1` `1800×766`）

| 编号 | 别名 | 艺术媒介 | 60 / 30 / 10 配色 | 宽银幕字体组合 | 推荐题材 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`W1`** | `oil-painting` | 古典厚涂油画（透纳 × 霍珀） | `#0D1622` / `#F6ECD8` / `#F6B254` | `InstrumentSerif Italic` + `HuiwenMincho` | 深夜破局、人生思考、深度长文 |
| **`W2`** | `surreal-arch` | 浅色超现实建筑诗意画 | `#EFE9DF` / `#16181D` / `#C45318` | `InstrumentSerif Italic` + `SourceHanSerifCN` | 清醒复盘、生活秩序、反内耗 |
| **`W3`** | `woodblock` | 现代浮世绘木刻版画（东方长卷） | `#10201A` / `#F2E9D8` / `#F49757` | 竖排书脊 + `DMSerifDisplay` + `HuiwenMincho` | 长期主义、心流、独处随笔 |
| **`W4`** | `bauhaus-prism` | 包豪斯光学概念静物 | `#080E1A` / `#F4F5F7` / `#C6F432` | `BebasNeue` 镂空 + `AlimamaShuHeiTi` 荧光块 | AI 系统、工具方法论、一人公司 |

---

## CLI 参数说明（`scripts/cover.mjs`）

| 参数 | 说明 | 示例 |
| :--- | :--- | :--- |
| `--template`, `-t` | 母版编号或别名（必填） | `D1..D5`, `L1..L3`, `W1..W4` |
| `--ratio`, `-r` | 输出尺寸（仅限 `3:4`、`4:3`、`2.35:1`，可逗号多选） | `--ratio 3:4,4:3` |
| `--image`, `-i` | 自定义背景图路径（不传则使用内置演示图） | `--image ./my_photo.jpg` |
| `--cutout` | 自定义透明前景图 PNG（用于 `D1/D4/L2`，macOS 下不传则自动抠图） | `--cutout ./fg.png` |
| `--no-cutout` | 跳过 `D1/D4/L2` 前景抠图（适合无人物纯风景/空镜底图） | `--no-cutout` |
| `--en` | 英文大字 / 诗眼词（`D4` 支持 `\n` 双行） | `--en "BUILD\nFIRST"` |
| `--num` | 雕塑大数字（用于 `D5`、`L3`） | `--num "36"` |
| `--num-label` | 紧贴大数字右侧的承接短语（用于 `D5`） | `--num-label "岁还迷茫"` |
| `--tag` | 眉标 / 锐角色签 / 竖排书脊栏目词（传空 `""` 可隐藏） | `--tag "长期主义"` |
| `--line1` | 主标题引导行（可选） | `--line1 "普通上班族的"` |
| `--line2`, `--title` | 主标题核心行，用 `[高亮词]` 标出 `10%` 强调色，支持 `\n` 换行 | `--line2 "动手[直接造]"` |
| `--sub` | 底部一句短副标 | `--sub "缺什么现学什么"` |
| `--out`, `-o` | 输出 PNG 路径（macOS 同时生成 `*_thumb160.png` 缩略图） | `--out output/cover.png` |

---

## 目录结构

```text
editorial-magazine-cover/
├── SKILL.md                  # 通用 Agent Skill 规范（安装到任意 AI 编码助手即刻生效）
├── README.md                 # 使用文档与视觉画册
├── LICENSE                   # MIT 开源协议与字库授权说明
├── config/
│   └── brand.json            # 12 套母版配色、字体与 3 种锁定尺寸配置
├── scripts/
│   ├── cover.mjs             # 12 母版 × 3 尺寸一键生成引擎
│   ├── render.mjs            # 无头 Chromium 无损渲染与 160px 缩略图验片器
│   └── cutout.swift          # macOS 原生 Apple Vision 前景精抠脚本
├── fonts/                    # 本地静态可商用全字库（零 CDN 依赖）
├── assets/
│   ├── identity/             # 放你自己的参考照（已 .gitignore 保护隐私）
│   ├── demo_portraits/       # 8 张开箱即用的演示剧照（D1–D5, L1–L3）
│   ├── cutouts/              # 3 张预抠透明前景 PNG（D1, D4, L2）
│   └── wechat_art/           # 4 幅宽银幕艺术画作（W1–W4）
└── docs/showcase/            # README 展示样图
```

---

## 常见问题（FAQ）

1. **为什么只支持 `3:4`、`4:3`、`2.35:1`？**  
   这是刻意克制的工程与视觉边界：`3:4` 覆盖视频号/小红书/抖音主页网格，`4:3` 覆盖横屏视频与画报卡，`2.35:1` 专攻公众号宽银幕首图。每一套尺寸都经过逐像素排版校准，避免拉伸变形。
2. **Windows / Linux 用户能用 `D1 / D4 / L2` 景深穿插吗？**  
   可以！内置的 3 张演示图已带预抠 PNG 可直接跑；换自己新照片时，用任意本地抠图工具（如 `rembg`）抠出透明 PNG 后通过 `--cutout your_fg.png` 传入即可，效果完全一致。
3. **字体商用有版权风险吗？**  
   `fonts/` 下全部为开源或官方免费商用静态字体（思源宋体 SIL OFL、汇文明朝体、阿里妈妈数黑体、HarmonyOS Sans SC、Google Fonts OFL 英文系列），可放心用于自媒体发布。

---

## License

Code & templates are released under the [MIT License](LICENSE). Bundled fonts remain subject to their respective free/open-source licenses.
