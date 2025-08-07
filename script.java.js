const emojisBase = ['🍕','🍓','⚽','🎵','🚗','🐶','😀','🌟','🍔','🎯','🍎','📱','👑','🧩','🎁'];

const board = document.getElementById('game-board');
const movesCounter = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const levelDisplay = document.getElementById('level');
const restartBtn = document.getElementById('restart-btn');
const musicBtn = document.getElementById('music-btn');
const messageBox = document.getElementById('message');

const bgMusic = document.getElementById('bg-music');
const flipSound = document.getElementById('flip-sound');
const matchSound = document.getElementById('match-sound');
const failSound = document.getElementById('fail-sound');
const nextSound = document.getElementById('next-sound');
const gameoverSound = document.getElementById('gameover-sound');

let level = 1;
let cardsArray = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval;
let gameStarted = false;
let maxTime = 60;

function getGridSize(level) {
  if (level < 4) return 4;      // 4x2 = 8 cards
  else if (level < 7) return 5; // 5x2 = 10 cards
  return 6;                     // 6x2 = 12 cards
}

function getMaxTime(level) {
  if (level < 4) return 60;
  if (level < 7) return 45;
  return 30;
}

function shuffle(array) {
  return array.slice().sort(() => Math.random() - 0.5);
}

function startGame() {
  const gridSize = getGridSize(level);
  const totalCards = gridSize * 2;
  const emojiPairs = shuffle(emojisBase).slice(0, totalCards / 2);
  cardsArray = shuffle([...emojiPairs, ...emojiPairs]);

  // 🔥 Dynamic layout (not locked to 2 rows)
  const columns = Math.ceil(Math.sqrt(totalCards));
  board.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

  board.innerHTML = '';
  messageBox.classList.add('hidden');
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  timer = 0;
  gameStarted = false;
  maxTime = getMaxTime(level);
  clearInterval(timerInterval);

  movesCounter.textContent = '0';
  timerDisplay.textContent = maxTime;
  levelDisplay.textContent = level;

  cardsArray.forEach((emoji) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.emoji = emoji;

    const front = document.createElement('div');
    front.className = 'front';
    front.textContent = '❓';

    const back = document.createElement('div');
    back.className = 'back';
    back.textContent = emoji;

    card.appendChild(front);
    card.appendChild(back);

    card.addEventListener('click', handleFlip);
    board.appendChild(card);
  });
}

function handleFlip() {
  if (!gameStarted) {
    gameStarted = true;
    bgMusic.play().catch(() => {});
    timerInterval = setInterval(updateTimer, 1000);
  }

  if (flippedCards.length === 2 || this.classList.contains('flip')) return;

  flipSound.play();
  this.classList.add('flip');
  flippedCards.push(this);

  if (flippedCards.length === 2) {
    moves++;
    movesCounter.textContent = moves;

    const [card1, card2] = flippedCards;

    if (card1.dataset.emoji === card2.dataset.emoji) {
      matchSound.play();
      matchedPairs++;
      flippedCards = [];

      if (matchedPairs === cardsArray.length / 2) {
        clearInterval(timerInterval);
        if (level === 10) {
          showMessage("🎉 You completed all 10 levels!");
        } else {
          level++;
          nextSound.play();
          showMessage("✅ Level Complete! Loading next...");
          setTimeout(startGame, 2000);
        }
      }
    } else {
      failSound.play();
      setTimeout(() => {
        card1.classList.remove('flip');
        card2.classList.remove('flip');
        flippedCards = [];
      }, 800);
    }
  }
}

function updateTimer() {
  timer++;
  const remaining = maxTime - timer;
  timerDisplay.textContent = remaining;

  if (remaining <= 0) {
    clearInterval(timerInterval);
    gameoverSound.play();
    showMessage("❌ Time's up! Game Over.");
  }
}

function showMessage(msg) {
  messageBox.textContent = msg;
  messageBox.classList.remove('hidden');
}

restartBtn.addEventListener('click', () => {
  level = 1;
  bgMusic.pause();
  bgMusic.currentTime = 0;
  startGame();
});

musicBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play();
  } else {
    bgMusic.pause();
  }
});

startGame();

