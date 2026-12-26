# Editorial Magazine Cover Skill（极简高点击 × 电影 × 美术馆级封面生成技能 v4.0）

> 一套可直接装进 **Antigravity / Claude Code / Codex / Cursor** 的开源自媒体封面生成 Agent Skill + 本地无损渲染引擎。  
> **信奉「越简单越高级」**：零塑料渐变、零彩色重影、零廉价贴纸；**20 套定稿母版（8 套小红书/抖音万赞极简 + 8 套电影封面 + 4 套 2.35:1 美术馆宽银幕）× 严格 3 种标准尺寸 × 本地静态免费商用字库 × macOS Apple Vision 真景深抠图**。

---

## 视觉成品一览

### 新增核心：8 套「越简单越高级」小红书 & 抖音万赞极简母版（`M1`–`M8` · `scripts/compose.mjs`）

> 实地拆解小红书万赞与抖音十万赞真实爆款后提炼的极简版式：全图仅留 `1` 个纯色点缀、严格 `≤ 2` 种中文字体，兼容无真人与真人出镜。

![8 套极简高点击母版总览](docs/showcase/minimal_wall_4x2.jpg)

---

### 旗舰轨道 A：`3:4` 与 `4:3` 电影封面母版（`D1–D5` 深 + `L1–L3` 浅 · `scripts/cover.mjs`）

![8 套深浅双修电影封面总览](docs/showcase/dark_light_wall_4x2.jpg)

> 3 列主页墙深浅交替实景：

![3x2 主页墙深浅交替实景](docs/showcase/dark_light_profile_3x2.jpg)

---

### 旗舰轨道 B：`2.35:1` 公众号纯宽银幕艺术策展母版（`W1–W4` · `scripts/cover.mjs`）

![4 套纯宽银幕 2.35:1 公众号艺术封面](docs/showcase/cinemascope_4stack.jpg)

---

## 核心设计原则（v4.0 Less Is More）

1. **越简单越显贵**：彻底拒绝花哨渐变字、彩色硬投影、假 SVG 几何壁纸与廉价圆角 PPT 卡片；靠**高质感真实底图 / 莱卡黑白降噪 + 大片呼吸留白 + 全图最多 1 个高纯度点缀色**赢点击。
2. **只锁定 3 种标准尺寸**：`3:4`（`1080×1440`）、`4:3`（`1440×1080`）、`2.35:1`（`1800×766` 公众号纯宽银幕，不迁就 1:1 居中限制）。
3. **无真人 & 真人双自由**：支持纯艺术画、实拍桌面/静物、电影空镜与真人肖像自由搭配；`M1/M3` 与 `D1/D4/L2` 在 macOS 下通过 Apple Vision 自动实现零白边真景深穿插。
4. **全套本地静态免费商用字库**：内置思源宋体（600/700）、汇文明朝体、站酷小薇体、马善政毛笔、阿里妈妈数黑体、得意黑、HarmonyOS Sans SC 及多款英文杂志字体，零断网回退风险，单张严格 `≤ 2` 种中文字体。

---

## 1 分钟安装与快速上手

### 环境要求

- **Node.js** `>= 18`
- 本地已安装 **Google Chrome**（或 Chromium / Edge，可通过 `CHROME_PATH` 指定路径）
- *(可选，仅 macOS)* Xcode Command Line Tools（用于新照片自动 Apple Vision 抠图）

### 安装

```bash
# 作为 AI Agent 全局 Skill 安装（Antigravity 示例；Claude Code 换为 ~/.claude/skills/editorial-magazine-cover）
git clone https://github.com/gl542150923/editorial-magazine-cover.git ~/.gemini/config/skills/editorial-magazine-cover
cd ~/.gemini/config/skills/editorial-magazine-cover
npm install
```

> 如需 AI 为你生成「长得像你本人」的新剧照，将 1 张正面参考照放进 `assets/identity/me.jpg`（已被 `.gitignore` 永久排除，绝不泄露隐私）。直接试跑则无需准备照片。

### 立刻试跑

```bash
# 查看全部 20 套母版（12 电影/艺术 + 8 极简高点击）
npm run list

# 试跑极简无真人版（M2 深炭纯红块，对标小红书高赞极简排版）
node scripts/compose.mjs \
  --layout M2 --ratio 3:4 \
  --line1 "学AI的" --line2 "顺序其实" --line3 "完全" --giant "反了" \
  --sub "别背教程 · 先造一件小作品" \
  --out output/demo_m2.png

# 试跑极简抖音主页暗调大字（M6，一键随机抽 4 套无真人方案）
node scripts/compose.mjs \
  --batch 4 --bg-type no-person --ratio 3:4 \
  --line1 "1分钟看懂" --line2 "如何让[AI]" --line3 "替普通人打工" \
  --out output/demo_batch.png

# 试跑 2.35:1 公众号宽银幕艺术封面（W1 古典厚涂油画）
node scripts/cover.mjs \
  --template W1 --en "Before Dawn" \
  --line1 "36 岁还迷茫" --line2 "先做件[小事]" \
  --out output/demo_w1_235.png
```

---

## 20 套母版速查表

### 一、8 套极简万赞母版（`scripts/compose.mjs` · 支持 `3:4` / `4:3` / `2.35:1`）

| 编号 | 别名 | 风格名称 | 适配场景 | 无真人支持 |
| :--- | :--- | :--- | :--- | :---: |
| **`M1`** | `bw-orange` | 莱卡黑白肖像 × 唯一爱马仕橘纵排 | 小红书 / 抖音个人 IP | 景深人像 |
| **`M2`** | `charcoal-red` | 深炭黑细粗反差 × 纯色方印 × 黑白风景 | 小红书 / 抖音深度观点 | ✅ |
| **`M3`** | `white-brush` | 暖白棉纸 × 黑红大毛笔真景深压字 | 小红书 / 视频号强情绪 | 景深人像 |
| **`M4`** | `cobalt-gallery` | 纯白留白 × 克莱因宝蓝汇文明朝画廊 | 小红书 / 公众号极简 | ✅ |
| **`M5`** | `cream-feather` | 暖米白柔羽顶栏 × 倒三角极净粗宋 | 全平台通用浅色封面 | ✅ |
| **`M6`** | `douyin-minimal` | 抖音暗调虚焦 × 正中极简 3 行大白字 | 抖音深色 3 列主页墙 | ✅ |
| **`M7`** | `corner-frame` | 四角咬合 4 巨字 × 居中主体零挡脸 | 抖音 / 小红书人或物 | ✅ |
| **`M8`** | `serif-split` | 上黑底粗宋提问 × 下左竖排巨字右实景 | 无真人深度复盘大片 | ✅ |

### 二、8 套电影封面母版（`scripts/cover.mjs` · `3:4` & `4:3` · 有人/无人双兼容）

| 编号 | 别名 | 深 / 浅 | 60 / 30 / 10 配色 | 自动抠图 |
| :--- | :--- | :---: | :--- | :---: |
| **`D1`** | `gq-depth` | 深 | `#0B0B0C` / `#F4F5F7` / `#C6F432` | ✅ |
| **`D2`** | `navy-thirds` | 深 | `#14213D` / `#F4EDE0` / `#FF6B5B` | — |
| **`D3`** | `wong-wide` | 深 | `#1F3D2B` / `#E8DCC4` / `#C2A8FF` | — |
| **`D4`** | `cobalt-ghost` | 深 | `#0A2463` / `#F4F5F7` / `#B9FC01` | ✅ |
| **`D5`** | `noir-numeral` | 深 | `#141416` / `#F4EDE0` / `#F06A38` | — |
| **`L1`** | `warm-daylight` | 浅 | `#F4EFE6` / `#181A1F` / `#C45318` | — |
| **`L2`** | `cream-cobalt` | 浅 | `#F4ECE0` / `#0032A8` / `#FF5545` | ✅ |
| **`L3`** | `nordic-tech` | 浅 | `#E8ECEF` / `#14171F` / `#0369A1` | — |

### 三、4 套公众号宽银幕艺术母版（`scripts/cover.mjs` · 纯 `2.35:1` `1800×766`）

| 编号 | 别名 | 艺术媒介 | 推荐题材 |
| :--- | :--- | :--- | :--- |
| **`W1`** | `oil-painting` | 古典厚涂油画（透纳 × 霍珀） | 深夜破局、人生思考、深度长文 |
| **`W2`** | `surreal-arch` | 浅色超现实建筑诗意画 | 清醒复盘、生活秩序、反内耗 |
| **`W3`** | `woodblock` | 现代浮世绘木刻版画（东方长卷） | 长期主义、心流、独处随笔 |
| **`W4`** | `bauhaus-prism` | 包豪斯光学概念静物 | AI 系统、工具方法论、一人公司 |

---

## 目录结构

```text
editorial-magazine-cover/
├── SKILL.md                  # 通用 Agent Skill 规范（v4.0）
├── README.md                 # 使用说明与视觉画册
├── LICENSE                   # MIT 协议与字库授权说明
├── config/
│   ├── brand.json            # 12 套电影/艺术母版与 3 种锁定尺寸配置
│   └── library.json          # 8 套极简万赞母版与单点色配置
├── scripts/
│   ├── compose.mjs           # 极简万赞 8 母版一键/批量生成引擎（M1–M8）
│   ├── cover.mjs             # 电影与 2.35:1 美术馆 12 母版引擎（D1–D5, L1–L3, W1–W4）
│   ├── render.mjs            # 无头 Chromium 无损渲染、DOM防溢出缩放与 160px 缩略图器
│   └── cutout.swift          # macOS 原生 Apple Vision 前景精抠脚本
├── fonts/                    # 本地静态免费商用全字库（零 CDN 依赖）
├── assets/
│   ├── identity/             # 放你的私人参考照（已 .gitignore 保护隐私）
│   ├── demo_portraits/       # 8 张开箱即用演示剧照
│   ├── cutouts/              # 3 张预抠透明前景 PNG
│   └── wechat_art/           # 4 幅宽银幕艺术画作
└── docs/showcase/            # README 展示画册（含极简 8 套与电影/宽银幕总览）
```

---

## License

Code & templates are released under the [MIT License](LICENSE). Bundled fonts remain subject to their respective free/open-source licenses (SIL OFL 1.1 / Apache 2.0 / official free commercial licenses).
