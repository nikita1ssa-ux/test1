const GRID = 4;
const getCellSize = () => (window.innerWidth <= 960 ? 52 : 66);

const ASSET_PATHS = {
  teal: "assets/teal.png",
  pink: "assets/pink.png",
  lime: "assets/lime.png",
  purple: "assets/purple.png",
  orange: "assets/orange.png"
};

const SVG_FALLBACKS = {
  teal: `<svg viewBox="0 0 80 80"><circle cx="40" cy="42" r="22" fill="#ffe1d1" stroke="#4a3b3b" stroke-width="2.5"/><path d="M18 36 Q12 18 40 16 Q68 18 62 36 Q52 28 40 30 Q28 28 18 36Z" fill="#2cc5be" stroke="#4a3b3b" stroke-width="2"/><circle cx="32" cy="44" r="3.5" fill="#1b4f5c"/><circle cx="48" cy="44" r="3.5" fill="#1b4f5c"/></svg>`,
  pink: `<svg viewBox="0 0 80 80"><circle cx="40" cy="42" r="22" fill="#ffe3d6" stroke="#4a3b3b" stroke-width="2.5"/><path d="M18 36 Q20 14 40 16 Q60 14 62 36 Q48 28 40 30 Q32 28 18 36Z" fill="#ff8ab5" stroke="#4a3b3b" stroke-width="2"/><circle cx="32" cy="45" r="3.8" fill="#8f2d56"/><circle cx="48" cy="45" r="3.8" fill="#8f2d56"/></svg>`,
  lime: `<svg viewBox="0 0 80 80"><polygon points="22,26 16,8 34,20" fill="#87c947" stroke="#4a3b3b" stroke-width="2"/><polygon points="58,26 64,8 46,20" fill="#87c947" stroke="#4a3b3b" stroke-width="2"/><circle cx="40" cy="42" r="22" fill="#ffe3d6" stroke="#4a3b3b" stroke-width="2.5"/><circle cx="48" cy="45" r="3.5" fill="#3a6b1b"/></svg>`,
  purple: `<svg viewBox="0 0 80 80"><circle cx="40" cy="42" r="22" fill="#ffe6db" stroke="#4a3b3b" stroke-width="2.5"/><path d="M16 44 Q14 14 40 16 Q66 14 64 44 L66 64 L54 60 L40 64 L26 60 L14 64 Z" fill="#9a7be0" stroke="#4a3b3b" stroke-width="2"/><rect x="27" y="42" width="10" height="4" rx="2" fill="#4a3b3b"/><rect x="43" y="42" width="10" height="4" rx="2" fill="#4a3b3b"/></svg>`,
  orange: `<svg viewBox="0 0 80 80"><circle cx="40" cy="42" r="22" fill="#ffe2d1" stroke="#4a3b3b" stroke-width="2.5"/><path d="M18 36 Q18 14 40 16 Q62 14 62 36 Q50 28 40 30 Q30 28 18 36Z" fill="#ff943b" stroke="#4a3b3b" stroke-width="2"/><circle cx="32" cy="44" r="4" fill="#a84800"/><circle cx="48" cy="44" r="4" fill="#a84800"/></svg>`
};

const SPICY_LINES = [
  "Снова мимо рамки, не спеши.",
  "Поверни на 90° и закрой дыру.",
  "Почти собрал — остался последний заход."
];

const LEVELS = [
  {
    name: "Level 1",
    pieces: [
      { id: "teal", color: "#1eb5ae", cells: [[0, 0], [0, 1], [0, 2], [1, 2]], sol: { r: 0, c: 0 } },
      { id: "pink", color: "#ff6ba9", cells: [[0, 1], [1, 0], [1, 1], [1, 2]], sol: { r: 0, c: 1 } },
      { id: "lime", color: "#82cc24", cells: [[0, 0], [0, 1], [1, 0]], sol: { r: 2, c: 0 } },
      { id: "purple", color: "#8f69d9", cells: [[0, 0], [0, 1]], sol: { r: 3, c: 1 } },
      { id: "orange", color: "#f58a24", cells: [[0, 0], [0, 1], [1, 1]], sol: { r: 2, c: 2 } }
    ]
  },
  {
    name: "Level 2",
    pieces: [
      { id: "teal", color: "#1eb5ae", cells: [[0, 0], [1, 0], [2, 0], [3, 0]], sol: { r: 0, c: 0 } },
      { id: "pink", color: "#ff6ba9", cells: [[0, 0], [0, 1], [1, 1], [1, 2]], sol: { r: 0, c: 1 } },
      { id: "lime", color: "#82cc24", cells: [[0, 1], [1, 0], [1, 1]], sol: { r: 1, c: 1 } },
      { id: "purple", color: "#8f69d9", cells: [[0, 0], [0, 1], [1, 0]], sol: { r: 2, c: 2 } },
      { id: "orange", color: "#f58a24", cells: [[0, 0], [0, 1]], sol: { r: 3, c: 1 } }
    ]
  },
  {
    name: "Level 3",
    pieces: [
      { id: "teal", color: "#1eb5ae", cells: [[0, 0], [0, 1], [1, 0], [1, 1]], sol: { r: 0, c: 0 } },
      { id: "pink", color: "#ff6ba9", cells: [[0, 0], [0, 1], [1, 1], [2, 1]], sol: { r: 0, c: 2 } },
      { id: "lime", color: "#82cc24", cells: [[0, 0], [1, 0], [1, 1]], sol: { r: 2, c: 0 } },
      { id: "purple", color: "#8f69d9", cells: [[0, 0], [1, 0], [2, 0]], sol: { r: 2, c: 1 } },
      { id: "orange", color: "#f58a24", cells: [[0, 0], [0, 1]], sol: { r: 3, c: 2 } }
    ]
  }
];

let levelIdx = 0;
let piecesState = [];
let selectedPiece = null;
let undoStack = [];
let soundOn = true;
let paused = false;
let spicyMode = false;
let seconds = 0;
let timerInt = null;

const boardEl = document.getElementById("board");
const trayEl = document.getElementById("tray");
const trashEl = document.getElementById("trash");
const arenaEl = document.getElementById("arena");
const statusEl = document.getElementById("status-line");

const lightsEl = document.getElementById("lights");
const bulbColors = ["#3ce0d0", "#ff6b9d", "#ffd45c", "#a8f063"];
for (let i = 0; i < 16; i++) {
  const b = document.createElement("div");
  b.className = "bulb";
  b.style.background = bulbColors[i % bulbColors.length];
  lightsEl.appendChild(b);
}

const levelSwitchEl = document.getElementById("level-switch");
LEVELS.forEach((lvl, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lvl-tab";
  btn.textContent = `L${i + 1}`;
  btn.onclick = () => loadLevel(i);
  levelSwitchEl.appendChild(btn);
});

const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioCtx ? new AudioCtx() : null;
function playTone(freq, dur = 0.08, type = "sine") {
  if (!soundOn || !audioCtx) return;
  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

function snapshot() {
  return piecesState.map((p) => ({
    id: p.id,
    cells: p.cells.map((c) => [...c]),
    placed: p.placed ? { ...p.placed } : null
  }));
}

function pushUndo() {
  undoStack.push(snapshot());
  if (undoStack.length > 30) undoStack.shift();
}

function applySnapshot(snap) {
  snap.forEach((item) => {
    const p = piecesState.find((x) => x.id === item.id);
    if (!p) return;
    p.cells = item.cells.map((c) => [...c]);
    p.placed = item.placed ? { ...item.placed } : null;
    renderPiece(p);
    if (p.placed) snapToBoard(p, p.placed.r, p.placed.c, false);
    else sendHome(p, false);
  });
  updateCounter();
}

function buildBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < GRID * GRID; i++) {
    const c = document.createElement("div");
    c.className = "cell";
    c.dataset.r = Math.floor(i / GRID);
    c.dataset.c = i % GRID;
    boardEl.appendChild(c);
  }
}

function rotateCells(cells) {
  const rot = cells.map(([r, c]) => [c, -r]);
  const minR = Math.min(...rot.map((p) => p[0]));
  const minC = Math.min(...rot.map((p) => p[1]));
  return rot.map(([r, c]) => [r - minR, c - minC]);
}

function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function startTimer() {
  clearInterval(timerInt);
  seconds = 0;
  document.getElementById("timer").textContent = "00:00";
  timerInt = setInterval(() => {
    if (paused) return;
    seconds += 1;
    document.getElementById("timer").textContent = formatTime(seconds);
  }, 1000);
}

function updateCounter() {
  let filled = 0;
  piecesState.forEach((p) => {
    if (p.placed) filled += p.cells.length;
  });
  document.getElementById("counter").textContent = `${filled} / ${GRID * GRID}`;
  if (filled === GRID * GRID) {
    clearInterval(timerInt);
    playTone(523, 0.14);
    setTimeout(() => playTone(659, 0.14), 120);
    setTimeout(() => playTone(784, 0.25), 240);
    document.getElementById("win-text").textContent = `${LEVELS[levelIdx].name} закрыт за ${formatTime(seconds)}.`;
    document.getElementById("win-modal").classList.add("show");
  }
}

function setSelected(state) {
  selectedPiece = state;
  piecesState.forEach((p) => p.el.classList.toggle("selected", p === state));
}

function loadLevel(idx) {
  levelIdx = ((idx % LEVELS.length) + LEVELS.length) % LEVELS.length;
  const lvl = LEVELS[levelIdx];
  document.getElementById("lvl-label").textContent = lvl.name;
  document.getElementById("win-modal").classList.remove("show");
  document.querySelectorAll(".lvl-tab").forEach((t, i) => t.classList.toggle("active", i === levelIdx));
  undoStack = [];
  buildBoard();
  document.querySelectorAll(".piece").forEach((el) => el.remove());
  piecesState = [];

  const cs = getCellSize();
  const positions = [
    [0, 12],
    [cs * 2.1, 10],
    [cs * 4.2, 18],
    [cs * 1.1, cs * 2.5],
    [cs * 3.1, cs * 2.4]
  ];

  lvl.pieces.forEach((p, i) => {
    const state = {
      ...p,
      cells: p.cells.map((c) => [...c]),
      placed: null,
      homeX: positions[i][0],
      homeY: positions[i][1],
      el: document.createElement("div")
    };
    state.el.className = "piece";
    renderPiece(state);
    sendHome(state, false);
    attachDrag(state);
    arenaEl.appendChild(state.el);
    piecesState.push(state);
  });

  setSelected(piecesState[0] || null);
  updateCounter();
  startTimer();
}

function renderPiece(state) {
  const cs = getCellSize();
  const el = state.el;
  el.innerHTML = "";
  const maxR = Math.max(...state.cells.map((c) => c[0]));
  const maxC = Math.max(...state.cells.map((c) => c[1]));
  el.style.width = `${(maxC + 1) * cs}px`;
  el.style.height = `${(maxR + 1) * cs}px`;

  state.cells.forEach(([r, c]) => {
    const b = document.createElement("div");
    b.className = "block-tile";
    b.style.background = state.color;
    b.style.left = `${c * cs}px`;
    b.style.top = `${r * cs}px`;
    el.appendChild(b);
  });

  const avatar = document.createElement("div");
  avatar.className = "waifu-avatar";
  avatar.style.left = `${((maxC + 1) * cs) / 2}px`;
  avatar.style.top = `${((maxR + 1) * cs) / 2}px`;

  const img = document.createElement("img");
  img.src = ASSET_PATHS[state.id];
  img.alt = state.id;
  img.onerror = () => {
    avatar.innerHTML = SVG_FALLBACKS[state.id] || "";
  };
  avatar.appendChild(img);
  el.appendChild(avatar);
}

function sendHome(state, record = true) {
  if (record) pushUndo();
  state.placed = null;
  const trayRect = trayEl.getBoundingClientRect();
  const arenaRect = arenaEl.getBoundingClientRect();
  state.el.style.left = `${Math.max(0, trayRect.left - arenaRect.left + state.homeX)}px`;
  state.el.style.top = `${Math.max(0, trayRect.top - arenaRect.top + state.homeY)}px`;
  updateCounter();
}

function canPlace(state, r, c) {
  for (const [dr, dc] of state.cells) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= GRID || nc >= GRID) return false;
    for (const other of piecesState) {
      if (other === state || !other.placed) continue;
      for (const [odr, odc] of other.cells) {
        if (other.placed.r + odr === nr && other.placed.c + odc === nc) return false;
      }
    }
  }
  return true;
}

function clearGhosts() {
  document.querySelectorAll(".cell").forEach((c) => c.classList.remove("ghost-ok", "ghost-bad", "hint"));
}

function snapToBoard(state, r, c, record = true) {
  if (record) pushUndo();
  const boardRect = boardEl.getBoundingClientRect();
  const arenaRect = arenaEl.getBoundingClientRect();
  const cs = getCellSize();
  state.placed = { r, c };
  state.el.style.left = `${boardRect.left - arenaRect.left + 3 + c * (cs + 2)}px`;
  state.el.style.top = `${boardRect.top - arenaRect.top + 3 + r * (cs + 2)}px`;
  updateCounter();
}

function attachDrag(state) {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origL = 0;
  let origT = 0;
  let moved = false;

  state.el.addEventListener("pointerdown", (e) => {
    if (e.button === 2 || paused) return;
    setSelected(state);
    pushUndo();
    dragging = true;
    moved = false;
    state.el.setPointerCapture(e.pointerId);
    state.el.classList.add("dragging");
    const arenaRect = arenaEl.getBoundingClientRect();
    const rect = state.el.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    origL = rect.left - arenaRect.left;
    origT = rect.top - arenaRect.top;
    state.placed = null;
    updateCounter();
    playTone(300, 0.05);
  });

  state.el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 5) moved = true;
    state.el.style.left = `${origL + dx}px`;
    state.el.style.top = `${origT + dy}px`;

    const trashRect = trashEl.getBoundingClientRect();
    trashEl.classList.toggle(
      "over",
      e.clientX > trashRect.left &&
        e.clientX < trashRect.right &&
        e.clientY > trashRect.top &&
        e.clientY < trashRect.bottom
    );

    clearGhosts();
    const boardRect = boardEl.getBoundingClientRect();
    const pieceRect = state.el.getBoundingClientRect();
    const cs = getCellSize();
    const c = Math.round((pieceRect.left - boardRect.left - 3) / (cs + 2));
    const r = Math.round((pieceRect.top - boardRect.top - 3) / (cs + 2));
    if (r >= -1 && c >= -1 && r <= GRID && c <= GRID) {
      const ok = canPlace(state, r, c);
      state.cells.forEach(([dr, dc]) => {
        const cell = boardEl.querySelector(`.cell[data-r="${r + dr}"][data-c="${c + dc}"]`);
        if (cell) cell.classList.add(ok ? "ghost-ok" : "ghost-bad");
      });
    }
  });

  state.el.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    state.el.classList.remove("dragging");
    trashEl.classList.remove("over");
    clearGhosts();

    if (!moved) {
      undoStack.pop();
      state.cells = rotateCells(state.cells);
      renderPiece(state);
      playTone(440, 0.06);
      return;
    }

    const trashRect = trashEl.getBoundingClientRect();
    if (
      e.clientX > trashRect.left &&
      e.clientX < trashRect.right &&
      e.clientY > trashRect.top &&
      e.clientY < trashRect.bottom
    ) {
      sendHome(state, false);
      playTone(220, 0.1, "triangle");
      return;
    }

    const boardRect = boardEl.getBoundingClientRect();
    const pieceRect = state.el.getBoundingClientRect();
    const cs = getCellSize();
    const c = Math.round((pieceRect.left - boardRect.left - 3) / (cs + 2));
    const r = Math.round((pieceRect.top - boardRect.top - 3) / (cs + 2));

    if (canPlace(state, r, c)) {
      snapToBoard(state, r, c, false);
      playTone(580, 0.07);
    } else {
      const prev = undoStack.pop();
      if (prev) applySnapshot(prev);
      playTone(180, 0.09, "sawtooth");
      if (spicyMode) {
        statusEl.textContent = SPICY_LINES[Math.floor(Math.random() * SPICY_LINES.length)];
      }
    }
  });

  state.el.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    setSelected(state);
    pushUndo();
    state.placed = null;
    state.cells = rotateCells(state.cells);
    renderPiece(state);
    updateCounter();
    playTone(440, 0.06);
  });
}

function showHint() {
  clearGhosts();
  const next = piecesState.find((p) => !p.placed) || piecesState[0];
  if (!next) return;
  const orig = LEVELS[levelIdx].pieces.find((p) => p.id === next.id);
  orig.cells.forEach(([dr, dc]) => {
    const cell = boardEl.querySelector(`.cell[data-r="${orig.sol.r + dr}"][data-c="${orig.sol.c + dc}"]`);
    if (cell) cell.classList.add("hint");
  });
  playTone(660, 0.12);
}

document.getElementById("btn-undo").onclick = () => {
  const prev = undoStack.pop();
  if (prev) applySnapshot(prev);
};

document.getElementById("btn-rotate").onclick = () => {
  if (!selectedPiece) return;
  pushUndo();
  selectedPiece.placed = null;
  selectedPiece.cells = rotateCells(selectedPiece.cells);
  renderPiece(selectedPiece);
  updateCounter();
  playTone(440, 0.06);
};

document.getElementById("btn-reset").onclick = () => loadLevel(levelIdx);
document.getElementById("btn-next").onclick = () => loadLevel(levelIdx + 1);
document.getElementById("btn-hint").onclick = showHint;
document.getElementById("nav-solution").onclick = showHint;
document.getElementById("nav-help").onclick = () => {
  statusEl.textContent = "Перетаскивай блоки на доску 4×4. Клик/ПКМ/R — поворот, Ctrl+Z — отмена, ведро — возврат.";
};

const modeBtn = document.getElementById("nav-mode");
modeBtn.onclick = () => {
  spicyMode = !spicyMode;
  document.body.classList.toggle("spicy-mode", spicyMode);
  modeBtn.classList.toggle("active", spicyMode);
  modeBtn.textContent = spicyMode ? "18+ Vibe: ON" : "18+ Vibe: OFF";
  statusEl.textContent = spicyMode ? SPICY_LINES[0] : "Перетаскивай блоки на доску 4×4 без пустот.";
};

document.getElementById("btn-sound").onclick = (e) => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? "🔊" : "🔇";
};

document.getElementById("btn-pause").onclick = (e) => {
  paused = !paused;
  e.target.textContent = paused ? "▶" : "⏸";
};

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    document.getElementById("btn-undo").click();
  } else if (e.code === "KeyR" || e.code === "Space") {
    e.preventDefault();
    document.getElementById("btn-rotate").click();
  }
});

window.addEventListener("resize", () => {
  piecesState.forEach((p) => {
    renderPiece(p);
    if (p.placed) snapToBoard(p, p.placed.r, p.placed.c, false);
    else sendHome(p, false);
  });
});

loadLevel(0);
