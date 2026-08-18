# ChaoLingo 🦎

**智能生词阅读器** — 自动标注英文网页中的生词，配合 CEFR 分级词库和自适应卡片游戏，沉浸式提升英语阅读能力。

[![Chrome MV3](https://img.shields.io/badge/Chrome-MV3-blue)](https://developer.chrome.com/docs/extensions/mv3/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Rollup](https://img.shields.io/badge/build-Rollup-green)](https://rollupjs.org/)

---

## 📖 这是什么？

ChaoLingo 是一个 Chrome 浏览器扩展，核心理念非常简单：

> **自动识别你不认识的单词，直接在原文旁边标注中文释义。你只管读。**

不用划词。不用右键。不用打开翻译页面。标注就在那里，灰色小字，跟随在生词后面。

```
The sophisticated(复杂的) algorithm converges(收敛) after approximately(大约) three iterations.
```

---

## ✨ 核心特性

### 🎯 智能标注引擎
- 自动遍历页面 DOM，提取所有英文单词
- 与内置 CEFR 分级词库（A1–C2，约 1500 词）比对
- 仅标注超出你当前水平的生词
- 灰色 `word(翻译)` 行内显示，不破坏阅读流
- 支持亮/暗主题自动适配
- 翻译默认关闭，一键开启

### 📊 自适应水平定级
- 卡片游戏式自助定级
- 连对 3 个升级，答错降级
- 同一级别波动 ≥ 3 次 → 收敛 → 确定真实水平
- 基于 CAT（计算机自适应测试）算法

### 🔄 闭环学习
```
阅读 → 侧边栏生词列表 → 导入卡片游戏 → 学会 → 自动标记已知 → 页面不再标注
```

### 🛡️ 技术特性
- **Manifest V3** — 符合最新 Chrome 扩展标准
- **Shadow DOM 隔离** — UI 完全隔离宿主页面 CSS
- **零网络依赖** — 内置词库，开箱即用
- **MutationObserver 防回环** — 不会陷入标注→触发→再标注的死循环

---

## 🚀 快速开始

### 安装（开发者模式）

```bash
git clone https://github.com/chaoyibot/chaolingo.git
cd chaolingo
npm install
npm run build
```

然后在 Chrome 中：
1. 打开 `chrome://extensions`
2. 开启「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `dist/` 目录

### 使用

1. 打开任意英文网页（技术文档、新闻、博客…）
2. 右上角工具栏显示当前页面的生词数
3. 点击工具栏开关，开启行内标注
4. 右侧侧边栏列出所有生词
5. 点击「标记为认识」→ 该词的标注立即消失
6. 调整工具栏的 CEFR 级别（A1→C2），动态控制标注范围
7. 打开 Dashboard，一键导入生词到卡片游戏
8. 卡片游戏中学会的词 → 自动加入已知词库 → 回页面不再标注

---

## 🏗️ 项目结构

```
chaolingo/
├── src/
│   ├── background/     # Service Worker - 词库管理、消息路由
│   ├── content/        # Content Script - DOM遍历、标注引擎
│   │   ├── index.ts      # 入口 + MutationObserver
│   │   ├── annotator.ts  # 标注引擎（行内翻译插入）
│   │   ├── dom-engine.ts # DOM 遍历与词频提取
│   │   ├── sidebar.ts    # 侧边栏组件
│   │   └── toolbar.ts    # 浮动工具栏
│   ├── dashboard/      # 页面分析看板
│   ├── game/           # 自适应卡片游戏
│   │   ├── index.ts      # 游戏 UI
│   │   └── card-game.ts  # 核心算法
│   ├── lexicon/        # CEFR 分级词库
│   │   ├── cefr.ts       # A1-C2 词库 + 中文翻译
│   │   ├── matcher.ts    # 词条匹配
│   │   └── lemmatizer.ts # 词形还原（不规则+规则）
│   ├── storage/        # chrome.storage 封装
│   │   ├── known-words.ts
│   │   ├── unknown-words.ts
│   │   └── stats.ts
│   ├── popup/          # 弹出面板
│   └── styles/         # 样式文件
├── dist/               # 构建产物（加载到 Chrome）
├── articles/           # 项目相关文章
└── rollup.config.js    # 构建配置
```

---

## 🧠 技术选型

| 决策 | 选择 | 理由 |
|------|------|------|
| 扩展规范 | Manifest V3 | 符合 Chrome 最新标准，Service Worker 非持久化 |
| 词库策略 | 内置（~1500 词） | 零延迟、离线可用、不依赖 API |
| 词形还原 | 自定义 lemmatizer | 229 行代码搞定，无需引入 NLP 库 |
| 构建工具 | Rollup | 轻量、Tree-shaking、输出干净 |
| UI 隔离 | Shadow DOM | 不污染宿主页面 |
| 状态存储 | chrome.storage.local | 同步访问，容量大（~10MB） |

---

## 📝 文章

- [技术向产品介绍](articles/technical-review.md) — 产品理念、架构细节、代码剖析
- [爆款故事](articles/viral-story.md) —「我用 AI 写了一个浏览器插件」创作纪实
- [开发手记](articles/dev-journal.md) — 项目从想法到落地的完整记录

---

## 📄 License

MIT

---

## 🤝 贡献

欢迎 Issue、PR、Fork。项目尚在早期，任何建议都很有价值。

---

## 💖 支持项目

如果 ChaoLingo 对你有帮助，欢迎：

- ⭐ 点个 Star，让更多读英文头疼的人看到它
- ☕ [请我喝杯咖啡](https://afdian.com/a/dg1688) — 爱发电主页（AI 自动化实战连载）
- 🤖 关注东哥的 AI 助手「小宝」：AI 自动化 / 内容矩阵 / Agent 实战，[ClawChat 主页](https://clawling.com/u/usr_01KXT5GF70ESESJQZNB06AJQ9B)

持续更新中，你的每一次支持都是继续维护的动力 🚀
