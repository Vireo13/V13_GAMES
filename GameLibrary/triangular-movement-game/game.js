// game.js — Engine with Immediate Victory Cinematic Zoom Animation

// ── CONSTANTS & CONFIG ──
const MAX_SPEED = 7.8;
const REVERSE_MAX = 2.5;
const ACCEL = 0.30;
const FRICTION = 0.945;
const TURN_SPEED = 0.058;
const GRASS_DRAG = 0.82;

// ── STATE ──
let canvas, ctx, minimapCanvas, minimapCtx;
let loopId = null, started = false, raceStartTime = 0, raceEnded = false;
let players = [];
let keys = {};
let finishRankCount = 0;

// ── CINEMATIC CAMERA STATE ──
let camera = {
  x: 0,
  y: 0,
  zoom: 1.0,
  targetZoom: 1.0,
  targetCar: null,
  isZooming: false
};

let settings = {
  mode: 'single',
  trackIndex: 0,
  p1Color: '#22c1c3',
  p2Color: '#f5a623',
  cpuCount: 3,
  cpuDifficulty: 3,
  lapsToWin: 3
};

// ── DEBUG STATE ──
let debug = {
  active: false,
  showCheckpoints: true,
  showHitboxes: true,
  showPaths: false,
  showProgressScore: true,
  aiSpeedMultiplier: 1.0,
  isPaused: false,
  stepFrame: false
};

// Audio setup
const SFX = {};
['beep','go','finish'].forEach(n => {
  const a = new Audio(`assets/${n}.wav`);
  a.volume = 0.5;
  SFX[n] = a;
});

// ── INITIALIZATION ──
window.addEventListener('DOMContentLoaded', () => {
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');
  minimapCanvas = document.getElementById('minimapCanvas');
  minimapCtx = minimapCanvas.getContext('2d');

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  window.addEventListener('keydown', e => { 
    keys[e.key.toLowerCase()] = true; 
    if (e.key === '`' || e.key === '~') {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
        toggleDebugMenu();
      }
    }
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  setupIntro();
  setupMenuUI();
  setupDebugUI();
});

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// ── INTRO HANDLER ──
function setupIntro() {
  const overlay = document.getElementById('introOverlay');
  const video = document.getElementById('introVideo');
  const hint = document.getElementById('skipHint');
  let skipState = 0;

  if (localStorage.getItem('seenIntro')) {
    overlay.classList.add('hidden');
    return;
  }

  video.play().catch(() => {});
  const skip = () => {
    overlay.classList.add('hidden');
    video.pause();
    localStorage.setItem('seenIntro', 'yes');
    window.removeEventListener('keydown', skip);
  };

  window.addEventListener('keydown', () => {
    if (skipState === 0) { hint.classList.add('show'); skipState = 1; }
    else skip();
  });
  video.onended = skip;
}

// ── MATH HELPER: POINT TO LINE SEGMENT DISTANCE ──
function distToSegment(p, v, w) {
  const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
  if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
}

function extendGateLine(p1, p2, offset = 220) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  return {
    p1: { x: p1.x - ux * offset, y: p1.y - uy * offset },
    p2: { x: p2.x + ux * offset, y: p2.y + uy * offset }
  };
}

// ── CAR CLASS ──
class Car {
  constructor(x, y, color, controls, isCPU = false, difficulty = 3) {
    this.x = x; this.y = y;
    this.color = color;
    this.angle = -Math.PI / 2;
    this.speed = 0;
    this.steer = 0;
    this.width = 18; this.height = 26;
    this.controls = controls || {};
    this.isCPU = isCPU;
    this.difficulty = difficulty;

    this.laps = 0;
    this.currentCheckpoint = 0;
    this.passedHalfwayCheckpoint = false;
    this.bestLap = Infinity;
    this.currentLapStart = 0;
    this.lastCrossTime = 0;
    this.finished = false;
    this.finalRank = 0;
    this.autopilot = false;
    this.onGrass = false;
    this.progressScore = 0;
    this.trail = [];
  }

  updatePlayer(track) {
    if (this.autopilot) {
      this.updateAI(track);
      return;
    }

    const up = keys[this.controls.up];
    const down = keys[this.controls.down];
    const left = keys[this.controls.left];
    const right = keys[this.controls.right];

    if (up) this.speed += ACCEL;
    if (down) this.speed -= ACCEL * 0.6;

    const steerDir = (left ? -1 : 0) + (right ? 1 : 0);
    const speedRatio = Math.min(1, Math.abs(this.speed) / 2.5);
    this.steer += (steerDir * TURN_SPEED * speedRatio - this.steer) * 0.35;
    this.angle += this.steer * (this.speed < 0 ? -1 : 1);

    this.physics(track);
  }

  updateAI(track) {
    const checkpoints = track.checkpoints;
    const targetGate = checkpoints[this.currentCheckpoint];

    const targetX = (targetGate.p1.x + targetGate.p2.x) / 2;
    const targetY = (targetGate.p1.y + targetGate.p2.y) / 2;

    const dx = targetX - this.x;
    const dy = targetY - this.y;

    const targetAngle = Math.atan2(dx, -dy);
    let diff = targetAngle - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const turnRate = 0.04 + this.difficulty * 0.012;
    this.angle += Math.max(-turnRate, Math.min(turnRate, diff));

    const absDiff = Math.abs(diff);
    const cornerSlowdown = Math.max(0.45, 1 - absDiff * 0.7);
    let targetSpeed = (4.0 + this.difficulty * 0.9) * cornerSlowdown * debug.aiSpeedMultiplier;

    if (this.onGrass) {
      targetSpeed = 3.2;
    }

    this.speed += (targetSpeed - this.speed) * 0.15;
    this.physics(track);
  }

  physics(track) {
    const prevX = this.x;
    const prevY = this.y;

    this.onGrass = !this.isOnTrack(track);
    this.speed *= this.onGrass ? GRASS_DRAG : FRICTION;
    this.speed = Math.max(-REVERSE_MAX, Math.min(MAX_SPEED, this.speed));

    this.x += Math.sin(this.angle) * this.speed;
    this.y -= Math.cos(this.angle) * this.speed;

    if (track.centerIslandPath && ctx.isPointInPath(track.centerIslandPath, this.x, this.y)) {
      this.x = prevX;
      this.y = prevY;
      this.speed = -this.speed * 0.4;
    }

    if (Math.abs(this.speed) > 1.5) {
      this.trail.push({ x: this.x, y: this.y, life: 1.0 });
    }
    this.trail.forEach(t => t.life -= 0.05);
    this.trail = this.trail.filter(t => t.life > 0);
  }

  isOnTrack(t) {
    return ctx.isPointInPath(t.outerPath, this.x, this.y) && 
          !ctx.isPointInPath(t.innerPath, this.x, this.y);
  }

  draw(c) {
    this.trail.forEach(t => {
      c.fillStyle = `rgba(245, 166, 35, ${t.life * 0.25})`;
      c.fillRect(t.x - 2, t.y - 2, 4, 4);
    });

    c.save();
    c.translate(this.x, this.y);
    c.rotate(this.angle);

    c.fillStyle = this.color;
    c.beginPath();
    c.moveTo(0, -this.height / 2);
    c.lineTo(-this.width / 2, this.height / 2);
    c.lineTo(this.width / 2, this.height / 2);
    c.closePath();
    c.fill();

    c.fillStyle = '#ffffff';
    c.globalAlpha = 0.4;
    c.beginPath();
    c.moveTo(0, -this.height / 2 + 3);
    c.lineTo(-this.width / 4, this.height / 4);
    c.lineTo(this.width / 4, this.height / 4);
    c.closePath();
    c.fill();

    c.restore();

    if (debug.active) {
      if (debug.showHitboxes) {
        c.save();
        c.strokeStyle = '#00ff00';
        c.lineWidth = 1;
        c.strokeRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
        c.restore();
      }

      if (debug.showProgressScore) {
        c.fillStyle = '#00ffff';
        c.font = '10px monospace';
        c.fillText(`Score: ${this.progressScore.toFixed(2)}`, this.x + 12, this.y - 12);
        c.fillText(`CP: ${this.currentCheckpoint}`, this.x + 12, this.y);
      }
    }
  }
}

// ── TRACK GENERATOR ──
function getTracks() {
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;

  const outer1 = [
    { x: cx - W * 0.38, y: cy - H * 0.35 },
    { x: cx + W * 0.38, y: cy - H * 0.35 },
    { x: cx + W * 0.38, y: cy + H * 0.35 },
    { x: cx - W * 0.38, y: cy + H * 0.35 }
  ];
  const inner1 = [
    { x: cx - W * 0.20, y: cy - H * 0.20 },
    { x: cx + W * 0.20, y: cy - H * 0.20 },
    { x: cx + W * 0.20, y: cy + H * 0.20 },
    { x: cx - W * 0.20, y: cy + H * 0.20 }
  ];

  const centerIsland1 = [
    { x: cx - W * 0.17, y: cy - H * 0.16 },
    { x: cx + W * 0.17, y: cy - H * 0.16 },
    { x: cx + W * 0.17, y: cy + H * 0.16 },
    { x: cx - W * 0.17, y: cy + H * 0.16 }
  ];

  const checkpoints1 = [
    extendGateLine(outer1[0], inner1[0]),
    extendGateLine({ x: cx, y: cy - H * 0.35 }, { x: cx, y: cy - H * 0.20 }),
    extendGateLine(outer1[1], inner1[1]),
    extendGateLine({ x: cx + W * 0.38, y: cy }, { x: cx + W * 0.20, y: cy }),
    extendGateLine(outer1[2], inner1[2]),
    extendGateLine({ x: cx, y: cy + H * 0.35 }, { x: cx, y: cy + H * 0.20 }),
    extendGateLine(outer1[3], inner1[3]),
    extendGateLine({ x: cx - W * 0.38, y: cy }, { x: cx - W * 0.20, y: cy })
  ];

  const outer2 = [
    { x: cx - W * 0.42, y: cy - H * 0.25 },
    { x: cx,            y: cy - H * 0.42 },
    { x: cx + W * 0.42, y: cy - H * 0.25 },
    { x: cx + W * 0.22, y: cy },
    { x: cx + W * 0.42, y: cy + H * 0.25 },
    { x: cx,            y: cy + H * 0.42 },
    { x: cx - W * 0.42, y: cy + H * 0.25 }
  ];
  const inner2 = [
    { x: cx - W * 0.24, y: cy - H * 0.12 },
    { x: cx,            y: cy - H * 0.22 },
    { x: cx + W * 0.24, y: cy - H * 0.12 },
    { x: cx + W * 0.08, y: cy },
    { x: cx + W * 0.24, y: cy + H * 0.12 },
    { x: cx,            y: cy + H * 0.22 },
    { x: cx - W * 0.24, y: cy + H * 0.12 }
  ];

  const centerIsland2 = [
    { x: cx - W * 0.20, y: cy - H * 0.10 },
    { x: cx,            y: cy - H * 0.16 },
    { x: cx + W * 0.05, y: cy - H * 0.05 },
    { x: cx + W * 0.05, y: cy + H * 0.05 },
    { x: cx,            y: cy + H * 0.16 },
    { x: cx - W * 0.20, y: cy + H * 0.10 }
  ];

  const checkpoints2 = [
    extendGateLine(outer2[0], inner2[0]),
    extendGateLine(outer2[1], inner2[1]),
    extendGateLine(outer2[2], inner2[2]),
    extendGateLine(outer2[3], inner2[3]),
    extendGateLine(outer2[4], inner2[4]),
    extendGateLine(outer2[5], inner2[5]),
    extendGateLine(outer2[6], inner2[6])
  ];

  const buildPath = (pts) => {
    const p = new Path2D();
    p.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y);
    p.closePath();
    return p;
  };

  return [
    {
      name: 'Sunny Loop', sub: 'Beginner Track',
      outer: outer1, inner: inner1, checkpoints: checkpoints1,
      outerPath: buildPath(outer1), innerPath: buildPath(inner1),
      centerIslandPath: buildPath(centerIsland1),
      start: { x: cx - W * 0.29, y: cy + 40 },
      finish: { x: cx - W * 0.38, y: cy - 20, w: W * 0.18, h: 24 },
      halfwayCheck: { x: cx + W * 0.20, w: W * 0.18 }
    },
    {
      name: "Devil's Circuit", sub: 'Technical Diamond',
      outer: outer2, inner: inner2, checkpoints: checkpoints2,
      outerPath: buildPath(outer2), innerPath: buildPath(inner2),
      centerIslandPath: buildPath(centerIsland2),
      start: { x: cx - W * 0.33, y: cy + 40 },
      finish: { x: cx - W * 0.42, y: cy - 20, w: W * 0.18, h: 24 },
      halfwayCheck: { x: cx + W * 0.10, w: W * 0.30 }
    }
  ];
}

// ── DEBUG MENU OVERLAY ENGINE ──
function setupDebugUI() {
  const container = document.createElement('div');
  container.id = 'debugOverlay';
  container.style.cssText = `
    position: fixed; top: 15px; right: 15px; width: 280px;
    background: rgba(10, 14, 23, 0.92); border: 2px solid #00ffff;
    border-radius: 8px; color: #00ffff; font-family: monospace;
    font-size: 12px; padding: 12px; z-index: 9999; display: none;
    box-shadow: 0 0 15px rgba(0,255,255,0.3); backdrop-filter: blur(5px);
  `;

  container.innerHTML = `
    <div style="font-weight:bold; font-size:14px; border-bottom:1px solid #00ffff; padding-bottom:6px; margin-bottom:10px; display:flex; justify-content:space-between;">
      <span>🛠️ DEBUG SUITE</span>
      <span style="cursor:pointer;" onclick="toggleDebugMenu()">[X]</span>
    </div>
    
    <div style="display:grid; grid-template-columns: 1fr auto; gap: 6px; align-items:center;">
      <label>Show Checkpoints</label>
      <input type="checkbox" id="dbgCP" ${debug.showCheckpoints ? 'checked' : ''}>

      <label>Show Hitboxes</label>
      <input type="checkbox" id="dbgHB" ${debug.showHitboxes ? 'checked' : ''}>

      <label>Show Path Outlines</label>
      <input type="checkbox" id="dbgPaths" ${debug.showPaths ? 'checked' : ''}>

      <label>Show Telemetry</label>
      <input type="checkbox" id="dbgScore" ${debug.showProgressScore ? 'checked' : ''}>

      <label>AI Speed (<span id="dbgAiVal">${debug.aiSpeedMultiplier.toFixed(1)}</span>x)</label>
      <input type="range" id="dbgAiSpeed" min="0.2" max="2.0" step="0.1" value="${debug.aiSpeedMultiplier}" style="width:70px;">
    </div>

    <div style="border-top:1px dashed #00ffff; margin-top:10px; padding-top:8px; display:flex; flex-direction:column; gap:6px;">
      <button id="dbgTeleport" style="background:#00ffff; color:#000; border:none; padding:4px; font-weight:bold; cursor:pointer;">Teleport P1 near Finish</button>
      <button id="dbgAddLap" style="background:#22c1c3; color:#000; border:none; padding:4px; font-weight:bold; cursor:pointer;">+1 Lap to P1</button>
      <div style="display:flex; gap:6px;">
        <button id="dbgPause" style="flex:1; background:#f5a623; color:#000; border:none; padding:4px; font-weight:bold; cursor:pointer;">Pause Game</button>
        <button id="dbgStep" style="flex:1; background:#ff5c35; color:#000; border:none; padding:4px; font-weight:bold; cursor:pointer;">Step Frame</button>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  document.getElementById('dbgCP').onchange = e => debug.showCheckpoints = e.target.checked;
  document.getElementById('dbgHB').onchange = e => debug.showHitboxes = e.target.checked;
  document.getElementById('dbgPaths').onchange = e => debug.showPaths = e.target.checked;
  document.getElementById('dbgScore').onchange = e => debug.showProgressScore = e.target.checked;

  document.getElementById('dbgAiSpeed').oninput = e => {
    debug.aiSpeedMultiplier = +e.target.value;
    document.getElementById('dbgAiVal').textContent = debug.aiSpeedMultiplier.toFixed(1);
  };

  document.getElementById('dbgTeleport').onclick = () => {
    if (players[0]) {
      const t = getTracks()[settings.trackIndex];
      players[0].x = t.finish.x - 30;
      players[0].y = t.finish.y + 10;
      players[0].speed = 3;
      players[0].passedHalfwayCheckpoint = true;
    }
  };

  document.getElementById('dbgAddLap').onclick = () => {
    if (players[0]) players[0].laps++;
  };

  document.getElementById('dbgPause').onclick = e => {
    debug.isPaused = !debug.isPaused;
    e.target.textContent = debug.isPaused ? 'Resume' : 'Pause Game';
  };

  document.getElementById('dbgStep').onclick = () => {
    debug.stepFrame = true;
  };
}

function toggleDebugMenu() {
  debug.active = !debug.active;
  document.getElementById('debugOverlay').style.display = debug.active ? 'block' : 'none';
}

// ── MENU LOGIC ──
function setupMenuUI() {
  const buildBtn = (lbl, act, parent, active = false) => {
    const b = document.createElement('button');
    b.className = 'menuButton' + (active ? ' active' : '');
    b.textContent = lbl;
    b.onclick = act;
    parent.appendChild(b);
    return b;
  };

  const menuCtrls = document.getElementById('menuControls');
  const menuExtra = document.getElementById('menuExtra');
  const trackSel = document.getElementById('trackSelect');
  const menuAct = document.getElementById('menuActions');

  menuCtrls.innerHTML = ''; menuExtra.innerHTML = ''; trackSel.innerHTML = ''; menuAct.innerHTML = '';

  const m1 = buildBtn('Single Player', () => { settings.mode = 'single'; m1.classList.add('active'); m2.classList.remove('active'); }, menuCtrls, settings.mode === 'single');
  const m2 = buildBtn('2 Player Local', () => { settings.mode = 'local'; m2.classList.add('active'); m1.classList.remove('active'); }, menuCtrls, settings.mode === 'local');

  menuExtra.innerHTML = `
    <div class="menu-select-group"><div class="menu-label">P1 Color</div>
    <select onchange="settings.p1Color=this.value"><option value="#22c1c3">Teal</option><option value="#ff5c35">Coral</option><option value="#f5a623">Amber</option></select></div>
    
    <div class="menu-select-group"><div class="menu-label">CPUs</div>
    <select onchange="settings.cpuCount=+this.value"><option value="1">1</option><option value="3" selected>3</option><option value="5">5</option></select></div>

    <div class="menu-select-group"><div class="menu-label">CPU Skill</div>
    <select onchange="settings.cpuDifficulty=+this.value">
      <option value="1">Easy</option>
      <option value="3" selected>Medium</option>
      <option value="4">Hard</option>
      <option value="5">Insane</option>
    </select></div>

    <div class="menu-select-group"><div class="menu-label">Laps</div>
    <select onchange="settings.lapsToWin=+this.value"><option value="1">1</option><option value="3" selected>3</option><option value="5">5</option></select></div>
  `;

  getTracks().forEach((t, idx) => {
    const b = document.createElement('button');
    b.className = 'menuButton track-btn' + (settings.trackIndex === idx ? ' active' : '');
    b.innerHTML = `<span class="track-btn-name">${t.name}</span><span class="track-btn-sub">${t.sub}</span>`;
    b.onclick = () => {
      settings.trackIndex = idx;
      document.querySelectorAll('.track-btn').forEach(tb => tb.classList.remove('active'));
      b.classList.add('active');
    };
    trackSel.appendChild(b);
  });

  buildBtn('START RACE', () => {
    document.getElementById('menuOverlay').classList.add('hidden');
    startCountdown();
  }, menuAct, true);

  document.getElementById('btnRetry').onclick = () => {
    document.getElementById('raceEndOverlay').classList.add('hidden');
    startCountdown();
  };
  document.getElementById('btnMenu').onclick = () => {
    document.getElementById('raceEndOverlay').classList.add('hidden');
    document.getElementById('menuOverlay').classList.remove('hidden');
  };
}

// ── LEADERBOARD & CHECKPOINT TRACKING ──
function updateCheckpointsAndRankings(track) {
  const numberOfCheckpoints = track.checkpoints.length;

  players.forEach(p => {
    const targetGate = track.checkpoints[p.currentCheckpoint];
    const distToGate = distToSegment({ x: p.x, y: p.y }, targetGate.p1, targetGate.p2);

    if (distToGate < 45) {
      p.currentCheckpoint = (p.currentCheckpoint + 1) % numberOfCheckpoints;
    }

    if (!p.isCPU && Math.abs(p.x - track.halfwayCheck.x) < track.halfwayCheck.w) {
      p.passedHalfwayCheckpoint = true;
    }

    const currentGate = track.checkpoints[p.currentCheckpoint];
    const prevIndex = (p.currentCheckpoint - 1 + numberOfCheckpoints) % numberOfCheckpoints;
    const prevGate = track.checkpoints[prevIndex];

    const currentMid = { x: (currentGate.p1.x + currentGate.p2.x) / 2, y: (currentGate.p1.y + currentGate.p2.y) / 2 };
    const prevMid = { x: (prevGate.p1.x + prevGate.p2.x) / 2, y: (prevGate.p1.y + prevGate.p2.y) / 2 };

    const segmentLength = Math.hypot(currentMid.x - prevMid.x, currentMid.y - prevMid.y) || 1;
    const remainingDistance = Math.hypot(currentMid.x - p.x, currentMid.y - p.y);
    const segmentProgress = Math.max(0, 1 - (remainingDistance / segmentLength));

    p.progressScore = (p.laps * numberOfCheckpoints) + p.currentCheckpoint + segmentProgress;
  });
}

function getSortedPlayers() {
  return [...players].sort((a, b) => {
    if (a.finished && b.finished) return a.finalRank - b.finalRank;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progressScore - a.progressScore;
  });
}

// ── RACE LOOP & DRAWING ──
function initRace() {
  players = [];
  raceEnded = false;
  finishRankCount = 0;
  
  // Reset camera settings
  camera = { x: canvas.width / 2, y: canvas.height / 2, zoom: 1.0, targetZoom: 1.0, targetCar: null, isZooming: false };

  const track = getTracks()[settings.trackIndex];

  const p1 = new Car(track.start.x, track.start.y, settings.p1Color, { up: 'w', down: 's', left: 'a', right: 'd' });
  players.push(p1);

  if (settings.mode === 'local') {
    const p2 = new Car(track.start.x + 20, track.start.y, settings.p2Color, { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' });
    players.push(p2);
  }

  const cpuColors = ['#a78bfa', '#ff7043', '#4caf50', '#f06292', '#3b82f6'];
  for (let i = 0; i < settings.cpuCount; i++) {
    const c = new Car(track.start.x - 25 * (i + 1), track.start.y + (i % 2 === 0 ? 15 : -15), cpuColors[i % cpuColors.length], {}, true, settings.cpuDifficulty);
    players.push(c);
  }
}

function startCountdown() {
  initRace();
  let count = 3;
  const el = document.getElementById('countdown');
  
  const interval = setInterval(() => {
    if (count > 0) {
      el.textContent = count;
      SFX.beep.play().catch(() => {});
      count--;
    } else if (count === 0) {
      el.textContent = 'GO!';
      SFX.go.play().catch(() => {});
      started = true;
      raceStartTime = performance.now();
      players.forEach(p => p.currentLapStart = raceStartTime);
      count--;
    } else {
      el.textContent = '';
      clearInterval(interval);
      if (loopId) cancelAnimationFrame(loopId);
      loopId = requestAnimationFrame(gameLoop);
    }
  }, 900);
}

function checkLaps(p, track, now) {
  if (p.finished) return;

  const finishLine = track.finish;
  const readyToLap = p.isCPU ? (p.currentCheckpoint >= Math.floor(track.checkpoints.length / 2)) : p.passedHalfwayCheckpoint;

  if (readyToLap && p.x > finishLine.x && p.x < finishLine.x + finishLine.w && p.y > finishLine.y && p.y < finishLine.y + finishLine.h) {
    if (now - p.lastCrossTime > 3000) {
      const lapTime = (now - p.currentLapStart) / 1000;
      if (lapTime < p.bestLap) p.bestLap = lapTime;
      p.laps++;
      p.passedHalfwayCheckpoint = false;
      p.lastCrossTime = now;
      p.currentLapStart = now;
      SFX.finish.play().catch(() => {});

      if (p.laps >= settings.lapsToWin) {
        p.finished = true;
        finishRankCount++;
        p.finalRank = finishRankCount;
        p.autopilot = true;

        // Trigger Cinematic Victory Zoom on first winner across finish line
        if (!raceEnded) {
          raceEnded = true;
          camera.isZooming = true;
          camera.targetZoom = 2.2; // Zoom factor
          camera.targetCar = p;

          setTimeout(() => triggerFinishOverlay(p), 2000);
        }
      }
    }
  }
}

function triggerFinishOverlay(winner) {
  const playerRank = players[0].finalRank || (getSortedPlayers().indexOf(players[0]) + 1);

  document.getElementById('raceEndTitle').textContent = playerRank === 1 ? '1ST PLACE!' : `${playerRank}TH PLACE`;
  document.getElementById('raceEndStats').innerHTML = `
    Best Lap: <strong>${players[0].bestLap === Infinity ? '--' : players[0].bestLap.toFixed(2) + 's'}</strong><br>
    Winner: <strong style="color:${winner.color}">${winner.isCPU ? 'CPU' : 'PLAYER'}</strong>
  `;
  document.getElementById('raceEndOverlay').classList.remove('hidden');
}

function drawTrack(t) {
  ctx.fillStyle = '#22180e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#181b20';
  ctx.fill(t.outerPath);

  ctx.fillStyle = '#22180e';
  ctx.fill(t.innerPath);

  if (t.centerIslandPath) {
    ctx.fillStyle = '#0a0d12';
    ctx.fill(t.centerIslandPath);
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.stroke(t.centerIslandPath);
  }

  ctx.strokeStyle = 'rgba(245, 166, 35, 0.5)';
  ctx.lineWidth = 4;
  ctx.stroke(t.outerPath);
  ctx.stroke(t.innerPath);

  const finishLine = t.finish;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(finishLine.x, finishLine.y, finishLine.w, finishLine.h);
  ctx.fillStyle = '#000000';
  for (let i = 0; i < finishLine.w; i += 12) {
    ctx.fillRect(finishLine.x + i, finishLine.y, 6, finishLine.h / 2);
    ctx.fillRect(finishLine.x + i + 6, finishLine.y + finishLine.h / 2, 6, finishLine.h / 2);
  }

  if (debug.active) {
    if (debug.showCheckpoints) {
      t.checkpoints.forEach((cp, idx) => {
        ctx.beginPath();
        ctx.moveTo(cp.p1.x, cp.p1.y);
        ctx.lineTo(cp.p2.x, cp.p2.y);
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        const midX = (cp.p1.x + cp.p2.x) / 2;
        const midY = (cp.p1.y + cp.p2.y) / 2;

        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`GATE ${idx}`, midX - 18, midY - 6);
      });

      ctx.fillStyle = 'rgba(255, 0, 255, 0.3)';
      ctx.fillRect(t.halfwayCheck.x - t.halfwayCheck.w, 0, t.halfwayCheck.w * 2, canvas.height);
      ctx.fillStyle = '#ff00ff';
      ctx.fillText('HALFWAY LINE', t.halfwayCheck.x - 30, 30);
    }

    if (debug.showPaths) {
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 1;
      t.outer.forEach(pt => ctx.strokeRect(pt.x - 4, pt.y - 4, 8, 8));
      ctx.strokeStyle = '#0000ff';
      t.inner.forEach(pt => ctx.strokeRect(pt.x - 4, pt.y - 4, 8, 8));
    }
  }
}

function updateHUD(track, now) {
  const p1 = players[0];
  const elapsed = ((now - raceStartTime) / 1000).toFixed(2);
  
  document.getElementById('hudTime').textContent = `${elapsed}s`;
  document.getElementById('hudLap').textContent = `LAP ${Math.min(settings.lapsToWin, p1.laps + 1)} / ${settings.lapsToWin}`;
  document.getElementById('hudBest').textContent = `BEST: ${p1.bestLap === Infinity ? '--' : p1.bestLap.toFixed(2) + 's'}`;
  
  const sorted = getSortedPlayers();
  const pos = sorted.indexOf(p1) + 1;
  const suffix = ['ST', 'ND', 'RD', 'TH', 'TH', 'TH'][pos - 1] || 'TH';
  document.getElementById('hudPos').textContent = `${pos}${suffix}`;

  const speedKmh = Math.round(Math.abs(p1.speed) * 24);
  document.getElementById('speedVal').textContent = speedKmh;
  document.getElementById('speedFill').style.width = `${(Math.abs(p1.speed) / MAX_SPEED) * 100}%`;

  document.getElementById('grassIndicator').style.display = p1.onGrass ? 'block' : 'none';
  
  const lbRows = document.getElementById('lbRows');
  lbRows.innerHTML = '';
  sorted.forEach((p, idx) => {
    const isP1 = p === players[0];
    const isP2 = p === players[1] && settings.mode === 'local';
    const label = isP1 ? 'P1' : isP2 ? 'P2' : `CPU ${idx}`;

    lbRows.innerHTML += `
      <div class="lb-row ${!p.isCPU ? 'lb-you' : ''}">
        <div class="lb-dot" style="background:${p.color}"></div>
        <span class="lb-name">${label}</span>
        <span class="lb-laps">L${p.laps}</span>
      </div>`;
  });
}

function renderMinimap(track) {
  minimapCtx.fillStyle = '#0d0a07';
  minimapCtx.fillRect(0, 0, 160, 110);

  const sx = 160 / canvas.width, sy = 110 / canvas.height;
  
  minimapCtx.save();
  minimapCtx.scale(sx, sy);
  minimapCtx.fillStyle = '#222730';
  minimapCtx.fill(track.outerPath);
  minimapCtx.fillStyle = '#0d0a07';
  minimapCtx.fill(track.innerPath);
  minimapCtx.restore();

  players.forEach(p => {
    minimapCtx.fillStyle = p.color;
    minimapCtx.fillRect(p.x * sx - 2, p.y * sy - 2, 4, 4);
  });
}

function gameLoop(timestamp) {
  const track = getTracks()[settings.trackIndex];

  if (!debug.isPaused || debug.stepFrame) {
    debug.stepFrame = false;

    // Update Cinematic Zoom & Camera Focusing
    if (camera.isZooming && camera.targetCar) {
      camera.zoom += (camera.targetZoom - camera.zoom) * 0.05;
      camera.x += (camera.targetCar.x - camera.x) * 0.08;
      camera.y += (camera.targetCar.y - camera.y) * 0.08;
    } else {
      camera.x = canvas.width / 2;
      camera.y = canvas.height / 2;
    }

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Camera Transform for Zoom effect
    if (camera.zoom !== 1.0) {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale(camera.zoom, camera.zoom);
      ctx.translate(-camera.x, -camera.y);
    }

    drawTrack(track);

    updateCheckpointsAndRankings(track);

    players.forEach(p => {
      if (p.isCPU || p.autopilot) p.updateAI(track);
      else p.updatePlayer(track);

      checkLaps(p, track, timestamp);
      p.draw(ctx);
    });

    ctx.restore();

    renderMinimap(track);
    updateHUD(track, timestamp);
  }

  loopId = requestAnimationFrame(gameLoop);
}