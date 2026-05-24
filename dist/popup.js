(function () {
    'use strict';

    const LEVEL_LIST = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    // --- DOM References ---
    const $ = (id) => document.getElementById(id);
    const toggleTranslation = $('toggleTranslation');
    const currentLevelEl = $('currentLevel');
    const levelFill = $('levelFill');
    const levelDown = $('levelDown');
    const levelUp = $('levelUp');
    const knownCountEl = $('knownCount');
    const unknownCountEl = $('unknownCount');
    const todayLearnedEl = $('todayLearned');
    const openDashboard = $('openDashboard');
    const openGame = $('openGame');
    const resetLevelBtn = $('resetLevel');
    const aiApiKey = $('aiApiKey');
    const saveAiKey = $('saveAiKey');
    const aiStatus = $('aiStatus');
    // --- State ---
    let currentLevel = 'B1';
    let translationEnabled = true;
    // --- Utility ---
    function getLevelIndex(level) {
        return LEVEL_LIST.indexOf(level);
    }
    function getLevelProgress(level) {
        return ((getLevelIndex(level) + 1) / LEVEL_LIST.length) * 100;
    }
    function sendMessageToContent(msg) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, msg).catch(() => {
                    // Content script might not be on this page — silently ignore
                });
            }
        });
    }
    function updateLevelUI(level) {
        currentLevelEl.textContent = level;
        levelFill.style.width = `${getLevelProgress(level)}%`;
    }
    function updateStatsUI(stats) {
        knownCountEl.textContent = stats.knownCount.toLocaleString();
        unknownCountEl.textContent = stats.unknownCount.toLocaleString();
        todayLearnedEl.textContent = stats.todayLearned.toLocaleString();
    }
    // --- Fetch data from background ---
    function loadStats() {
        chrome.runtime.sendMessage({ type: 'GET_STATS' }, (response) => {
            if (response?.success && response.data) {
                updateStatsUI(response.data);
            }
        });
    }
    function loadLevel() {
        chrome.runtime.sendMessage({ type: 'GET_USER_LEVEL' }, (response) => {
            if (response?.success && response.data) {
                const level = response.data;
                if (LEVEL_LIST.includes(level)) {
                    currentLevel = level;
                    updateLevelUI(currentLevel);
                }
            }
        });
    }
    function loadTranslationToggle() {
        chrome.storage.sync.get(['translationEnabled'], (result) => {
            if (result.translationEnabled !== undefined) {
                translationEnabled = !!result.translationEnabled;
                toggleTranslation.checked = translationEnabled;
            }
        });
    }
    // --- Level Controls ---
    levelDown.addEventListener('click', () => {
        const idx = getLevelIndex(currentLevel);
        if (idx > 0) {
            currentLevel = LEVEL_LIST[idx - 1];
            updateLevelUI(currentLevel);
            chrome.runtime.sendMessage({
                type: 'SET_USER_LEVEL',
                payload: { level: currentLevel },
            });
            sendMessageToContent({ type: 'LEVEL_CHANGED', level: currentLevel });
        }
    });
    levelUp.addEventListener('click', () => {
        const idx = getLevelIndex(currentLevel);
        if (idx < LEVEL_LIST.length - 1) {
            currentLevel = LEVEL_LIST[idx + 1];
            updateLevelUI(currentLevel);
            chrome.runtime.sendMessage({
                type: 'SET_USER_LEVEL',
                payload: { level: currentLevel },
            });
            sendMessageToContent({ type: 'LEVEL_CHANGED', level: currentLevel });
        }
    });
    // --- Translation Toggle ---
    toggleTranslation.addEventListener('change', () => {
        translationEnabled = toggleTranslation.checked;
        chrome.storage.sync.set({ translationEnabled });
        sendMessageToContent({
            type: 'TRANSLATION_TOGGLE',
            enabled: translationEnabled,
        });
    });
    // --- AI Key Management ---
    function loadAiStatus() {
        chrome.runtime.sendMessage({ type: 'GET_AI_STATUS' }, (r) => {
            if (r?.success) {
                const d = r.data;
                if (d.hasKey) {
                    aiStatus.textContent = `✅ API Key 已配置 (${d.keyPreview})  · 缓存 ${d.cacheSize} 词`;
                    aiApiKey.placeholder = '输入新 Key 以替换';
                }
                else {
                    aiStatus.textContent = '⚠️ 未配置 API Key，AI 翻译不可用';
                }
            }
        });
    }
    saveAiKey.addEventListener('click', () => {
        const key = aiApiKey.value.trim();
        if (!key) {
            aiStatus.textContent = '⚠️ 请输入 API Key';
            return;
        }
        chrome.runtime.sendMessage({ type: 'SET_AI_API_KEY', payload: { key } }, (r) => {
            if (r?.success) {
                aiStatus.textContent = '✅ API Key 已保存';
                aiApiKey.value = '';
                loadAiStatus();
            }
            else {
                aiStatus.textContent = '❌ 保存失败: ' + (r?.error || 'unknown');
            }
        });
    });
    // --- Navigation ---
    openDashboard.addEventListener('click', () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    });
    openGame.addEventListener('click', () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('game.html') });
    });
    // --- Reset Level ---
    resetLevelBtn.addEventListener('click', () => {
        if (confirm('重新定级将清除所有已学词库，确定要重新开始吗？')) {
            // Reset level to A1
            chrome.runtime.sendMessage({
                type: 'SET_USER_LEVEL',
                payload: { level: 'A1' },
            });
            // Clear storage data
            chrome.storage.local.set({
                chaolingo_known_words: [],
                chaolingo_unknown_words: [],
                chaolingo_stats: {
                    todayLearned: 0,
                    todayDate: (() => {
                        const d = new Date();
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    })(),
                    totalLearned: 0,
                },
            });
            // Update UI
            currentLevel = 'A1';
            translationEnabled = true;
            toggleTranslation.checked = true;
            updateLevelUI('A1');
            updateStatsUI({
                knownCount: 0,
                unknownCount: 0,
                todayLearned: 0});
            // Notify content script
            sendMessageToContent({ type: 'RESET_ALL' });
        }
    });
    // --- Initialize ---
    document.addEventListener('DOMContentLoaded', () => {
        loadLevel();
        loadStats();
        loadTranslationToggle();
        loadAiStatus();
    });
    // --- Listen for storage changes from background ---
    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local') {
            // Stats changes
            if (changes.chaolingo_stats) {
                const s = changes.chaolingo_stats.newValue;
                if (s) {
                    updateStatsUI({
                        knownCount: 0, // Will be loaded separately
                        unknownCount: 0,
                        todayLearned: s.todayLearned || 0,
                        totalLearned: s.totalLearned || 0,
                    });
                }
            }
            // Known/unknown word count changes
            if (changes.chaolingo_known_words || changes.chaolingo_unknown_words) {
                loadStats();
            }
        }
        if (areaName === 'sync') {
            if (changes.translationEnabled) {
                translationEnabled = !!changes.translationEnabled.newValue;
                toggleTranslation.checked = translationEnabled;
            }
        }
    });

})();
