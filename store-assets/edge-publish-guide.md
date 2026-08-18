# 🦎 ChaoLingo — Microsoft Edge 商店上架指引（免费）

> 上架地址：https://partner.microsoft.com/dashboard/microsoftedge/
> 完全免费，无需付费。需要：一个 Microsoft 账号（没有就注册一个）

---

## 第 1 步：注册开发者账号（免费，一次性）

1. 打开 https://partner.microsoft.com/dashboard/microsoftedge/ （用 Microsoft 账号登录）
2. 首次进入会提示注册开发者——**勾选同意协议，填完信息提交**
3. 等邮件验证（一般几分钟到 1 天），通过后即可提交扩展

## 第 2 步：下载素材（都已准备好）

| 素材 | 文件 | 说明 |
|---|---|---|
| 扩展包 | `ChaoLingo-store-v1.0.0.zip` | 上传商店用（manifest 已在根目录，图标已修复） |
| 截图（1280x800） | `screenshot-1280.png` | 主截图（商店要求 640x400 或 1280x800） |
| 截图（640x400） | `screenshot-640.png` | 备选 |
| 图标 | `icons/icon128.png` | Logo |

下载地址（GitHub）：
- https://raw.githubusercontent.com/chaoyibot/chaolingo/master/ChaoLingo-store-v1.0.0.zip
- https://raw.githubusercontent.com/chaoyibot/chaolingo/master/screenshot-1280.png

## 第 3 步：提交扩展（照抄下面文案）

**创建产品 → 上传 zip（ChaoLingo-store-v1.0.0.zip）→ 填以下信息：**

### 名称
```
ChaoLingo - 智能生词阅读器
```

### 简短说明（英文，132 字符内）
```
Auto-annotate English words you don't know as you read. CEFR-graded, offline, zero-dependency.
```

### 详细说明（中文）
```
ChaoLingo 是一个智能生词阅读器：自动识别英文网页中你不认识的单词，直接在原文旁边标注中文释义，不用划词、不用右键、不用切换标签页。

核心功能：
• 智能标注：自动遍历页面，按 CEFR 分级（A1-C2）只标注超出你当前水平的生词
• 自适应定级：卡片游戏式自助定级，连对升级、答错降级，精准定位你的词汇水平
• 闭环学习：阅读 → 生词列表 → 卡片游戏 → 学会 → 页面标注自动消失
• 零网络依赖：内置词库，离线可用，打开页面即标注，零延迟
• 隐私友好：不收集任何数据，不请求任何网络权限

适合：读英文文档的程序员、备考学生、所有"读英文很累"的人。
开源：github.com/chaoyibot/chaolingo（MIT 协议）
```

### 详细说明（英文）
```
ChaoLingo is a smart vocabulary reader: it automatically detects English words you don't know on any webpage and annotates the Chinese meaning right next to them — no selecting, no right-click, no tab-switching.

Features:
• Smart annotation: DOM scanning with CEFR grading (A1-C2), only annotates words above your level
• Adaptive leveling: card-game self-assessment (CAT algorithm)
• Closed-loop learning: read → collect → card game → mastered → annotations disappear
• Zero network dependency: built-in dictionary, works offline, instant annotation
• Privacy-friendly: collects no data, requests no network permissions

Perfect for developers reading English docs, students, and anyone who finds reading English tiring.
Open source: github.com/chaoyibot/chaolingo (MIT)
```

### 隐私信息（很重要，直接加分）
```
此扩展不收集、不传输、不存储任何用户数据。所有功能（词库、标注、学习记录）均在本地完成，零网络请求。
This extension does not collect, transmit, or store any user data. Everything (dictionary, annotations, learning records) runs locally with zero network requests.
```

### 类别
```
效率 / Productivity（或 Education 教育）
```

### 其他
- 测试说明（Testing notes）填：`Open any English webpage, the extension auto-annotates unknown words. Click the toolbar icon to open the card game.`
- 支持邮箱：512872332@qq.com

## 第 4 步：提交审核

- 点「提交」→ 微软审核（一般 1-5 天）
- 审核通过后，扩展就出现在 Edge Add-ons 商店，全世界的 Edge 用户都能搜到

---

## 为什么先上 Edge（免费）而不是 Chrome（$5）

| | Edge Add-ons | Chrome Web Store |
|---|---|---|
| 注册费 | **免费** | $5 一次性 |
| 用户规模 | 全球第二大浏览器 | 最大 |
| 审核速度 | 快（1-5 天） | 慢（3-7 天+） |
| 同套代码 | ✅ 直接复用 | ✅ 直接复用 |

**策略**：Edge 免费版先上，拿到上架经验 + 首批真实用户反馈；插件打磨稳定后，再花 $5 上 Chrome 商店吃最大流量池。同一个 zip 两站通用，成本只有 $5。
