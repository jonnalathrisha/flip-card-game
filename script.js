// Flip Card Memory Game
// Flip two cards at a time and find all the matching pairs.

const SYMBOLS = ["🍎", "🍌", "🍇", "🍓", "🍍", "🥝", "🍒", "🍑", "🥥", "🍉", "🍋", "🥕"];
const BEST_KEY = "flip-card-game-best";

const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const timeEl = document.getElementById("time");
const pairsEl = document.getElementById("pairs");
const bestEl = document.getElementById("best");
const statusEl = document.getElementById("status");
const winDialog = document.getElementById("win");
const winText = document.getElementById("win-text");
const levelButtons = document.querySelectorAll(".level");

let totalPairs = 8;
let firstCard = null;
let secondCard = null;
let lockBoard = false; // true while two unmatched cards are still showing
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerId = null;

// Fisher-Yates shuffle: every order is equally likely.
function shuffle(list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function formatTime(total) {
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

// Best scores are saved per difficulty in the browser.
function readBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
}

function showBest() {
  const best = readBest()[totalPairs];
  bestEl.textContent = best ? `${best} moves` : "-";
}

function saveBest() {
  const all = readBest();
  if (!all[totalPairs] || moves < all[totalPairs]) {
    all[totalPairs] = moves;
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(all));
    } catch {
      // Saving can fail in private mode; the game still works.
    }
    return true;
  }
  return false;
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    seconds += 1;
    timeEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function updateStats() {
  movesEl.textContent = moves;
  pairsEl.textContent = `${matchedPairs} / ${totalPairs}`;
}

function setLabel(card, text) {
  card.setAttribute("aria-label", `Card ${card.dataset.number}, ${text}`);
}

function createCard(symbol, index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.dataset.symbol = symbol;
  card.dataset.number = index + 1;
  setLabel(card, "face down");
  card.innerHTML = `
    <span class="card__inner">
      <span class="card__face card__back" aria-hidden="true">?</span>
      <span class="card__face card__front" aria-hidden="true">${symbol}</span>
    </span>`;
  card.addEventListener("click", () => flipCard(card));
  return card;
}

function newGame() {
  stopTimer();
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  timeEl.textContent = "00:00";
  statusEl.textContent = "";
  updateStats();
  showBest();

  const chosen = SYMBOLS.slice(0, totalPairs);
  const deck = shuffle([...chosen, ...chosen]);

  board.style.setProperty("--cols", totalPairs === 12 ? 6 : 4);
  board.innerHTML = "";
  deck.forEach((symbol, index) => board.appendChild(createCard(symbol, index)));
}

function flipCard(card) {
  // Ignore clicks while two cards are being compared, on the same card twice,
  // and on cards that are already matched.
  if (lockBoard || card === firstCard || card.classList.contains("is-matched")) return;

  startTimer();
  card.classList.add("is-flipped");
  setLabel(card, card.dataset.symbol);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  updateStats();
  checkMatch();
}

function checkMatch() {
  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    matchedPairs += 1;
    statusEl.textContent = "Match!";
    updateStats();
    resetTurn();
    if (matchedPairs === totalPairs) finishGame();
    return;
  }

  // Not a match: show both for a moment, then turn them back over.
  lockBoard = true;
  statusEl.textContent = "Not a match, try again.";
  const pair = [firstCard, secondCard];
  setTimeout(() => {
    pair.forEach((card) => {
      card.classList.remove("is-flipped");
      setLabel(card, "face down");
    });
    resetTurn();
  }, 900);
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function finishGame() {
  stopTimer();
  const isBest = saveBest();
  showBest();
  winText.textContent =
    `You finished in ${moves} moves and ${formatTime(seconds)}.` +
    (isBest ? " That is your best score on this level!" : "");
  statusEl.textContent = "";
  winDialog.showModal();
}

levelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    levelButtons.forEach((b) => b.classList.remove("is-active"));
    button.classList.add("is-active");
    totalPairs = Number(button.dataset.pairs);
    newGame();
  });
});

document.getElementById("restart").addEventListener("click", newGame);
document.getElementById("play-again").addEventListener("click", () => {
  winDialog.close();
  newGame();
});

newGame();
