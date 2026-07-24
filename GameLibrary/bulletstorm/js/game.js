// js/game.js — core gameplay logic with pause menu + secret level unlock
// Full rewrite: frame-synced warnings (no setTimeout), robust pause/resume,
// animation frame tracking, and clean timing.

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Keep canvas sized to viewport
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// game state
let player = { x: canvas.width / 2, y: canvas.height / 2, r: 10, speed: 5 };
let bullets = [];   // { x, y, r, vx, vy }
let warnings = [];  // { x, y, vx, vy, start, duration, spawned }
let keys = {};
let gameRunning = false;
let paused = false;

// timing
let timeStart = 0;
let totalPausedTime = 0;
let pauseStart = 0;

// frame tracking
let animationFrame = null;

// --------------------- Input ---------------------
document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === "Escape" && gameRunning) {
    if (!paused) showPauseScreen();
    else resumeGame();
  }
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

// --------------------- Player ---------------------
function movePlayer() {
  if (keys["ArrowUp"]    || keys["w"]) player.y -= player.speed;
  if (keys["ArrowDown"]  || keys["s"]) player.y += player.speed;
  if (keys["ArrowLeft"]  || keys["a"]) player.x -= player.speed;
  if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;
  player.x = Math.max(player.r, Math.min(canvas.width  - player.r, player.x));
  player.y = Math.max(player.r, Math.min(canvas.height - player.r, player.y));
}

function drawPlayer() {
  // soft outer glow
  const glow = ctx.createRadialGradient(player.x, player.y, 0, player.x, player.y, player.r * 3);
  glow.addColorStop(0,   "rgba(34,193,195,0.10)");
  glow.addColorStop(1,   "rgba(34,193,195,0)");
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r * 3, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  // core sphere
  const core = ctx.createRadialGradient(
    player.x - player.r * 0.3, player.y - player.r * 0.3, player.r * 0.1,
    player.x, player.y, player.r
  );
  core.addColorStop(0,   "#ffffff");
  core.addColorStop(0.6, "#e8f8f8");
  core.addColorStop(1,   "#9dd8da");
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();

  // rim light
  ctx.strokeStyle = "rgba(34,193,195,0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

// --------------------- Warnings & Bullets ---------------------
function spawnWarning(x, y, vx, vy, duration = 800) {
  warnings.push({ x, y, vx, vy, start: performance.now(), duration, spawned: false });
}

function updateEntities() {
  if (paused) return;
  const now = performance.now();

  for (const w of warnings) {
    if (!w.spawned) {
      const elapsed = now - w.start - totalPausedTime;
      if (elapsed >= w.duration) {
        bullets.push({ x: w.x, y: w.y, r: 5, vx: w.vx, vy: w.vy });
        w.spawned = true;
      }
    }
  }
  warnings = warnings.filter(w => !w.spawned);

  for (const b of bullets) {
    b.x += b.vx;
    b.y += b.vy;
  }
  bullets = bullets.filter(
    b => b.x > -50 && b.x < canvas.width + 50 && b.y > -50 && b.y < canvas.height + 50
  );
}

function drawWarnings() {
  const now = performance.now();
  warnings.forEach(w => {
    const elapsed = now - w.start - totalPausedTime;
    const life    = Math.max(0, Math.min(elapsed / w.duration, 1));
    const alpha   = Math.max(0, Math.sin(life * Math.PI) * 0.85 + 0.15);

    // gradient line: yellow origin fading to transparent
    const len = 1400;
    const ex  = w.x + w.vx * len;
    const ey  = w.y + w.vy * len;
    const lineGrad = ctx.createLinearGradient(w.x, w.y, ex, ey);
    lineGrad.addColorStop(0,   `rgba(255,220,50,${alpha})`);
    lineGrad.addColorStop(0.3, `rgba(255,160,20,${alpha * 0.6})`);
    lineGrad.addColorStop(1,   `rgba(255,100,0,0)`);

    ctx.strokeStyle = lineGrad;
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // small bright dot at origin
    ctx.beginPath();
    ctx.arc(w.x, w.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,220,50,${alpha})`;
    ctx.fill();
  });
}

function drawBullets() {
  bullets.forEach(b => {
    // glow halo
    const halo = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.8);
    halo.addColorStop(0,   "rgba(255,60,60,0.35)");
    halo.addColorStop(1,   "rgba(255,60,60,0)");
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 2.8, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    // core
    const core = ctx.createRadialGradient(
      b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1,
      b.x, b.y, b.r
    );
    core.addColorStop(0,   "#ffaaaa");
    core.addColorStop(0.5, "#ff3030");
    core.addColorStop(1,   "#aa0000");
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = core;
    ctx.fill();
  });
}

// --------------------- Collision ---------------------
function checkCollision() {
  for (const b of bullets) {
    const dx = b.x - player.x;
    const dy = b.y - player.y;
    if (Math.sqrt(dx * dx + dy * dy) < b.r + player.r) {
      endLevel(false);
      return;
    }
  }
}

// --------------------- Timer ---------------------
function getElapsedTime() {
  if (paused) return (pauseStart - timeStart - totalPausedTime) / 1000;
  return (performance.now() - timeStart - totalPausedTime) / 1000;
}

function drawTimer() {
  const elapsed = getElapsedTime();
  const minutes = Math.floor(elapsed / 60);
  const seconds = Math.floor(elapsed % 60);
  const ms      = Math.floor((elapsed * 100) % 100);
  const text    = `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}.${String(ms).padStart(2,"0")}`;

  ctx.font = "bold 18px 'Space Mono', monospace";

  // subtle backing pill
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(8,13,20,0.55)";
  roundRect(ctx, 12, 12, tw + 20, 30, 6);
  ctx.fill();

  // text
  ctx.fillStyle = "#22c1c3";
  ctx.fillText(text, 22, 33);
}

// helper: rounded rect path
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// --------------------- Background ---------------------
// Subtle scrolling grid — drawn once per frame before everything else
let bgOffset = 0;
function drawBackground() {
  // deep base
  ctx.fillStyle = "#080d14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // scrolling grid
  bgOffset = (bgOffset + 0.3) % 40;
  ctx.strokeStyle = "rgba(34,193,195,0.04)";
  ctx.lineWidth = 1;
  for (let x = (bgOffset % 40); x < canvas.width + 40; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = (bgOffset % 40); y < canvas.height + 40; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  // radial centre glow
  const centerGlow = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, 0,
    canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.55
  );
  centerGlow.addColorStop(0,   "rgba(34,193,195,0.04)");
  centerGlow.addColorStop(1,   "rgba(34,193,195,0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// --------------------- Patterns ---------------------
function spawnPattern() {
  const t    = getElapsedTime();
  let diff   = levels[currentLevel].difficulty + t / 30;
  let mult   = currentLevel === 5 ? 2.5 : 1;
  const type = Math.floor(Math.random() * 3);

  if (type === 0) {
    const y = Math.random() * canvas.height;
    const x = Math.random() * canvas.width;
    spawnWarning(x, 0,             0,              3 * diff * mult);
    spawnWarning(x, canvas.height, 0,             -3 * diff * mult);
    spawnWarning(0, y,             3 * diff * mult, 0);
    spawnWarning(canvas.width, y, -3 * diff * mult, 0);
  } else if (type === 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const count = currentLevel === 5 ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      spawnWarning(x, y, Math.cos(a) * 2 * diff * mult, Math.sin(a) * 2 * diff * mult);
    }
  } else {
    const ox = Math.random() * canvas.width;
    const oy = Math.random() * canvas.height * 0.5;
    const angle = Math.atan2(player.y - oy, player.x - ox);
    const sm    = currentLevel === 5 ? 3.5 : 3;
    spawnWarning(ox, oy,
      Math.cos(angle) * 3 * diff * sm * mult / 2,
      Math.sin(angle) * 3 * diff * sm * mult / 2
    );
  }
}

// --------------------- Reset ---------------------
function resetGame() {
  bullets = [];
  warnings = [];
  player.x = canvas.width / 2;
  player.y = canvas.height / 2;
  timeStart = performance.now();
  totalPausedTime = 0;
  pauseStart = 0;
  bgOffset = 0;
}

// --------------------- Main loop ---------------------
function loop() {
  if (!gameRunning || paused) {
    animationFrame = null;
    return;
  }

  drawBackground();

  const baseChance    = 0.015 * levels[currentLevel].difficulty;
  const level6Mult    = currentLevel === 5 ? 2.5 : 1;
  if (Math.random() < baseChance * level6Mult) spawnPattern();

  movePlayer();
  updateEntities();
  drawWarnings();
  drawPlayer();
  drawBullets();
  drawTimer();
  checkCollision();

  const elapsed = getElapsedTime();
  if (elapsed >= levels[currentLevel].duration) {
    if (currentLevel === 4 && !localStorage.getItem("level6_unlocked")) {
      startLevel5Cutscene();
      return;
    } else {
      endLevel(true);
      return;
    }
  }

  animationFrame = requestAnimationFrame(loop);
}

// --------------------- Pause UI ---------------------
function showPauseScreen() {
  if (paused) return;
  paused = true;
  pauseStart = performance.now();

  // clear popupBox children after scanline, rebuild with V13 style
  while (popupBox.children.length > 1) popupBox.removeChild(popupBox.lastChild);

  const title = document.createElement("div");
  title.textContent = "PAUSED";
  title.style.cssText = "font-family:'Syne',sans-serif;font-size:1.6rem;font-weight:800;background:linear-gradient(135deg,#fff 30%,#22c1c3);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;";
  popupBox.appendChild(title);

  const btnRow = document.createElement("div");
  btnRow.style.cssText = "display:flex;justify-content:center;gap:10px;flex-wrap:wrap;";
  popupBox.appendChild(btnRow);

  const resumeBtn = makeV13Btn("▶ RESUME");
  resumeBtn.onclick = resumeGame;
  btnRow.appendChild(resumeBtn);

  const lvlBtn = makeV13Btn("← LEVEL SELECT", true);
  lvlBtn.onclick = () => {
    totalPausedTime += performance.now() - pauseStart;
    paused = false;
    gameRunning = false;
    hidePauseScreen();
    canvas.style.display = "none";
    menu.style.display = "flex";
    showLevelSelect();
  };
  btnRow.appendChild(lvlBtn);

  popup.style.display = "flex";

  if (typeof bgMusic !== "undefined" && bgMusic && !bgMusic.paused) {
    try { bgMusic.pause(); } catch (e) {}
  }
}

function resumeGame() {
  if (!paused) return;
  paused = false;
  const pausedDuration = performance.now() - pauseStart;
  for (const w of warnings) w.start += pausedDuration;
  hidePauseScreen();

  if (typeof bgMusic !== "undefined" && bgMusic) {
    try { if (bgMusic.paused) bgMusic.play().catch(() => {}); } catch (e) {}
  }

  if (gameRunning && !animationFrame) {
    animationFrame = requestAnimationFrame(loop);
  }
}

function hidePauseScreen() {
  if (typeof popup !== "undefined") popup.style.display = "none";
}