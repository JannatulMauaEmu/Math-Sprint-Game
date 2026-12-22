// Pages
const splashPage = document.getElementById('splash-page');
const countdownPage = document.getElementById('countdown-page');
const gamePage = document.getElementById('game-page');
const scorePage = document.getElementById('score-page');

// Elements
const startForm = document.getElementById('start-form');
const radioContainers = document.querySelectorAll('.radio-container');
const radioInputs = document.querySelectorAll('input[name="questions"]');
const bestScores = document.querySelectorAll('.best-score-value');
const countdownEl = document.querySelector('.countdown');
const itemContainer = document.querySelector('.item-container');
const finalTimeEl = document.querySelector('.final-time');
const baseTimeEl = document.querySelector('.base-time');
const penaltyTimeEl = document.querySelector('.penalty-time');
const playAgainBtn = document.querySelector('.play-again');

// State
let questionAmount = 0;
let equationsArray = [];
let playerGuessArray = [];
let bestScoreArray = [];
let timer = null;
let timePlayed = 0;
let valueY = 0;

// Best scores
function bestScoresToDOM() {
  bestScores.forEach((el, index) => {
    el.textContent = `${Number(bestScoreArray[index].bestScore).toFixed(1)}s`;
  });
}

function getSavedBestScores() {
  const defaults = [10, 25, 50, 99].map((questions) => ({ questions, bestScore: 0 }));
  try {
    const parsed = JSON.parse(localStorage.getItem('bestScores'));
    bestScoreArray = Array.isArray(parsed) && parsed.length === 4 ? parsed : defaults;
  } catch {
    bestScoreArray = defaults;
  }
  bestScoresToDOM();
}

function updateBestScore(finalTime) {
  const entry = bestScoreArray.find((score) => Number(score.questions) === questionAmount);
  const best = Number(entry.bestScore);
  if (best === 0 || finalTime < best) {
    entry.bestScore = Number(finalTime.toFixed(1));
  }
  localStorage.setItem('bestScores', JSON.stringify(bestScoreArray));
  bestScoresToDOM();
}

// Equations
function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

function createEquation() {
  const a = getRandomInt(10);
  const b = getRandomInt(10);
  const product = a * b;

  if (Math.random() < 0.5) {
    return { value: `${a} x ${b} = ${product}`, evaluated: true };
  }
  // Always off by one, so a "wrong" equation can never be true by accident
  const wrongProduct = product + (Math.random() < 0.5 ? 1 : -1);
  return { value: `${a} x ${b} = ${wrongProduct}`, evaluated: false };
}

function createDiv(className) {
  const div = document.createElement('div');
  div.className = className;
  return div;
}

function populateGamePage() {
  equationsArray = Array.from({ length: questionAmount }, createEquation);
  itemContainer.textContent = '';
  itemContainer.append(createDiv('height-240'), createDiv('selected-item'));

  equationsArray.forEach((equation) => {
    const item = createDiv('item');
    const text = document.createElement('h1');
    text.textContent = equation.value;
    item.appendChild(text);
    itemContainer.appendChild(item);
  });

  itemContainer.appendChild(createDiv('height-500'));
}

// Countdown and game
function showCountdown() {
  splashPage.hidden = true;
  countdownPage.hidden = false;
  playerGuessArray = [];
  valueY = 0;
  populateGamePage();

  ['3', '2', '1', 'GO!'].forEach((label, index) => {
    setTimeout(() => {
      countdownEl.textContent = label;
    }, index * 1000);
  });
  setTimeout(showGamePage, 4000);
}

function showGamePage() {
  countdownPage.hidden = true;
  gamePage.hidden = false;
  itemContainer.scrollTo({ top: 0, behavior: 'instant' });

  const startTime = performance.now();
  timer = setInterval(() => {
    timePlayed = (performance.now() - startTime) / 1000;
  }, 100);
  timePlayed = 0;
}

function select(guessedTrue) {
  if (gamePage.hidden || playerGuessArray.length >= questionAmount) return;
  itemContainer.querySelectorAll('.item')[playerGuessArray.length].classList.add('finished'); // new line
  playerGuessArray.push(guessedTrue);
  valueY += 80;
  itemContainer.scrollTo({ top: valueY, behavior: 'smooth' });
  if (playerGuessArray.length === questionAmount) finishRound();
}
// Score page
function finishRound() {
  clearInterval(timer);

  const mistakes = equationsArray.filter(
    (equation, index) => equation.evaluated !== playerGuessArray[index]
  ).length;
  const penaltyTime = mistakes * 0.5;
  const finalTime = timePlayed + penaltyTime;

  baseTimeEl.textContent = `Base Time: ${timePlayed.toFixed(1)}s`;
  penaltyTimeEl.textContent = `Penalty: +${penaltyTime.toFixed(1)}s`;
  finalTimeEl.textContent = `${finalTime.toFixed(1)}s`;
  updateBestScore(finalTime);

  gamePage.hidden = true;
  scorePage.hidden = false;
  setTimeout(() => {
    playAgainBtn.hidden = false;
  }, 800);
}

function playAgain() {
  scorePage.hidden = true;
  splashPage.hidden = false;
  playAgainBtn.hidden = true;
}

// Event listeners (each added only once)
startForm.addEventListener('change', () => {
  radioContainers.forEach((container) => {
    const input = container.querySelector('input');
    container.classList.toggle('selected-label', input.checked);
  });
});

startForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const selected = [...radioInputs].find((input) => input.checked);
  if (!selected) return;
  questionAmount = Number(selected.value);
  showCountdown();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') select(false);
  if (e.key === 'ArrowRight') select(true);
});

getSavedBestScores();