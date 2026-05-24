(function () {
    'use strict';

    const LEVEL_NAMES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    // --- Built-in word bank (fallback if background is unavailable) ---
    const WORD_BANK = {
        A1: [
            { word: 'apple', meaning: '苹果', example: 'I eat an apple every day.', level: 'A1' },
            { word: 'book', meaning: '书', example: 'She is reading a book.', level: 'A1' },
            { word: 'cat', meaning: '猫', example: 'The cat is sleeping.', level: 'A1' },
            { word: 'dog', meaning: '狗', example: 'My dog likes to play.', level: 'A1' },
            { word: 'eat', meaning: '吃', example: 'Let\'s eat lunch together.', level: 'A1' },
        ],
        A2: [
            { word: 'beautiful', meaning: '美丽的', example: 'What a beautiful day!', level: 'A2' },
            { word: 'decide', meaning: '决定', example: 'I need to decide now.', level: 'A2' },
            { word: 'friendly', meaning: '友好的', example: 'Everyone is very friendly.', level: 'A2' },
            { word: 'holiday', meaning: '假期', example: 'We went on holiday to Japan.', level: 'A2' },
            { word: 'important', meaning: '重要的', example: 'This is very important.', level: 'A2' },
        ],
        B1: [
            { word: 'sophisticated', meaning: '复杂的；老练的', example: 'a sophisticated system', level: 'B1' },
            { word: 'negotiate', meaning: '谈判；协商', example: 'They negotiated a new contract.', level: 'B1' },
            { word: 'significant', meaning: '重要的；显著的', example: 'a significant improvement', level: 'B1' },
            { word: 'adapt', meaning: '适应；改编', example: 'You must adapt to new conditions.', level: 'B1' },
            { word: 'contribute', meaning: '贡献；投稿', example: 'Everyone should contribute ideas.', level: 'B1' },
        ],
        B2: [
            { word: 'inevitable', meaning: '不可避免的', example: 'Change is inevitable.', level: 'B2' },
            { word: 'perspective', meaning: '观点；透视', example: 'Let me offer another perspective.', level: 'B2' },
            { word: 'ambiguous', meaning: '模糊的；模棱两可的', example: 'The statement was ambiguous.', level: 'B2' },
            { word: 'comprehensive', meaning: '全面的；理解的', example: 'a comprehensive review', level: 'B2' },
            { word: 'deteriorate', meaning: '恶化；退化', example: 'His health began to deteriorate.', level: 'B2' },
        ],
        C1: [
            { word: 'ubiquitous', meaning: '无处不在的', example: 'Smartphones have become ubiquitous.', level: 'C1' },
            { word: 'paradigm', meaning: '范式；典范', example: 'a paradigm shift in thinking', level: 'C1' },
            { word: 'idiosyncratic', meaning: '独特的；有癖好的', example: 'His idiosyncratic style', level: 'C1' },
            { word: 'disparate', meaning: '不同的；不相干的', example: 'disparate groups of people', level: 'C1' },
            { word: 'unequivocal', meaning: '明确的；毫不含糊的', example: 'an unequivocal answer', level: 'C1' },
        ],
        C2: [
            { word: 'ephemeral', meaning: '短暂的；转瞬即逝的', example: 'the ephemeral beauty of cherry blossoms', level: 'C2' },
            { word: 'antidisestablishment', meaning: '反政教分离主义', example: 'a very long word', level: 'C2' },
            { word: 'sesquipedalian', meaning: '多音节的；爱用长词的', example: 'sesquipedalian speech', level: 'C2' },
            { word: 'pulchritudinous', meaning: '美丽的（正式）', example: 'a pulchritudinous landscape', level: 'C2' },
            { word: 'serendipitous', meaning: '偶然发现的；意外的', example: 'a serendipitous discovery', level: 'C2' },
        ],
    };
    // --- DOM References ---
    const $ = (id) => document.getElementById(id);
    const gameIntro = $('gameIntro');
    const cardArea = $('cardArea');
    const gameResult = $('gameResult');
    const batchLearnArea = $('batchLearnArea');
    const startBtn = $('startGame');
    const currentCardEl = $('currentCard');
    const totalCardsEl = $('totalCards');
    const gameLevelEl = $('gameLevel');
    const wordDisplay = $('wordDisplay');
    const wordLevelBadge = $('wordLevelBadge');
    const cardInner = $('cardInner');
    const cardBack = $('cardBack');
    const meaningDisplay = $('meaningDisplay');
    const exampleDisplay = $('exampleDisplay');
    const knownBtn = $('knownBtn');
    const unknownBtn = $('unknownBtn');
    const showMeaningBtn = $('showMeaningBtn');
    const resultLevel = $('resultLevel');
    const resultTotal = $('resultTotal');
    const resultKnown = $('resultKnown');
    const resultUnknown = $('resultUnknown');
    const saveResult = $('saveResult');
    const retryGame = $('retryGame');
    const batchCount = $('batchCount');
    const batchCurrent = $('batchCurrent');
    const batchTotal = $('batchTotal');
    const batchWord = $('batchWord');
    const batchMeaning = $('batchMeaning');
    $('batchKnownBtn');
    $('batchUnknownBtn');
    // --- State ---
    let state = {
        level: 'B1',
        cards: [],
        currentIndex: 0,
        consecutiveCorrect: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        isFlipped: false,
        isComplete: false,
        mode: 'placement',
    };
    let batchCards = [];
    let batchIndex = 0;
    let animationInProgress = false;
    // --- Utility ---
    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
    function getCardsForLevel(level, count = 30) {
        const levelIndex = LEVEL_NAMES.indexOf(level);
        const pool = [];
        // Gather words from current level and adjacent levels
        for (let i = Math.max(0, levelIndex - 1); i <= Math.min(LEVEL_NAMES.length - 1, levelIndex + 1); i++) {
            const levelCards = WORD_BANK[LEVEL_NAMES[i]] || [];
            pool.push(...levelCards);
        }
        // If we still need more, add more from other levels
        if (pool.length < count) {
            for (const lvl of LEVEL_NAMES) {
                if (pool.length >= count)
                    break;
                const cards = WORD_BANK[lvl] || [];
                for (const c of cards) {
                    if (!pool.find(p => p.word === c.word)) {
                        pool.push(c);
                    }
                    if (pool.length >= count)
                        break;
                }
            }
        }
        return shuffleArray(pool).slice(0, count);
    }
    function getNextLevel(current, direction) {
        const idx = LEVEL_NAMES.indexOf(current);
        if (direction === 'up' && idx < LEVEL_NAMES.length - 1)
            return LEVEL_NAMES[idx + 1];
        if (direction === 'down' && idx > 0)
            return LEVEL_NAMES[idx - 1];
        return current;
    }
    // --- Card Rendering ---
    function renderCurrentCard() {
        if (state.cards.length === 0 || state.currentIndex >= state.cards.length) {
            showResult();
            return;
        }
        const card = state.cards[state.currentIndex];
        wordDisplay.textContent = card.word;
        wordLevelBadge.textContent = card.level;
        meaningDisplay.textContent = card.meaning;
        exampleDisplay.textContent = card.example;
        gameLevelEl.textContent = state.level;
        // Update progress
        currentCardEl.textContent = String(state.currentIndex + 1);
        totalCardsEl.textContent = String(state.cards.length);
        // Ensure card is not flipped
        cardInner.classList.remove('flipped');
        state.isFlipped = false;
        cardBack.style.display = 'block'; // ensure it's visible for flip
        // Update progress bar
        updateProgressBar();
    }
    function updateProgressBar() {
        let bar = document.querySelector('.game-progress-fill');
        if (!bar) {
            const container = document.querySelector('.game-progress-bar');
            if (!container) {
                // Create progress bar if it doesn't exist
                const header = document.querySelector('.game-header');
                if (header) {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'game-progress-bar';
                    bar = document.createElement('div');
                    bar.className = 'game-progress-fill';
                    barContainer.appendChild(bar);
                    header.after(barContainer);
                }
            }
            else {
                bar = container.querySelector('.game-progress-fill');
            }
        }
        if (bar && state.cards.length > 0) {
            const pct = ((state.currentIndex + 1) / state.cards.length) * 100;
            bar.style.width = `${Math.min(100, pct)}%`;
        }
    }
    // --- Card Actions ---
    function handleKnown() {
        if (state.isComplete || animationInProgress)
            return;
        animationInProgress = true;
        state.totalCorrect++;
        state.consecutiveCorrect++;
        // Level up after 3 consecutive correct
        if (state.consecutiveCorrect >= 3) {
            const newLevel = getNextLevel(state.level, 'up');
            if (newLevel !== state.level) {
                state.level = newLevel;
                state.consecutiveCorrect = 0;
                // Add more cards from new level
                const newCards = getCardsForLevel(state.level, 10);
                state.cards.push(...newCards);
                totalCardsEl.textContent = String(state.cards.length);
            }
        }
        // Animate card exit
        const wrapper = cardInner.closest('.card-wrapper');
        if (wrapper) {
            wrapper.classList.add('card-exit-up');
        }
        setTimeout(() => {
            if (wrapper)
                wrapper.classList.remove('card-exit-up');
            nextCard();
            animationInProgress = false;
        }, 250);
    }
    function handleUnknown() {
        if (state.isComplete || animationInProgress)
            return;
        animationInProgress = true;
        state.totalIncorrect++;
        state.consecutiveCorrect = 0;
        // Level down
        const newLevel = getNextLevel(state.level, 'down');
        if (newLevel !== state.level && state.mode === 'placement') {
            state.level = newLevel;
            gameLevelEl.textContent = state.level;
        }
        // Animate card exit
        const wrapper = cardInner.closest('.card-wrapper');
        if (wrapper) {
            wrapper.classList.add('card-exit-down');
        }
        setTimeout(() => {
            if (wrapper)
                wrapper.classList.remove('card-exit-down');
            nextCard();
            animationInProgress = false;
        }, 250);
    }
    function handleShowMeaning() {
        if (state.isFlipped || state.isComplete)
            return;
        cardInner.classList.add('flipped');
        state.isFlipped = true;
    }
    function nextCard() {
        state.currentIndex++;
        // Check if game is complete
        const totalAnswered = state.totalCorrect + state.totalIncorrect;
        if (totalAnswered >= 30 || state.currentIndex >= state.cards.length) {
            showResult();
            return;
        }
        renderCurrentCard();
    }
    // --- Result Screen ---
    function showResult() {
        state.isComplete = true;
        cardArea.style.display = 'none';
        gameResult.style.display = 'flex';
        resultLevel.textContent = state.level;
        resultTotal.textContent = String(state.totalCorrect + state.totalIncorrect);
        resultKnown.textContent = String(state.totalCorrect);
        resultUnknown.textContent = String(state.totalIncorrect);
        // Create confetti
        createConfetti();
    }
    function createConfetti() {
        const colors = ['#818cf8', '#4ade80', '#f87171', '#fbbf24', '#60a5fa', '#a78bfa', '#f472b6'];
        for (let i = 0; i < 40; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = `${Math.random() * 100}vw`;
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.width = `${4 + Math.random() * 6}px`;
            piece.style.height = `${4 + Math.random() * 6}px`;
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            piece.style.animationDuration = `${2 + Math.random() * 2}s`;
            piece.style.animationDelay = `${Math.random() * 0.8}s`;
            document.body.appendChild(piece);
            // Clean up after animation
            setTimeout(() => piece.remove(), 4000);
        }
    }
    // --- Save Result (定级模式) ---
    function saveGameResult() {
        // 保存用户水平到后台
        chrome.runtime.sendMessage({
            type: 'SET_USER_LEVEL',
            payload: { level: state.level },
        }).catch(() => { });
        // 定级模式下学到的词，保存为熟词
        const answeredCards = state.cards.slice(0, state.currentIndex);
        // totalCorrect 是认识的数量，取前 totalCorrect 个词作为熟词
        const toSave = answeredCards.slice(0, state.totalCorrect);
        for (const card of toSave) {
            chrome.runtime.sendMessage({
                type: 'ADD_KNOWN_WORD',
                payload: { word: card.word },
            }).catch(() => { });
        }
        // 通知后台记录学习统计
        chrome.runtime.sendMessage({
            type: 'RECORD_LEARNED',
            payload: { count: state.totalCorrect },
        }).catch(() => { });
        // 关闭标签页
        if (state.mode === 'placement') {
            window.close();
        }
    }
    // --- Batch Learning ---
    let batchHistory = []; // 记录浏览顺序，支持"上一个"
    function startBatchLearning(words) {
        state.mode = 'batch';
        batchCards = shuffleArray(words);
        batchIndex = 0;
        batchHistory = [];
        gameIntro.style.display = 'none';
        cardArea.style.display = 'none';
        gameResult.style.display = 'none';
        batchLearnArea.style.display = 'flex';
        // 添加导航按钮（如果还没有的话）
        addBatchNavButtons();
        renderBatchCard();
    }
    function addBatchNavButtons() {
        // 移除旧的导航栏（如果有）
        const oldNav = document.getElementById('batchNavRow');
        if (oldNav)
            oldNav.remove();
        const actionArea = batchLearnArea.querySelector('.card-actions');
        if (!actionArea)
            return;
        // 清除原有按钮（认识/不认识在导航行里重新放）
        actionArea.innerHTML = '';
        const navDiv = document.createElement('div');
        navDiv.id = 'batchNavRow';
        navDiv.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;';
        const btnStyle = 'flex:1;min-width:60px;padding:10px 8px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;';
        // 上一个
        const prevBtn = document.createElement('button');
        prevBtn.id = 'batchPrevBtn';
        prevBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
        prevBtn.textContent = '⬅ 上一个';
        prevBtn.addEventListener('click', () => {
            if (batchHistory.length > 0) {
                batchIndex = batchHistory.pop();
                renderBatchCard();
            }
        });
        navDiv.appendChild(prevBtn);
        // 认识
        const knownBtn = document.createElement('button');
        knownBtn.id = 'batchKnownBtn2';
        knownBtn.style.cssText = btnStyle + 'border:none;background:#4ade80;color:white;';
        knownBtn.textContent = '😊 认识';
        knownBtn.addEventListener('click', () => {
            if (batchIndex < batchCards.length) {
                const word = batchCards[batchIndex].word;
                chrome.runtime.sendMessage({
                    type: 'ADD_KNOWN_WORD',
                    payload: { word },
                }).catch(() => { });
                batchHistory.push(batchIndex);
                batchIndex++;
                renderBatchCard();
            }
        });
        navDiv.appendChild(knownBtn);
        // 不认识
        const unknownBtn = document.createElement('button');
        unknownBtn.id = 'batchUnknownBtn2';
        unknownBtn.style.cssText = btnStyle + 'border:none;background:#f87171;color:white;';
        unknownBtn.textContent = '🤔 不认识';
        unknownBtn.addEventListener('click', () => {
            if (batchIndex < batchCards.length) {
                const card = batchCards[batchIndex];
                chrome.runtime.sendMessage({
                    type: 'ADD_UNKNOWN_WORD',
                    payload: { word: card.word, translation: card.meaning, level: card.level, page: 'batch' },
                }).catch(() => { });
                batchHistory.push(batchIndex);
                batchIndex++;
                renderBatchCard();
            }
        });
        navDiv.appendChild(unknownBtn);
        // 提示
        const hintBtn = document.createElement('button');
        hintBtn.id = 'batchHintBtn';
        hintBtn.style.cssText = btnStyle + 'border:1px solid #fbbf24;background:#fffbeb;color:#92400e;';
        hintBtn.textContent = '💡 提示';
        hintBtn.addEventListener('click', () => {
            // 显示释义 - 大号字体
            batchMeaning.style.display = 'block';
            batchMeaning.style.fontSize = '28px';
            batchMeaning.style.fontWeight = '700';
            batchMeaning.style.color = '#fbbf24';
            batchMeaning.style.background = 'rgba(251, 191, 36, 0.12)';
            batchMeaning.style.padding = '12px 20px';
            batchMeaning.style.borderRadius = '12px';
            batchMeaning.style.margin = '8px 0';
            batchMeaning.style.textAlign = 'center';
            // 5秒后恢复
            setTimeout(() => {
                batchMeaning.style.fontSize = '';
                batchMeaning.style.fontWeight = '';
                batchMeaning.style.color = '';
                batchMeaning.style.background = '';
                batchMeaning.style.padding = '';
                batchMeaning.style.borderRadius = '';
                batchMeaning.style.margin = '';
                batchMeaning.style.textAlign = '';
            }, 5000);
        });
        navDiv.appendChild(hintBtn);
        // 下一个
        const nextBtn = document.createElement('button');
        nextBtn.id = 'batchNextBtn';
        nextBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
        nextBtn.textContent = '下一个 ➡';
        nextBtn.addEventListener('click', () => {
            batchHistory.push(batchIndex);
            batchIndex++;
            renderBatchCard();
        });
        navDiv.appendChild(nextBtn);
        actionArea.appendChild(navDiv);
    }
    function renderBatchCard() {
        if (batchIndex >= batchCards.length) {
            showBatchResult();
            return;
        }
        const card = batchCards[batchIndex];
        batchWord.textContent = card.word;
        batchMeaning.textContent = card.meaning;
        // 释义默认隐藏，点"提示"才显示
        batchMeaning.style.display = 'none';
        batchMeaning.style.background = '';
        batchMeaning.style.padding = '';
        batchCurrent.textContent = String(batchIndex + 1);
        batchTotal.textContent = String(batchCards.length);
        batchCount.textContent = `共 ${batchCards.length} 个生词`;
    }
    function showBatchResult() {
        batchLearnArea.style.display = 'none';
        gameResult.style.display = 'flex';
        resultLevel.textContent = '📚 学习完成！';
        resultTotal.textContent = String(batchCards.length);
        // 由于 batchKnownBtn/batchUnknownBtn 已经逐词处理，没有全局计数器
        // 简化显示：显示完成
        resultKnown.textContent = '✅';
        resultUnknown.textContent = '✅';
        resultKnown.parentElement.querySelector('span:first-child').textContent = '已处理';
        resultUnknown.parentElement.querySelector('span:first-child').textContent = '已处理';
        // 保存结果通知
        chrome.runtime.sendMessage({
            type: 'RECORD_LEARNED',
            payload: { count: batchCards.length },
        }).catch(() => { });
        // 修改保存按钮文本
        saveResult.textContent = '🎉 完成，返回阅读';
        createConfetti();
    }
    // --- Event Listeners ---
    startBtn.addEventListener('click', () => {
        // 从后台获取用户水平
        chrome.runtime.sendMessage({ type: 'GET_USER_LEVEL' }, (response) => {
            state.level = response?.data || 'B1';
            state.cards = getCardsForLevel(state.level, 30);
            state.currentIndex = 0;
            state.consecutiveCorrect = 0;
            state.totalCorrect = 0;
            state.totalIncorrect = 0;
            state.isFlipped = false;
            state.isComplete = false;
            state.mode = 'placement';
            gameIntro.style.display = 'none';
            cardArea.style.display = 'flex';
            gameResult.style.display = 'none';
            renderCurrentCard();
        });
    });
    knownBtn.addEventListener('click', handleKnown);
    unknownBtn.addEventListener('click', handleUnknown);
    showMeaningBtn.addEventListener('click', handleShowMeaning);
    saveResult.addEventListener('click', saveGameResult);
    retryGame.addEventListener('click', () => {
        gameResult.style.display = 'none';
        gameIntro.style.display = 'flex';
        state = {
            level: state.level,
            cards: [],
            currentIndex: 0,
            consecutiveCorrect: 0,
            totalCorrect: 0,
            totalIncorrect: 0,
            isFlipped: false,
            isComplete: false,
            mode: 'placement',
        };
    });
    // Batch mode listeners (通过 addBatchNavButtons 动态创建)
    // 旧按钮 batchKnownBtn/batchUnknownBtn 在 addBatchNavButtons 中被替换清除
    // --- Listen for batch learning request ---
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message.type === 'START_BATCH_LEARNING' && message.words) {
            const words = message.words;
            startBatchLearning(words);
            sendResponse({ success: true });
            return true;
        }
        return false;
    });
    // --- Keyboard shortcuts ---
    document.addEventListener('keydown', (e) => {
        if (state.isComplete)
            return;
        if (cardArea.style.display === 'flex' || cardArea.style.display === '') {
            if (e.key === 'k' || e.key === 'K' || e.key === '1') {
                e.preventDefault();
                handleKnown();
            }
            else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
                e.preventDefault();
                handleUnknown();
            }
            else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
                e.preventDefault();
                handleShowMeaning();
            }
        }
        if (batchLearnArea.style.display === 'flex') {
            if (e.key === 'k' || e.key === 'K' || e.key === '1') {
                e.preventDefault();
                const btn = document.getElementById('batchKnownBtn2');
                if (btn)
                    btn.click();
            }
            else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
                e.preventDefault();
                const btn = document.getElementById('batchUnknownBtn2');
                if (btn)
                    btn.click();
            }
            else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
                // 上一个
                e.preventDefault();
                const prevBtn = document.getElementById('batchPrevBtn');
                if (prevBtn)
                    prevBtn.click();
            }
            else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
                // 下一个
                e.preventDefault();
                const nextBtn = document.getElementById('batchNextBtn');
                if (nextBtn)
                    nextBtn.click();
            }
            else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
                // 提示
                e.preventDefault();
                const hintBtn = document.getElementById('batchHintBtn');
                if (hintBtn)
                    hintBtn.click();
            }
        }
    });
    // --- Initialize: Check for batch mode URL param ---
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'batch') {
        // Try to get words from storage
        chrome.storage.local.get(['batchWords'], (result) => {
            if (result.batchWords && Array.isArray(result.batchWords) && result.batchWords.length > 0) {
                startBatchLearning(result.batchWords);
                // Clear batch words from storage
                chrome.storage.local.remove('batchWords');
            }
            else {
                // Fall back to placement mode
                gameIntro.style.display = 'flex';
            }
        });
    }
    else {
        gameIntro.style.display = 'flex';
    }

})();
