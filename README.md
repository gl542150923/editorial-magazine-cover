# Viral Cover Skill — 21 套爆款封面 × Nano Banana 3 直出模板库（v5.0）

> 一套可直接装进 **Antigravity / Claude Code / Codex / Cursor** 的开源自媒体爆款封面生成 Skill。  
> **彻底告别僵硬 HTML 排版**，内置 **21 张精准裁剪的高点击爆款风格单卡（`A01–A12` + `B01–B09`）+ 21 套结构化 Nano Banana 3 提示词模板**，实现 **「选模板 → 换本人脸 → 改中文标题」** 一体化直出。

---

## 实测成品效果（Nano Banana 3 双参考图 1 次直出，零错字）

![Nano Banana 3 四套实测封面全景墙](docs/showcase/nb3_demo_2x2.jpg)

---

## 全部 21 套内置爆款风格单卡索引（`A01–A12` + `B01–B09`）

![21 套爆款封面风格单卡索引墙](docs/showcase/templates_21_index.jpg)

---

## 21 套风格速查表

### A 组：12 套强视觉一体化 AI / 科技 / 干货封面（`A01`–`A12`）

| 编号 | 风格名称 | 最佳适配选题 |
| :---: | :--- | :--- |
| **`A01`** | 冷灰影棚 × 悬浮收益数据卡与双图标 | AI 工具评测、效率/数据实测 |
| **`A02`** | 蓝天广角户外 × 顶部蓝红大字 + 底部前景景深字 | 大型企划、人生突破、年度总结 |
| **`A03`** | 暗红电影群像海报 × 大乱斗对比 | 多模型横评（GPT / Claude / Gemini 大乱斗） |
| **`A04`** | 上下双屏 AB 对比 × 左下白边惊讶反应窗 | 新旧版本横评、AI 前后效果对比 |
| **`A05`** | 俯拍抱 MacBook × 3D 发光 AI 图标环绕 | AI 神器合集、自动化工作流推荐 |
| **`A06`** | 暗调影棚托腮 × 两侧悬浮作品海报 + 亮橘大字 | 深度案例拆解、AI 做视频全流程 |
| **`A07`** | 手持麦克风讲解 × 左右手机案例卡片 + 黑底标签 | 热点拆解、保姆级干货教程 |
| **`A08`** | 暖棕书房 × 景深大字压头后 + 双手指胸前软件界面 | 知识库（Obsidian / Notion）、软件实操 |
| **`A09`** | 超现实脑洞拼贴 × 视觉奇观 + 黄黑粗斜字 | AI 创意视觉短片、0 基础脑洞教程 |
| **`A10`** | 蓝白手撕纸拼贴手账 × 白边贴纸人物 + 手绘涂鸦 | 一人公司方法论、精简法、小红书高收藏 |
| **`A11`** | 软件时间轴桌面窗 × 立体漫画粗描边大字 | AI 自动剪辑、解放双手实测 |
| **`A12`** | 暖光书桌前景笔记本 × 悬浮品牌图标 + 跨界白红大字 | GitHub / 开源神器速通、桌面代码实操 |

### B 组：9 套高活人感手写涂鸦 / 撕纸 / 便签 Vlog 封面（`B01`–`B09`）

| 编号 | 风格名称 | 最佳适配选题 |
| :---: | :--- | :--- |
| **`B01`** | 暖黄室内生活抓拍 × 顶部白色手写 + 亮黄单数字 | 日常记录、3 分钟极简技巧、温暖分享 |
| **`B02`** | 晴朗户外日光 × 蓝天大白手写 + 亮黄波浪下划线 | 个人成长感悟、松弛感复盘 |
| **`B03`** | 高饱和晴空广角 × 顶部亮洋红粗字 + 底部荧光绿手写 | 户外出行、高反差视觉吸睛 |
| **`B04`** | 广角随手拍 × 手撕白纸条贴红橙手写 + 简笔涂鸦 | 独处思考、真实经历与成长旅程 |
| **`B05`** | 极净浅白底大特写 × 墨绿超大年龄手写 + 右侧竖排毛笔 | 年龄宣言（如 36 岁宣言）、个人 IP 置顶 |
| **`B06`** | 暗暖深夜书房 × 暖黄气泡便签 + 左侧竖排手写 + 问号箭头 | 下班 1 小时实操、新手答疑、工具怎么选 |
| **`B07`** | 真实明亮空间 × 前景白边竖大拇指贴纸 + 顶部黄涂鸦 | 桌面/居家改造、不露脸好物分享 |
| **`B08`** | 暖黄灯光居家抱电脑 × 左上白手写 + 亮粉手绘小气泡 | 反内耗、反拖延、松弛感工作流 |
| **`B09`** | 暖白墙书架实景 × 荧光黄手绘轮廓线 + 右上红手写 | 深度热爱、书房思考与情绪共鸣 |

---

## 30 秒快速上手（零外部依赖）

### 1. 克隆安装为 AI Agent Skill

```bash
# Antigravity 示例（Claude Code 可替换为 ~/.claude/skills/editorial-magazine-cover）
git clone https://github.com/gl542150923/editorial-magazine-cover.git ~/.gemini/config/skills/editorial-magazine-cover
```

### 2. 放入你自己的正面基准照（仅本机隐私保存）

将一张清晰正面照放进：

```text
assets/identity/me.jpg
```

> `assets/identity/` 下的个人照片已被 `.gitignore` 永久排除，**绝不会被提交到公开仓库**。

### 3. 查看全部 21 套模板 & 拼装 Nano Banana 3 提示词

```bash
# 列出全部 21 套模板及对应槽位
npm run list

# 生成某套模板的精准提示词与双参考图路径（JSON 格式可直接喂给 gflow / Nano Banana 3）
node scripts/prompt.mjs --id A05 --line1 "这些AI工具" --line2 "替你上班"
node scripts/prompt.mjs --id B06 --stickyTop "AI实战" --stickyBot "晚间1小时" --leftVertical "下班怎么选AI工具" --json
```

### 4. 在 AI Agent 中自然语言直接出图

安装好本 Skill 并配合任意 Nano Banana 3 通道（如 `gflow` Google Flow MCP 或内置 `image-generator`）后，直接说：
> 「用 `A05`、`A10`、`B05`、`B06` 给我这篇文章出 4 张 `3:4` 封面，换我本人出镜。」

---

## 目录结构

```text
editorial-magazine-cover/
├── SKILL.md                  # AI Agent Skill 规范（v5.0）
├── README.md                 # 使用说明与 21 套视觉索引
├── LICENSE                   # MIT 开源协议
├── config/
│   └── templates.json        # 21 套结构化 Nano Banana 3 提示词母版
├── scripts/
│   └── prompt.mjs            # 零依赖 CLI 模板查看与提示词拼装器
├── assets/
│   ├── identity/             # 放你自己的正面参考照（已 .gitignore 保护隐私）
│   └── templates/            # 21 张精准裁剪单卡风格参考图（A01–A12, B01–B09）
└── docs/showcase/            # 21 套索引墙与 Nano Banana 3 实测展示图
```

---

## License

Released under the [MIT License](LICENSE).
