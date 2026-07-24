// ---------- Canvas Renderer, Physics & Navigation Engine ----------

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let isGameActive = false;
let isPaused = false;
let isGameOver = false;
let isGodMode = false;
let bullets = [];
let player = { x: 0, y: 0, r: 4, speed: 320 };
let keys = {};
let activePlayLevel = null;

let levelAudio = new Audio();
let isAudioPlaying = false;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// ── KEYBOARD NAVIGATION & CONTROLS ──
window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (e.key === 'Escape') {
    handleEscapeNavigation();
  }

  if (key === 'g' && isGameActive && !isPaused && !isGameOver) {
    isGodMode = !isGodMode;
    document.getElementById('godTag').innerText = `GODMODE: ${isGodMode ? 'ON' : 'OFF'}`;
  }
});

window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function handleEscapeNavigation() {
  const levelBrowser = document.getElementById('levelBrowser');

  if (isGameOver) return;

  if (isGameActive) {
    togglePause();
  } else if (isEditorMode) {
    exitEditor();
  } else if (levelBrowser.style.display === 'flex') {
    closeLevelBrowser();
  }
}

// ── AUDIO CONTROLLER ──
function playLevelMusic(levelObj) {
  stopLevelMusic();
  if (!levelObj || !levelObj.song || !levelObj.song.file) return;

  levelAudio.src = levelObj.song.file;
  const startOffset = levelObj.song.offset || 0.0;
  levelAudio.currentTime = startOffset;

  levelAudio.play().then(() => {
    isAudioPlaying = true;
  }).catch(err => {
    console.log("Audio autoplay prevented or missing audio file:", err);
  });
}

function stopLevelMusic() {
  if (levelAudio) {
    levelAudio.pause();
    levelAudio.currentTime = 0;
    isAudioPlaying = false;
  }
}

function pauseLevelMusic() {
  if (levelAudio && isAudioPlaying) {
    levelAudio.pause();
  }
}

function resumeLevelMusic() {
  if (levelAudio && (isGameActive || isPlayingTest) && !isPaused) {
    levelAudio.play().catch(() => {});
  }
}

// Canvas click listener with UI Click Guard
canvas.addEventListener('click', e => {
  if (!isEditorMode || isPlayingTest) return;

  // Prevent placing spawner if clicking UI overlays or panels
  if (e.target.closest('.panel-container') || e.target.closest('.overlay-screen')) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  let found = -1;
  levelData.spawners.forEach((s, i) => {
    if (Math.hypot(s.x - clickX, s.y - clickY) < 20) found = i;
  });

  if (found !== -1) {
    selectedSpawnerIndex = found;
  } else {
    levelData.spawners.push({
      x: clickX, 
      y: clickY,
      type: 'polygon', 
      sides: 8, 
      angle: 0, 
      speed: 5,
      fireMode: 'rate', 
      fireValue: 0.2, 
      lastFired: 0, 
      totalFired: 0,
      showTrajectory: true,
      lineLeadTime: 0.5,
      lineHoldTime: 0.5
    });
    selectedSpawnerIndex = levelData.spawners.length - 1;
  }
  syncSpawnerPanel();
});

function processSpawners(dt) {
  const currentSpawners = (isGameActive && activePlayLevel) ? activePlayLevel.spawners : levelData.spawners;
  
  currentSpawners.forEach(s => {
    s.lastFired = (s.lastFired || 0) + dt;

    let shouldFire = false;
    if (s.fireMode === 'rate' && s.lastFired >= s.fireValue) {
      shouldFire = true;
      s.lastFired = 0;
    } else if (s.fireMode === 'burst' && (s.totalFired || 0) < s.fireValue && s.lastFired >= 0.1) {
      shouldFire = true;
      s.lastFired = 0;
      s.totalFired = (s.totalFired || 0) + 1;
    }

    if (shouldFire) {
      let rad = s.angle * (Math.PI / 180);

      if (s.type === 'polygon') {
        const sides = s.sides || 8;
        for (let i = 0; i < sides; i++) {
          let sideAngle = rad + (i * (Math.PI * 2 / sides));
          bullets.push({
            x: s.x, y: s.y,
            vx: Math.cos(sideAngle) * s.speed * 60,
            vy: Math.sin(sideAngle) * s.speed * 60,
            r: 5, color: '#ff2a5f'
          });
        }
      } else if (s.type === 'single') {
        bullets.push({
          x: s.x, y: s.y,
          vx: Math.cos(rad) * s.speed * 60,
          vy: Math.sin(rad) * s.speed * 60,
          r: 5, color: '#ffaa00'
        });
      }
    }
  });
}

function renderTrajectoryPreviews() {
  const activeSpawners = (isGameActive && activePlayLevel) ? activePlayLevel.spawners : levelData.spawners;

  activeSpawners.forEach(s => {
    if (s.showTrajectory === false) return;

    const leadTime = s.lineLeadTime || 0.5;
    const holdTime = s.lineHoldTime || 0.5;
    const timeUntilFire = (s.fireValue || 0.2) - (s.lastFired || 0);

    if (timeUntilFire <= leadTime || (s.totalFired > 0 && timeUntilFire <= (leadTime + holdTime))) {
      let rad = s.angle * (Math.PI / 180);
      let angles = [];

      if (s.type === 'polygon') {
        const sides = s.sides || 8;
        for (let i = 0; i < sides; i++) {
          angles.push(rad + (i * (Math.PI * 2 / sides)));
        }
      } else {
        angles.push(rad);
      }

      ctx.save();
      angles.forEach(a => {
        const rayLength = 1200;
        const targetX = s.x + Math.cos(a) * rayLength;
        const targetY = s.y + Math.sin(a) * rayLength;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(targetX, targetY);
        ctx.strokeStyle = 'rgba(255, 42, 95, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
      });
      ctx.restore();
    }
  });
}

function gameLoop(now) {
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.1) dt = 0.1;

  if ((isGameActive && !isPaused && !isGameOver) || isPlayingTest) {
    currentTime += dt;
    const duration = (isGameActive && activePlayLevel) ? activePlayLevel.duration : levelData.duration;
    
    document.getElementById('timelineScrubber').value = currentTime;
    document.getElementById('timelineTime').innerText = `${currentTime.toFixed(1)}s / ${duration.toFixed(1)}s`;
    document.getElementById('timeTag').innerText = `TIME: ${currentTime.toFixed(1)}s`;

    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup']) dy -= 1;
    if (keys['s'] || keys['arrowdown']) dy += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1;
    if (keys['d'] || keys['arrowright']) dx += 1;

    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
    let moveSpeed = keys['shift'] ? player.speed * 0.45 : player.speed;
    player.x = Math.max(10, Math.min(canvas.width - 10, player.x + dx * moveSpeed * dt));
    player.y = Math.max(10, Math.min(canvas.height - 10, player.y + dy * moveSpeed * dt));

    processSpawners(dt);
  }

  // Draw Background
  ctx.fillStyle = '#0c0406';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Render warning laser trajectory lines
  renderTrajectoryPreviews();

  // Draw Spawners in Editor
  if (isEditorMode && !isPlayingTest) {
    levelData.spawners.forEach((s, idx) => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = (idx === selectedSpawnerIndex) ? '#ff2a5f' : 'rgba(255, 42, 95, 0.2)';
      ctx.strokeStyle = '#ff2a5f';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    });
  }

  // Update & Draw Bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    if ((isGameActive && !isPaused && !isGameOver) || isPlayingTest) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();

    // Collision Detection
    if (isGameActive && !isGodMode && !isGameOver && !isPaused) {
      if (Math.hypot(player.x - b.x, player.y - b.y) < player.r + b.r - 2) {
        triggerGameOver();
        return;
      }
    }

    if (b.x < -20 || b.x > canvas.width + 20 || b.y < -20 || b.y > canvas.height + 20) {
      bullets.splice(i, 1);
    }
  }

  // Draw Player
  if (isGameActive || isPlayingTest) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff2a5f';
    ctx.stroke();
  }

  requestAnimationFrame(gameLoop);
}

// ── OVERLAY & PAUSE CONTROLS ──
function togglePause() {
  if (!isGameActive || isGameOver) return;
  isPaused = !isPaused;
  const pauseOverlay = document.getElementById('pauseOverlay');
  
  if (isPaused) {
    pauseLevelMusic();
    document.getElementById('pauseStats').innerText = `Time Elapsed: ${currentTime.toFixed(1)}s`;
    pauseOverlay.style.display = 'flex';
  } else {
    resumeLevelMusic();
    pauseOverlay.style.display = 'none';
  }
}

function triggerGameOver() {
  isGameOver = true;
  stopLevelMusic();
  document.getElementById('deathStats').innerText = `Survived: ${currentTime.toFixed(1)}s`;
  document.getElementById('gameOverOverlay').style.display = 'flex';
}

function restartLevel() {
  document.getElementById('pauseOverlay').style.display = 'none';
  document.getElementById('gameOverOverlay').style.display = 'none';
  isGameOver = false;
  isPaused = false;
  bullets = [];
  currentTime = 0;
  player.x = canvas.width / 2;
  player.y = canvas.height * 0.8;
  
  if (activePlayLevel) {
    activePlayLevel.spawners.forEach(s => { s.lastFired = 0; s.totalFired = 0; });
    playLevelMusic(activePlayLevel);
  }
}

function exitToMainMenu() {
  stopLevelMusic();
  document.getElementById('pauseOverlay').style.display = 'none';
  document.getElementById('gameOverOverlay').style.display = 'none';
  isGameOver = false;
  isPaused = false;
  isGameActive = false;
  closeLevelBrowser();
}

// ── LEVEL BROWSER & CREATED LEVELS FETCH ──
function openLevelBrowser() {
  document.getElementById('menu').style.display = 'none';
  document.getElementById('levelBrowser').style.display = 'flex';
  switchBrowserTab('official');
}

function closeLevelBrowser() {
  stopLevelMusic();
  document.getElementById('levelBrowser').style.display = 'none';
  document.getElementById('menu').style.display = 'flex';
  canvas.style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  isGameActive = false;
  isPaused = false;
  isGameOver = false;
}

async function switchBrowserTab(tab) {
  const container = document.getElementById('levelContainer');
  container.innerHTML = '<p style="color: var(--muted); padding: 10px;">Loading levels...</p>';

  const officialTabBtn = document.getElementById('officialTabBtn');
  const createdTabBtn = document.getElementById('createdTabBtn');

  if (tab === 'official') {
    officialTabBtn.className = "v13-btn";
    createdTabBtn.className = "v13-btn secondary";

    const officialFiles = ['level1.json', 'level2.json', 'level3.json'];
    const loadedLevels = [];

    for (let file of officialFiles) {
      try {
        const res = await fetch(`levels/official/${file}`);
        if (res.ok) {
          const json = await res.json();
          loadedLevels.push(json);
        }
      } catch (err) {}
    }
    renderLevelCards(loadedLevels);

  } else {
    officialTabBtn.className = "v13-btn secondary";
    createdTabBtn.className = "v13-btn";

    const loadedLevels = [];

    // Load created levels from LocalStorage
    const localSaved = JSON.parse(localStorage.getItem('bulletstorm_created_levels') || '{}');
    Object.values(localSaved).forEach(lvl => {
      loadedLevels.push(lvl);
    });

    renderLevelCards(loadedLevels);
  }
}

function renderLevelCards(levels) {
  const container = document.getElementById('levelContainer');
  container.innerHTML = '';

  if (levels.length === 0) {
    container.innerHTML = '<div class="no-levels-msg">No levels found. Create one in the Level Editor!</div>';
    return;
  }

  levels.forEach(lvl => {
    const card = document.createElement('div');
    card.className = 'level-card';
    card.innerHTML = `
      <div class="level-info">
        <h4>${lvl.name || 'Unnamed'}</h4>
        <span>BY: ${lvl.author || 'Unknown'}</span>
      </div>
      <button class="v13-btn">PLAY</button>
    `;
    card.onclick = () => startPlayLevel(lvl);
    container.appendChild(card);
  });
}

function startPlayLevel(lvl) {
  activePlayLevel = JSON.parse(JSON.stringify(lvl));
  document.getElementById('levelBrowser').style.display = 'none';
  canvas.style.display = 'block';
  document.getElementById('hud').style.display = 'flex';
  isGameActive = true;
  isPaused = false;
  isGameOver = false;
  isEditorMode = false;
  bullets = [];
  currentTime = 0;
  player.x = canvas.width / 2;
  player.y = canvas.height * 0.8;

  playLevelMusic(activePlayLevel);
}

function openEditor() {
  document.getElementById('menu').style.display = 'none';
  canvas.style.display = 'block';
  document.getElementById('leftEditorPanel').style.display = 'flex';
  document.getElementById('rightEditorPanel').style.display = 'flex';
  document.getElementById('timelinePanel').style.display = 'flex';
  
  if (!levelData.name) {
    levelData.name = generateNextUnnamedName();
  }
  document.getElementById('levelName').value = levelData.name;

  isEditorMode = true;
  isGameActive = false;
  isPlayingTest = false;
  syncSpawnerPanel();
}

function exitEditor() {
  stopLevelMusic();
  isEditorMode = false;
  isPlayingTest = false;
  document.getElementById('leftEditorPanel').style.display = 'none';
  document.getElementById('rightEditorPanel').style.display = 'none';
  document.getElementById('timelinePanel').style.display = 'none';
  canvas.style.display = 'none';
  document.getElementById('menu').style.display = 'flex';
}

function toggleEditorPlay() {
  isPlayingTest = !isPlayingTest;
  document.getElementById('playTestBtn').innerText = isPlayingTest ? "PAUSE TEST" : "TEST PLAY";
  if (isPlayingTest) {
    player.x = canvas.width / 2;
    player.y = canvas.height * 0.8;
    playLevelMusic(levelData);
  } else {
    stopLevelMusic();
  }
}

requestAnimationFrame(gameLoop);