// ----------------------
// Game state & config
// ----------------------
const gameState = {
  letters: ['T', 'O', 'V', 'I', 'A', 'N'],
  centerLetter: 'M',
  currentWord: '',
  validWords: new Set(['MOTION', 'VINTOMA', 'MAIN', 'MINT', 'MOM', 'ATOM', 'MOVIN', 'MOTIVE']),
  score: 0,
  foundWords: new Set()
};

const levels = [
  { name: 'Beginner',      min:  0, max:   8 },
  { name: 'Novice',        min:  9, max:  24 },
  { name: 'Intermediate',  min: 25, max:  49 },
  { name: 'Advanced',      min: 50, max:  74 },
  { name: 'Queen Bee',     min: 75, max: Infinity },
];

// number of small-dot slots between current & final bubble
const STEPS = 9;

function shuffleLetters() {
  // Copy and shuffle only the outer letters
  const letters = [...gameState.letters];

  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }

  // Update the game state
  gameState.letters = letters;

  // Re-render the honeycomb
  initHoneycomb();
}

// ----------------------
// Honeycomb rendering
// ----------------------
function initHoneycomb() {
  const honeycomb = document.getElementById('honeycomb');
  honeycomb.innerHTML = '';

const layout = [
  { letter: gameState.letters[0], x: 100, y:   0 },
  { letter: gameState.letters[1], x:  0,  y:  60 },
  { letter: gameState.letters[2], x: 200, y:  60 },
  { letter: gameState.letters[3], x:  0,  y: 160 },
  { letter: gameState.letters[4], x: 200, y: 160 },
  { letter: gameState.letters[5], x: 100, y: 220 },
  { letter: gameState.centerLetter, x: 100, y: 110, center: true }
];


  for (let { letter, x, y, center } of layout) {
    const hex = document.createElement('div');
    hex.className = 'hex' + (center ? ' center' : '');
    hex.style.left = `${x}px`; hex.style.top = `${y}px`;
    hex.textContent = letter;
    hex.onclick = () => addLetter(letter);
    honeycomb.appendChild(hex);
  }
}


// ----------------------
// Word entry rendering
// ----------------------
function addLetter(letter) {
  gameState.currentWord += letter;
  renderCurrentWord();
}

function deleteLastLetter() {
  gameState.currentWord = gameState.currentWord.slice(0, -1);
  renderCurrentWord();
}

function renderCurrentWord() {
  const disp = document.getElementById('wordDisplay');
  disp.innerHTML = '';
  for (let ch of gameState.currentWord) {
    const span = document.createElement('span');
    span.textContent = ch;
    if (ch === gameState.centerLetter) span.classList.add('center-letter');
    disp.appendChild(span);
  }
}


// ----------------------
// Word submission
// ----------------------
function submitWord() {
  const word = gameState.currentWord.toUpperCase();
  const disp = document.getElementById('wordDisplay');

  if (word.length < 3) {
    disp.textContent = 'Too short!';
  } else if (!word.includes(gameState.centerLetter)) {
    disp.textContent = 'Must use center letter';
  } else if (!gameState.validWords.has(word)) {
    disp.textContent = 'Not in word list';
  } else if (gameState.foundWords.has(word)) {
    disp.textContent = 'Already found';
  } else {
    // valid new word
    const pts = word.length === 4 ? 1 : word.length;
    gameState.score += pts;
    gameState.foundWords.add(word);
    disp.textContent = `+${pts} points`;

    updateProgress();
    updateFoundWords();
  }

  gameState.currentWord = '';
  // clear message after 1.5s
  setTimeout(renderCurrentWord, 1500);
}


// ----------------------
// Dynamic Progress Bar
// ----------------------
function updateProgress() {
  // update level name + next-level hint
  const current = levels.find(l => gameState.score >= l.min && gameState.score <= l.max);
  const nextLv  = levels.find(l => gameState.score < l.min);

  document.getElementById('topLevelText').textContent = current.name;

  if (nextLv) {
    const toNext = nextLv.min - gameState.score;
    document.getElementById('nextLevelHint').innerHTML = `<strong>${toNext}</strong> to ${nextLv.name}`;
  } else {
    document.getElementById('nextLevelHint').textContent = 'Max level reached';
  }

  // now rebuild the bar
  const bar = document.getElementById('topProgressBar');
  bar.innerHTML = '';

  // compute fraction of STEPS
  const span = nextLv.min - current.min;
  const pos  = Math.round(((gameState.score - current.min) / span) * STEPS);
const progressPercent = (pos / STEPS) * 100;
document.querySelector('.progress-bar').style.setProperty('--progress-width', `${progressPercent}%`);

  // build slots 0..STEPS
  for (let i = 0; i <= STEPS; i++) {
  if (i === pos) {
    const b = document.createElement('div');
    b.className = 'bubble current';
    b.id = 'topScoreBubble';
    b.textContent = gameState.score;
    bar.appendChild(b);
  } else {
    const d = document.createElement('div');
    d.className = 'dot';
    if (i < pos) d.classList.add('filled');
    bar.appendChild(d);
  }
}

  // final bubble
  const end = document.createElement('div');
  end.className   = 'bubble final';
  end.textContent = nextLv.min;  // or static “491”
  bar.appendChild(end);
}


// ----------------------
// Dropdown & found list
// ----------------------
function updateFoundWords() {
  updateDropdownWords();
}
function updateDropdownWords() {
  const list = document.getElementById('dropdownList');
  list.innerHTML = '';
  for (let w of gameState.foundWords) {
    const li = document.createElement('li');
    li.textContent = w;
    list.appendChild(li);
  }
}
function toggleDropdown() {
  document.getElementById('dropdownList').classList.toggle('show');
}


// ----------------------
// Boot up
// ----------------------
window.onload = () => {
  initHoneycomb();
  updateProgress();
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') submitWord();
  });
};
