// js/menu.js — menu and level select logic with secret level unlock + audio

// at the bottom of levels.js or top of menu.js
const preloadAudio = new Audio();
preloadAudio.src = levels[6].track;
preloadAudio.preload = "auto";

const menu = document.getElementById("menu");
let pendingLevelIndex = null;
let firstTimeLevel6 = !localStorage.getItem("attemptedLevel6");
const SOUND_SESSION_KEY = "bulletstorm_sound_shown";
const SECRET_LEVEL_KEY = "level6_unlocked_popup_shown";

document.addEventListener("click", () => {
  bgMusic.src = levels[6].track;
  bgMusic.volume = 0;
  bgMusic.play().then(() => {
    bgMusic.pause();
    bgMusic.currentTime = 0;
    bgMusic.volume = 1;
  }).catch(() => {});
}, { once: true });

// ── popup UI ──
const popup = document.createElement("div");
Object.assign(popup.style, {
  position:       "fixed",
  inset:          "0",
  display:        "none",
  alignItems:     "center",
  justifyContent: "center",
  background:     "rgba(4,8,14,0.88)",
  backdropFilter: "blur(6px)",
  zIndex:         "9999",
});
document.body.appendChild(popup);

const popupBox = document.createElement("div");
Object.assign(popupBox.style, {
  background:   "#0c1520",
  border:       "1px solid rgba(34,193,195,0.25)",
  borderRadius: "12px",
  padding:      "28px 32px",
  textAlign:    "center",
  maxWidth:     "380px",
  width:        "90%",
  boxShadow:    "0 0 0 1px rgba(34,193,195,0.05), 0 20px 60px rgba(0,0,0,0.7)",
  fontFamily:   "'Space Mono', monospace",
  color:        "#ddeef2",
  display:      "flex",
  flexDirection:"column",
  gap:          "18px",
});
popup.appendChild(popupBox);

// scan-line accent at top of box
const popupScanline = document.createElement("div");
Object.assign(popupScanline.style, {
  height:     "2px",
  background: "linear-gradient(90deg, transparent, #22c1c3, transparent)",
  borderRadius: "2px",
  marginBottom: "-8px",
});
popupBox.appendChild(popupScanline);

function makeV13Btn(text, secondary = false) {
  const btn = document.createElement("button");
  btn.textContent = text;
  Object.assign(btn.style, {
    background:   secondary ? "transparent" : "#22c1c3",
    color:        secondary ? "#22c1c3"     : "#021a1b",
    border:       secondary ? "1px solid rgba(34,193,195,0.35)" : "none",
    padding:      "8px 20px",
    borderRadius: "7px",
    fontFamily:   "'Space Mono', monospace",
    fontWeight:   "700",
    fontSize:     "0.8rem",
    letterSpacing:"0.05em",
    cursor:       "pointer",
    transition:   "background 0.15s, transform 0.1s",
  });
  btn.onmouseenter = () => {
    btn.style.background = secondary ? "rgba(34,193,195,0.08)" : "#2de0e2";
    btn.style.transform = "scale(1.04)";
  };
  btn.onmouseleave = () => {
    btn.style.background = secondary ? "transparent" : "#22c1c3";
    btn.style.transform = "scale(1)";
  };
  return btn;
}

function showPopup(htmlMessage, buttons = []) {
  // clear everything after the scanline
  while (popupBox.children.length > 1) popupBox.removeChild(popupBox.lastChild);

  const msg = document.createElement("div");
  msg.innerHTML = htmlMessage;
  msg.style.fontSize = "0.82rem";
  msg.style.lineHeight = "1.7";
  msg.style.color = "#ddeef2";
  popupBox.appendChild(msg);

  const btnRow = document.createElement("div");
  Object.assign(btnRow.style, {
    display:        "flex",
    justifyContent: "center",
    gap:            "10px",
    flexWrap:       "wrap",
  });
  popupBox.appendChild(btnRow);

  buttons.forEach((b, i) => {
    const btn = makeV13Btn(b.text, i > 0);
    btn.onclick = () => {
      popup.style.display = "none";
      if (b.onClick) b.onClick();
    };
    btnRow.appendChild(btn);
  });

  popup.style.display = "flex";
}

function returnToLevelSelectFromPause() {
  paused = false;
  gameRunning = false;
  hidePauseScreen();
  canvas.style.display = "none";
  showLevelSelect();
}

function onLevelComplete(levelIndex) {
  if (levelIndex === 5) {
    localStorage.setItem("level7_unlocked", "1");
  }
}

// ── Level select ──
function showLevelSelect() {
  menu.style.display = "flex";

  menu.innerHTML = `
    <h1>BulletStorm</h1>
    <p class="lead">// select a level to play</p>
    <div id="levelButtons"></div>
    <button id="unlockAllBtn" style="
      margin-top:4px;
      background:transparent;
      border:1px solid rgba(34,193,195,0.15);
      color:var(--muted,#6b7e8a);
      padding:5px 14px;
      border-radius:6px;
      font-family:'Space Mono',monospace;
      font-size:0.7rem;
      cursor:pointer;
      transition:border-color 0.15s,color 0.15s;
    ">unlock all levels (debug)</button>
  `;

  document.getElementById("unlockAllBtn").onclick = function() {
    localStorage.setItem("unlockedLevel", String(levels.length));
    localStorage.setItem("level6_unlocked", "1");
    localStorage.setItem("level7_unlocked", "1");
    showLevelSelect();
  };
  document.getElementById("unlockAllBtn").onmouseenter = function() {
    this.style.borderColor = "rgba(34,193,195,0.35)";
    this.style.color = "#ddeef2";
  };
  document.getElementById("unlockAllBtn").onmouseleave = function() {
    this.style.borderColor = "rgba(34,193,195,0.15)";
    this.style.color = "var(--muted,#6b7e8a)";
  };

  const container = document.getElementById("levelButtons");

  const level6Unlocked = localStorage.getItem("level6_unlocked") === "1";
  const level7Unlocked = localStorage.getItem("level7_unlocked") === "1";
  const unlockedLevel  = parseInt(localStorage.getItem("unlockedLevel") || "0");

  levels.forEach((lvl, i) => {
    if (i === 5 && !level6Unlocked) return;
    if (i === 6 && !level7Unlocked) return;

    const btn = document.createElement("button");
    btn.textContent = lvl.name;

    if (i < 5 && i > unlockedLevel) {
      btn.textContent += " (locked)";
      btn.disabled = true;
    }

    if (i !== 5) {
      btn.onclick = () => {
        pendingLevelIndex = i;
        startLevelWithSoundReminder();
      };
    }

    container.appendChild(btn);
  });

  // Level 6 scary confirmation
  if (level6Unlocked) {
    const allBtns = container.querySelectorAll("button");
    // level 6 is at index 5 in the levels array; find its button by name
    allBtns.forEach(b => {
      if (b.textContent === levels[5].name) b.onclick = attemptLevel6;
    });
  }

  // Secret level popup once
  if (level6Unlocked && localStorage.getItem(SECRET_LEVEL_KEY) === "0") {
    showPopup("A secret level has been unlocked.", [
      { text: "OK", onClick: () => localStorage.setItem(SECRET_LEVEL_KEY, "1") }
    ]);
  }
}

function attemptLevel6() {
  if (!firstTimeLevel6) {
    pendingLevelIndex = 5;
    startLevelWithSoundReminder();
    return;
  }

  showPopup("This level is <strong>extremely difficult</strong>. Are you sure you want to continue?", [
    {
      text: "Yes",
      onClick: () => {
        showPopup("You really sure about this? Even the creator couldn't beat this level.", [
          {
            text: "Yes",
            onClick: () => {
              while (popupBox.children.length > 1) popupBox.removeChild(popupBox.lastChild);
              const msg = document.createElement("div");
              msg.style.fontSize = "0.85rem";
              msg.style.fontFamily = "'Space Mono', monospace";
              msg.style.color = "#ddeef2";
              msg.textContent = "You asked for this.";
              popupBox.appendChild(msg);
              popup.style.display = "flex";

              firstTimeLevel6 = false;
              localStorage.setItem("attemptedLevel6", "1");
              setTimeout(() => {
                popup.style.display = "none";
                pendingLevelIndex = 5;
                startLevelWithSoundReminder();
              }, 3000);
            }
          },
          { text: "No", onClick: () => showLevelSelect() }
        ]);
      }
    },
    { text: "No", onClick: () => showLevelSelect() }
  ]);

  firstTimeLevel6 = false;
  localStorage.setItem("attemptedLevel6", "1");
}

// ── Sound reminder ──
function startLevelWithSoundReminder() {
  if (!sessionStorage.getItem(SOUND_SESSION_KEY)) {
    showPopup("For the best experience, playing with audio is highly recommended.", [
      {
        text: "OK",
        onClick: () => {
          sessionStorage.setItem(SOUND_SESSION_KEY, "1");
          startLevelConfirmed();
        }
      }
    ]);
  } else {
    startLevelConfirmed();
  }
}

// ── Start level confirmed ──
function startLevelConfirmed() {
  if (pendingLevelIndex === null) return;
  currentLevel = pendingLevelIndex;
  pendingLevelIndex = null;
  resetGame();
  menu.style.display = "none";
  canvas.style.display = "block";
  gameRunning = true;

  try { bgMusic.loop = false; } catch (e) {}
  playMusic(levels[currentLevel].track, () => {
    loop();
  });
}

// ── Start button ──
const startBtn = document.getElementById("startBtn");
if (startBtn) {
  startBtn.onclick = () => showLevelSelect();
}