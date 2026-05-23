# ChaoLingo v1.1.0 更新日记：AI 翻译、缓存机制、以及一个隐蔽 bug 的修复

> 从「内置词库」到「AI 兜底」，ChaoLingo 的翻译覆盖终于完整了。

---

## 一、为什么需要 AI 翻译？

ChaoLingo 从 v1.0 开始就有一个「内置词库」——约 1500 个 CEFR 分级词汇。够覆盖高中和大学四六级，但对技术阅读来说远远不够。

你打开一篇英文博客，里面可能出现的词：

| 词 | 内置词库 | 频率 |
|---|---|---|
| `juxtapose` | ❌ | 每周遇到 2-3 次 |
| `idempotent` | ❌ | 技术文档高频 |
| `serendipity` | ❌ | 英文写作常见 |
| `ubiquitous` | ❌ | 日常阅读 |

内置词库不可能装下所有英文词汇。用户碰到查不到的生词时，只能看着空白的翻译括号发呆——体验直接断崖。

所以 v1.1.0 的核心目标就是：**内置词库有的，秒翻；查不到的，AI 兜底。**

---

## 二、架构：三层回退缓存

整个翻译链路设计成三层回退：

```
用户网页打开 → 提取页面单词（去重）
     ↓
① 熟词过滤（你已掌握的单词跳过）
     ↓
② 内置词库翻译（约 1500 词）
     ↓
③ AI 翻译缓存（chrome.storage.local）
     ↓
④ 调 DeepSeek API（50 词一批）
     ↓
结果缓存 + 全文标注
```

### 技术要点

- **词级去重**：每个词只请求一次 AI，之后走本地缓存
- **批量 API 调用**：50 词一批，减少 HTTP 开销
- **JSON 解析容错**：同时支持标准 JSON 和行式提取，兼容 DeepSeek 偶发的格式偏差
- **API Key 持久化**：`chrome.storage.local` 存储，一次配置永久生效

核心代码只有三四十行：

```typescript
// batchAiTranslate 的逻辑骨架
for (const chunk of chunks) {
  const response = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'Return ONLY valid JSON.' },
        { role: 'user', content: `Translate: [${wordList}]` },
      ],
    }),
  });
  const parsed = JSON.parse(content);
  for (const [word, trans] of Object.entries(parsed)) {
    result[word.toLowerCase()] = trans;
  }
}
```

### 为什么选 DeepSeek？

- 成本极低（全量缓存命中后，只需要翻译「没见过」的词）
- 速度够快（单批 50 词 < 2 秒）
- API 兼容 OpenAI 格式，迁移成本为零

---

## 三、一个隐蔽的 bug

开发过程中遇到一个非常恶心的 bug——翻译标注会**越翻越多**。

第一次标注：`world(世界)` ✓  
第二次标注：`world(世界)(世界)` ✗  
第三次标注：`world(世界)(世界)(世界)` ✗✗✗

用户点一下「标记为熟词」，所有翻译翻一倍。

### 根因追踪

修复花了不少时间，问题出在 `removeAnnotations()` 这个销毁函数上：

```typescript
// 🚫 错误写法
for (const el of document.querySelectorAll('.cl-translation')) {
  const textNode = document.createTextNode(el.textContent || '');
  parent.replaceChild(textNode, el);  // ← 翻译文本残留到 DOM 里
}
parent.normalize();  // ← 合并后，翻译文本混入原始文本
```

看看每次 `reannotatePage()` 调用后 DOM 发生了什么变化：

```
Round 1:
  <p>Hello <annotation>world</annotation><translation>(世界)</translation></p>

removeAnnotations() 后:
  <p>Hello world(世界)</p>        ← "(世界)" 被 normalize() 合并进来了

再标注:
  extractWords("Hello world(世界)") → ["hello", "world"]
  world 被再次标注 → 再加一个 (世界)
```

每次重标注，`(世界)` 都加倍。这就是「翻译重复」的真相。

### 修复

一行关键改动：

```typescript
// ✅ 正确写法：翻译元素直接移除，不保留文本
for (const el of document.querySelectorAll('.cl-translation')) {
  el.remove();  // ← 直接删掉，不给 normalize() 污染的机会
}
```

`.cl-translation` 的文本是**生成的**，不是原始页面内容。删除它们不应该保留任何痕迹。而 `.cl-annotation`（原始词包裹）则要恢复为文本，保证 `normalize()` 后原文完好。

---

## 四、使用方式

更新后，Chrome 扩展管理页（`chrome://extensions`）刷新即可。

如果要开启 AI 翻译：

1. 点击扩展图标打开弹窗
2. 底部「AI 翻译」区域输入 DeepSeek API Key
3. 点击保存

之后打开任意英文网页，所有内置词库查不到的生词会自动走 AI 翻译。

---

## 五、一些思考

这次更新让我重新想了一个问题：**什么应该内建，什么应该外包？**

内置词库是「确定」的——1500 个词的翻译写死在代码里，打包后不依赖任何外部服务，离线也能用。代价是覆盖有限。

AI 翻译是「不确定」的——它什么词都能翻，但依赖 API 密钥、网络、第三方服务稳定性。

ChaoLingo 的方案是**三层兜底**：确定的事情做彻底（词库 + 缓存），不确定的事情做优雅降级（AI 兜底）。没有牺牲离线体验，也没有放弃覆盖范围。

项目地址：https://github.com/chaoyibot/chaolingo  
欢迎去 GitHub 点个 Star ✨ 或者提 Issue。
