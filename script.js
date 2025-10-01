document.addEventListener('DOMContentLoaded', () => {
    const cardsGrid = document.getElementById('cards-grid');
    const scoreEl = document.getElementById('score');
    const timerEl = document.getElementById('timer');
    const restartBtn = document.getElementById('restart-btn');
    const victoryOverlay = document.getElementById('victory-overlay');
    const finalTimeEl = document.getElementById('final-time');
    const playAgainBtn = document.getElementById('play-again-btn');
    const totalPairsEl = document.getElementById('total-pairs');

    // 遊戲數據
    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    let cardPairs = 8; // 8對卡片 (16張)
    let cardArray = [];

    // 遊戲狀態變數
    let flippedCards = [];
    let matchedPairs = 0;
    let lockBoard = false;
    let timer = 0;
    let timerInterval;

    // --- 遊戲初始化 ---
    function initializeGame() {
        matchedPairs = 0;
        timer = 0;
        scoreEl.textContent = '0';
        timerEl.textContent = '00:00';
        cardsGrid.innerHTML = '';
        victoryOverlay.classList.remove('show');
        totalPairsEl.textContent = cardPairs;

        // 建立卡片陣列
        const selectedEmojis = emojis.slice(0, cardPairs);
        cardArray = [...selectedEmojis, ...selectedEmojis];
        
        // 洗牌
        shuffle(cardArray);

        // 生成卡片
        generateCards();

        // 啟動計時器
        startTimer();
    }

    // Fisher-Yates 洗牌演算法
    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // 生成 HTML 卡片
    function generateCards() {
        cardsGrid.style.gridTemplateColumns = cardPairs === 6 ? 'repeat(4, 1fr)' : 'repeat(4, 1fr)';
        cardArray.forEach((emoji, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.emoji = emoji;
            card.dataset.index = index;

            card.innerHTML = `
                <div class="card-face card-back">?</div>
                <div class="card-face card-front">${emoji}</div>
            `;
            
            card.addEventListener('click', flipCard);
            cardsGrid.appendChild(card);
        });
    }

    // --- 遊戲邏輯 ---
    function flipCard(event) {
        if (lockBoard) return;
        const card = event.currentTarget;
        
        // 避免重複點擊同一張卡片
        if (card === flippedCards[0]) return;
        
        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            lockBoard = true;
            setTimeout(checkMatch, 800); // 0.8秒後檢查
        }
    }

    function checkMatch() {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.emoji === card2.dataset.emoji;

        if (isMatch) {
            disableCards();
        } else {
            unflipCards();
        }
    }

    function disableCards() {
        const [card1, card2] = flippedCards;
        card1.classList.add('matched');
        card2.classList.add('matched');
        
        card1.removeEventListener('click', flipCard);
        card2.removeEventListener('click', flipCard);

        matchedPairs++;
        scoreEl.textContent = matchedPairs;
        
        resetFlippedCards();
        
        if (matchedPairs === cardPairs) {
            endGame();
        }
    }

    function unflipCards() {
        const [card1, card2] = flippedCards;
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        resetFlippedCards();
    }

    function resetFlippedCards() {
        flippedCards = [];
        lockBoard = false;
    }

    // --- 計時器 ---
    function startTimer() {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            timer++;
            const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
            const seconds = (timer % 60).toString().padStart(2, '0');
            timerEl.textContent = `${minutes}:${seconds}`;
        }, 1000);
    }

    // --- 遊戲結束 ---
    function endGame() {
        clearInterval(timerInterval);
        finalTimeEl.textContent = timerEl.textContent;
        victoryOverlay.classList.add('show');
    }

    // --- 事件監聽器 ---
    restartBtn.addEventListener('click', initializeGame);
    playAgainBtn.addEventListener('click', initializeGame);

    // 首次載入遊戲
    initializeGame();
});