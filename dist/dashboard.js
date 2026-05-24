(function () {
  'use strict';

  /**
   * ChaoLingo - Dashboard Script (Fixed import flow)
   */
  // --- DOM References ---
  const $ = (id) => document.getElementById(id);
  const totalWordsEl = $('totalWords');
  const uniqueWordsEl = $('uniqueWords');
  const knownWordsEl = $('knownWords');
  const unknownWordsEl = $('unknownWords');
  const coverageFill = $('coverageFill');
  const coveragePercent = $('coveragePercent');
  const suggestedLevel = $('suggestedLevel');
  const importCount = $('importCount');
  const importToGame = $('importToGame');
  const refreshBtn = $('refreshAnalysis');
  const showUnknownOnly = $('showUnknownOnly');
  const showAll = $('showAll');
  const wordSearch = $('wordSearch');
  const wordList = $('wordList');
  // Distribution bars
  const distElements = {};
  const countElements = {};
  ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Unranked'].forEach((level) => {
      const id = level === 'Unranked' ? 'distUnranked' : `dist${level}`;
      const countId = level === 'Unranked' ? 'countUnranked' : `count${level}`;
      const el = document.getElementById(id);
      const cntEl = document.getElementById(countId);
      if (el)
          distElements[level] = el;
      if (cntEl)
          countElements[level] = cntEl;
  });
  // --- State ---
  let analysisData = null;
  let filterMode = 'unknown';
  let searchQuery = '';
  // --- Fetch Analysis ---
  async function fetchAnalysis() {
      try {
          // 1. Try to get from content script via active tab
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tabs[0]?.id) {
              try {
                  const response = await chrome.tabs.sendMessage(tabs[0].id, { type: 'PAGE_GET_ANALYSIS' });
                  if (response?.success && response?.data) {
                      // Convert content script data to dashboard format
                      const data = response.data;
                      const words = [
                          ...(data.knownWords || []).map((w) => ({
                              word: w, meaning: '', level: '', isKnown: true, count: 1,
                          })),
                          ...(data.unknownWords || []).map((w) => ({
                              word: w.word, meaning: w.translation, level: '', isKnown: false, count: 1,
                          })),
                      ];
                      const unknownWords = data.unknownWords?.length || 0;
                      const knownWords = data.knownWords?.length || 0;
                      analysisData = {
                          totalWords: words.length,
                          uniqueWords: words.length,
                          knownWords,
                          unknownWords,
                          suggestedLevel: 'B1',
                          coveragePercent: words.length > 0 ? Math.round((knownWords / words.length) * 100) : 100,
                          distribution: {},
                          words,
                      };
                      renderAll();
                      return;
                  }
              }
              catch (_e) {
                  // content script might not be injected yet
              }
          }
          // 2. Fallback: try chrome.storage.local (content script stores analysis there)
          const result = await chrome.storage.local.get(['chaoPageAnalysis']);
          if (result.chaoPageAnalysis) {
              analysisData = result.chaoPageAnalysis;
              renderAll();
              return;
          }
          // 3. Try chrome.storage.sync legacy
          const syncResult = await chrome.storage.sync.get(['pageAnalysis']);
          if (syncResult.pageAnalysis) {
              analysisData = syncResult.pageAnalysis;
              renderAll();
              return;
          }
          showEmptyState();
      }
      catch (err) {
          console.error('[ChaoLingo Dashboard] fetchAnalysis error:', err);
          showEmptyState();
      }
  }
  function showEmptyState() {
      totalWordsEl.textContent = '—';
      uniqueWordsEl.textContent = '—';
      knownWordsEl.textContent = '—';
      unknownWordsEl.textContent = '—';
      coveragePercent.textContent = '—';
      suggestedLevel.textContent = '—';
      importCount.textContent = '0';
      wordList.innerHTML = `
    <div class="wordlist-empty">
      <p>暂无页面词汇数据</p>
      <p style="font-size:12px;margin-top:6px;">请先打开一个英文网页，然后刷新本看板</p>
      <button id="retryFetch" style="margin-top:12px;padding:8px 20px;border-radius:8px;border:1px solid #666;background:transparent;color:inherit;cursor:pointer;">🔄 重试</button>
    </div>
  `;
      const retryBtn = document.getElementById('retryFetch');
      if (retryBtn)
          retryBtn.addEventListener('click', () => fetchAnalysis());
  }
  // --- Render All ---
  function renderAll() {
      if (!analysisData)
          return;
      totalWordsEl.textContent = analysisData.totalWords.toLocaleString();
      uniqueWordsEl.textContent = analysisData.uniqueWords.toLocaleString();
      knownWordsEl.textContent = analysisData.knownWords.toLocaleString();
      unknownWordsEl.textContent = analysisData.unknownWords.toLocaleString();
      const cov = Math.min(100, Math.round(analysisData.coveragePercent));
      coverageFill.style.width = `${cov}%`;
      coveragePercent.textContent = String(cov);
      suggestedLevel.textContent = analysisData.suggestedLevel || '—';
      renderDistribution();
      renderImportCount();
      renderWordList();
  }
  function renderDistribution() {
      if (!analysisData)
          return;
      const dist = analysisData.distribution;
      const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      const maxCount = Math.max(1, ...levels.map((l) => dist[l] || 0));
      for (const level of levels) {
          const count = dist[level] || 0;
          const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
          const bar = distElements[level];
          const cntEl = countElements[level];
          if (bar)
              bar.style.width = `${pct}%`;
          if (cntEl)
              cntEl.textContent = String(count);
      }
      // Unranked
      const unrankedCount = dist['unknown'] || 0;
      const unrankedPct = maxCount > 0 ? Math.round((unrankedCount / maxCount) * 100) : 0;
      if (distElements['Unranked'])
          distElements['Unranked'].style.width = `${unrankedPct}%`;
      if (countElements['Unranked'])
          countElements['Unranked'].textContent = String(unrankedCount);
  }
  function renderImportCount() {
      if (!analysisData)
          return;
      const unknownWords = analysisData.words.filter((w) => !w.isKnown);
      importCount.textContent = String(unknownWords.length);
  }
  // --- Word List ---
  function getFilteredWords() {
      if (!analysisData)
          return [];
      let words = analysisData.words;
      if (filterMode === 'unknown') {
          words = words.filter((w) => !w.isKnown);
      }
      if (searchQuery) {
          const q = searchQuery.toLowerCase();
          words = words.filter((w) => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q));
      }
      return words;
  }
  function renderWordList() {
      const words = getFilteredWords();
      if (words.length === 0) {
          wordList.innerHTML = '<div class="wordlist-empty"><p>没有匹配的单词</p></div>';
          return;
      }
      wordList.innerHTML = words
          .map((w) => `
        <div class="word-item ${w.isKnown ? 'known' : 'unknown'}">
          <div class="word-main">
            <span class="word-text">${escapeHtml(w.word)}</span>
            ${w.meaning ? `<span class="word-meaning">${escapeHtml(w.meaning)}</span>` : ''}
          </div>
          <div class="word-actions">
            ${w.isKnown
        ? '<span class="word-known-badge">✅ 已认识</span>'
        : `<button class="btn-mark-known" data-word="${escapeHtml(w.word)}">📖 标记为认识</button>`}
          </div>
        </div>
      `)
          .join('');
      // Attach mark-known handlers
      wordList.querySelectorAll('.btn-mark-known').forEach((btn) => {
          btn.addEventListener('click', async () => {
              const word = btn.dataset.word;
              if (!word)
                  return;
              try {
                  await chrome.runtime.sendMessage({ type: 'ADD_KNOWN_WORD', payload: { word } });
                  // Update local state
                  if (analysisData) {
                      const entry = analysisData.words.find((w) => w.word === word);
                      if (entry) {
                          entry.isKnown = true;
                          analysisData.knownWords++;
                          analysisData.unknownWords--;
                      }
                  }
                  renderAll();
              }
              catch (err) {
                  console.error('[ChaoLingo] Failed to mark word as known:', err);
              }
          });
      });
  }
  function escapeHtml(str) {
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // --- Events ---
  // Filter buttons
  showUnknownOnly?.addEventListener('click', () => {
      filterMode = 'unknown';
      showUnknownOnly.classList.add('active');
      showAll?.classList.remove('active');
      renderWordList();
  });
  showAll?.addEventListener('click', () => {
      filterMode = 'all';
      showAll.classList.add('active');
      showUnknownOnly?.classList.remove('active');
      renderWordList();
  });
  // Search
  wordSearch?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderWordList();
  });
  // Import to Game
  importToGame?.addEventListener('click', () => {
      if (!analysisData)
          return;
      const unknownWords = analysisData.words
          .filter((w) => !w.isKnown)
          .map((w) => ({
          word: w.word,
          meaning: w.meaning,
          example: '',
          level: w.level || 'B1',
      }));
      if (unknownWords.length === 0) {
          alert('🎉 没有生词需要学习！');
          return;
      }
      // 通过后台打开游戏（content script 没有 tabs.create 权限）
      chrome.runtime.sendMessage({
          type: 'OPEN_BATCH_GAME',
          payload: { words: unknownWords },
      });
  });
  // Refresh
  refreshBtn?.addEventListener('click', () => {
      fetchAnalysis();
  });
  // --- Initialize ---
  document.addEventListener('DOMContentLoaded', () => {
      fetchAnalysis();
  });
  // --- Listen for storage changes ---
  chrome.storage.onChanged.addListener((changes) => {
      if (changes.chaoPageAnalysis && !analysisData) {
          analysisData = changes.chaoPageAnalysis.newValue;
          renderAll();
      }
  });

})();
