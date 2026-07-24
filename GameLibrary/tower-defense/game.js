// V13 Tower Defense - Enhanced Canvas Engine

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const tooltip = document.getElementById("tooltip");
const selectedInfo = document.getElementById("selectedInfo");
const towerActions = document.getElementById("towerActions");
const targetPriorityGroup = document.getElementById("targetPriorityGroup");
const upgradeBtn = document.getElementById("upgradeBtn");
const sellBtn = document.getElementById("sellBtn");
const startWaveBtn = document.getElementById("startWaveBtn");

let gold = 120;
let lives = 20;
let wave = 1;
let waveActive = false;
let gameOver = false;

let enemies = [];
let towers = [];
let bullets = [];
let spawnQueue = [];
let floatTexts = [];
let particles = [];
let spawnTimer = 0;

let mouse = { x: 0, y: 0 };
let selectedTowerType = null;
let activeSpell = null;
let placing = false;
let selectedTower = null;

const uiGold = document.getElementById("gold");
const uiLives = document.getElementById("lives");
const uiWave = document.getElementById("wave");

// Path definition
const PATH = [
  { x: 40, y: 300 },
  { x: 280, y: 300 },
  { x: 280, y: 100 },
  { x: 700, y: 100 },
  { x: 700, y: 460 },
  { x: 880, y: 460 }
];

// Extended Tower Types
const TOWERS = {
  basic:  { name: "Basic", cost: 50, range: 110, fireRate: 35, damage: 10, color: "#38bdf8", type: "single" },
  sniper: { name: "Sniper", cost: 100, range: 240, fireRate: 85, damage: 45, color: "#facc15", type: "single" },
  cannon: { name: "Cannon", cost: 150, range: 130, fireRate: 90, damage: 40, color: "#f87171", type: "splash", splashRadius: 60 },
  frost:  { name: "Frost", cost: 120, range: 100, fireRate: 40, damage: 3, color: "#60a5fa", type: "frost", slowFactor: 0.5 },
  tesla:  { name: "Tesla", cost: 180, range: 120, fireRate: 60, damage: 25, color: "#c084fc", type: "chain", maxChains: 3 }
};

// Enemy types
const ENEMIES = {
  grunt:  { hp: 30, speed: 1.0, reward: 10, color: "#ef4444" },
  fast:   { hp: 18, speed: 1.7, reward: 12, color: "#fb923c" },
  tank:   { hp: 90, speed: 0.55, reward: 25, color: "#4ade80" },
  flyer:  { hp: 22, speed: 2.0, reward: 20, color: "#38bdf8" },
  heavy:  { hp: 180, speed: 0.45, reward: 50, color: "#a16207" },
  boss:   { hp: 500, speed: 0.35, reward: 150, color: "#dc2626" }
};

function pointDist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }

function updateUI() {
  uiGold.textContent = gold;
  uiLives.textContent = lives;
  uiWave.textContent = wave;
  startWaveBtn.disabled = waveActive || gameOver;
}

function addFloatingText(text, x, y, color = "#fff") {
  floatTexts.push({ text, x, y, alpha: 1.0, color });
}

function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: Math.random() * 3 + 1,
      alpha: 1.0,
      color
    });
  }
}

function scheduleWave(w) {
  spawnQueue = [];
  let total = 6 + Math.floor(w * 1.5);
  let delayGap = Math.max(45 - Math.floor(w * 1.5), 15);

  for (let i = 0; i < total; i++) {
    let type = "grunt";
    if (i % 3 === 0 && w >= 2) type = "fast";
    if (i % 6 === 0 && w >= 3) type = "tank";
    if (i % 8 === 0 && w >= 5) type = "heavy";
    if (w % 5 === 0 && i === total - 1) type = "boss";

    spawnQueue.push({ type, delay: delayGap });
  }
}

class Enemy {
  constructor(type) {
    this.type = type;
    const proto = ENEMIES[type];
    const hpScale = 1 + Math.pow(wave, 1.15) * 0.09;
    
    this.maxHp = Math.floor(proto.hp * hpScale);
    this.hp = this.maxHp;
    this.baseSpeed = proto.speed * (1 + wave * 0.01);
    this.speed = this.baseSpeed;
    this.reward = Math.floor(proto.reward * (1 + wave * 0.05));
    this.color = proto.color;

    this.pathIndex = 0;
    this.x = PATH[0].x;
    this.y = PATH[0].y;
    this.alive = true;
    this.slowTimer = 0;
  }

  update() {
    if (this.slowTimer > 0) {
      this.slowTimer--;
      if (this.slowTimer <= 0) this.speed = this.baseSpeed;
    }

    const target = PATH[this.pathIndex + 1];
    if (!target) {
      this.alive = false;
      lives--;
      addFloatingText("-1 Life", this.x, this.y, "#ef4444");
      spawnParticles(this.x, this.y, "#ef4444", 12);
      updateUI();
      if (lives <= 0) triggerGameOver();
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < this.speed) {
      this.x = target.x;
      this.y = target.y;
      this.pathIndex++;
    } else {
      this.x += (dx / dist) * this.speed;
      this.y += (dy / dist) * this.speed;
    }
  }

  applySlow(factor, duration) {
    this.speed = this.baseSpeed * factor;
    this.slowTimer = duration;
  }

  draw() {
    const radius = this.type === "boss" ? 18 : 12;

    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.slowTimer > 0 ? "#60a5fa" : this.color;

    ctx.fillStyle = this.slowTimer > 0 ? "#60a5fa" : this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // HP Bar
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(this.x - 14, this.y - radius - 8, 28, 4);

    const hpRatio = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = hpRatio > 0.4 ? "#22c55e" : "#ef4444";
    ctx.fillRect(this.x - 14, this.y - radius - 8, 28 * hpRatio, 4);
  }
}

class Tower {
  constructor(x, y, typeKey) {
    this.x = x;
    this.y = y;
    this.typeKey = typeKey;
    const proto = TOWERS[typeKey];
    this.name = proto.name;
    this.level = 1;
    this.range = proto.range;
    this.fireRate = proto.fireRate;
    this.damage = proto.damage;
    this.color = proto.color;
    this.type = proto.type;
    this.splashRadius = proto.splashRadius || 0;
    this.slowFactor = proto.slowFactor || 0;
    this.maxChains = proto.maxChains || 0;
    this.cooldown = 0;
    this.priority = "first";
  }

  getNextStats() {
    return {
      damage: Math.round(this.damage * 1.35),
      range: Math.round(this.range * 1.12),
      fireRate: Math.max(10, Math.round(this.fireRate * 0.9))
    };
  }

  getTarget() {
    let candidates = enemies.filter(e => e.alive && pointDist(this.x, this.y, e.x, e.y) <= this.range);
    if (candidates.length === 0) return null;

    if (this.priority === "first") {
      candidates.sort((a, b) => {
        // Prevent out-of-bounds check if enemy is at the final destination
        const aNext = PATH[a.pathIndex + 1] || PATH[a.pathIndex];
        const bNext = PATH[b.pathIndex + 1] || PATH[b.pathIndex];

        // Higher pathIndex = further along
        // Subtracting pointDist means closer to the next waypoint = higher score
        const aScore = a.pathIndex * 10000 - pointDist(a.x, a.y, aNext.x, aNext.y);
        const bScore = b.pathIndex * 10000 - pointDist(b.x, b.y, bNext.x, bNext.y);

        return bScore - aScore; // Descending order (highest score first)
      });
    } else if (this.priority === "strongest") {
      candidates.sort((a, b) => b.hp - a.hp);
    } else if (this.priority === "weakest") {
      candidates.sort((a, b) => a.hp - b.hp);
    } else if (this.priority === "closest") {
      candidates.sort((a, b) => pointDist(this.x, this.y, a.x, a.y) - pointDist(this.x, this.y, b.x, b.y));
    }

    return candidates[0];
  }

  update() {
    if (this.cooldown > 0) {
      this.cooldown--;
      return;
    }

    const target = this.getTarget();
    if (target) {
      bullets.push(new Bullet(this, target));
      this.cooldown = this.fireRate;
    }
  }

  draw(highlight = false) {
    ctx.save();
    
    // Outer Aura / Base Glow
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
    ctx.fill();

    // Inner Core
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
    ctx.fill();

    // Tower Silhouette Details
    if (this.type === "splash") {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 11, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.type === "frost") {
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    if (this.level > 1) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText("L" + this.level, this.x - 7, this.y + 26);
    }

    if (highlight) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

class Bullet {
  constructor(tower, target) {
    this.tower = tower;
    this.x = tower.x;
    this.y = tower.y;
    this.target = target;
    this.dmg = tower.damage;
    this.speed = 9;
    this.alive = true;
  }

  update() {
    if (!this.target.alive) {
      this.alive = false;
      return;
    }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const d = Math.hypot(dx, dy);

    // Trail particles
    if (Math.random() < 0.6) {
      particles.push({
        x: this.x, y: this.y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: 2,
        alpha: 0.6,
        color: this.tower.color
      });
    }

    if (d < this.speed) {
      this.hitTarget();
      this.alive = false;
    } else {
      this.x += (dx / d) * this.speed;
      this.y += (dy / d) * this.speed;
    }
  }

  hitTarget() {
    spawnParticles(this.x, this.y, this.tower.color, 6);

    if (this.tower.type === "splash") {
      for (const e of enemies) {
        if (e.alive && pointDist(this.x, this.y, e.x, e.y) <= this.tower.splashRadius) {
          e.hp -= this.dmg;
          addFloatingText(`-${this.dmg}`, e.x, e.y, "#f87171");
          if (e.hp <= 0) this.killEnemy(e);
        }
      }
    } else if (this.tower.type === "frost") {
      this.target.hp -= this.dmg;
      this.target.applySlow(this.tower.slowFactor, 120);
      addFloatingText(`-${this.dmg} ❄️`, this.target.x, this.target.y, "#60a5fa");
      if (this.target.hp <= 0) this.killEnemy(this.target);
    } else if (this.tower.type === "chain") {
      let chained = [this.target];
      this.target.hp -= this.dmg;
      addFloatingText(`-${this.dmg}`, this.target.x, this.target.y, "#c084fc");
      if (this.target.hp <= 0) this.killEnemy(this.target);

      let lastTarget = this.target;
      for (let c = 1; c < this.tower.maxChains; c++) {
        let next = enemies.find(e => e.alive && !chained.includes(e) && pointDist(lastTarget.x, lastTarget.y, e.x, e.y) <= 100);
        if (next) {
          chained.push(next);
          next.hp -= Math.round(this.dmg * 0.7);
          addFloatingText(`-${Math.round(this.dmg * 0.7)}`, next.x, next.y, "#c084fc");
          if (next.hp <= 0) this.killEnemy(next);
          lastTarget = next;
        }
      }
    } else {
      this.target.hp -= this.dmg;
      addFloatingText(`-${this.dmg}`, this.target.x, this.target.y, "#facc15");
      if (this.target.hp <= 0) this.killEnemy(this.target);
    }
  }

  killEnemy(e) {
    if (!e.alive) return;
    e.alive = false;
    gold += e.reward;
    addFloatingText(`+${e.reward}G`, e.x, e.y - 10, "#4ade80");
    spawnParticles(e.x, e.y, "#4ade80", 10);
    updateUI();
  }

  draw() {
    ctx.save();
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.tower.color;
    ctx.fillStyle = this.tower.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Spells
function castMeteor(x, y) {
  if (gold < 75) { flashMessage("Need 75G for Meteor!"); return; }
  gold -= 75;
  updateUI();

  spawnParticles(x, y, "#ef4444", 25);

  for (const e of enemies) {
    if (e.alive && pointDist(x, y, e.x, e.y) <= 120) {
      e.hp -= 120;
      addFloatingText("-120 💥", e.x, e.y, "#ef4444");
      if (e.hp <= 0) {
        e.alive = false;
        gold += e.reward;
      }
    }
  }
  activeSpell = null;
  document.getElementById("spellMeteor").classList.remove("selected");
}

function castFreeze() {
  if (gold < 50) { flashMessage("Need 50G for Freeze!"); return; }
  gold -= 50;
  updateUI();

  for (const e of enemies) {
    if (e.alive) {
      e.applySlow(0.2, 200);
      addFloatingText("FROZEN! ❄️", e.x, e.y, "#38bdf8");
      spawnParticles(e.x, e.y, "#38bdf8", 6);
    }
  }
}

function getUpgradeCost(t) { return Math.floor((TOWERS[t.typeKey].cost * 0.65) * t.level); }
function getSellValue(t) { return Math.floor((TOWERS[t.typeKey].cost * 0.5) * t.level); }

function renderTowerStats(t) {
  const next = t.getNextStats();
  const upCost = getUpgradeCost(t);
  const sellVal = getSellValue(t);

  selectedInfo.innerHTML = `
    <strong>${t.name} Tower</strong> (Lvl ${t.level})
    <table class="stat-preview-table">
      <tr><td class="stat-name">Damage:</td><td class="stat-val">${t.damage}</td><td class="stat-next">➔ ${next.damage}</td></tr>
      <tr><td class="stat-name">Range:</td><td class="stat-val">${t.range}</td><td class="stat-next">➔ ${next.range}</td></tr>
      <tr><td class="stat-name">Fire Rate:</td><td class="stat-val">${(60/t.fireRate).toFixed(1)}/s</td><td class="stat-next">➔ ${(60/next.fireRate).toFixed(1)}/s</td></tr>
    </table>
    <div style="margin-top:8px; font-size: 0.8rem; color: var(--text-muted);">
      Upgrade: <strong style="color:#4ade80">${upCost}G</strong> | Sell: <strong style="color:#f87171">${sellVal}G</strong>
    </div>
  `;

  targetPriorityGroup.style.display = "flex";
  towerActions.style.display = "flex";

  document.querySelectorAll(".target-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === t.priority);
  });
}

function clearSelection() {
  selectedTower = null;
  selectedTowerType = null;
  activeSpell = null;
  placing = false;
  targetPriorityGroup.style.display = "none";
  towerActions.style.display = "none";
  selectedInfo.innerHTML = "Select a tower or build platform";
  document.querySelectorAll(".tower-btn, .spell-btn").forEach(b => b.classList.remove("selected"));
}

function flashMessage(msg) {
  selectedInfo.innerHTML = `<span style="color:#ef4444; font-weight: bold;">${msg}</span>`;
}

function triggerGameOver() {
  gameOver = true;
  waveActive = false;
  updateUI();
}

// Controls & Event Listeners
canvas.addEventListener("mousemove", (ev) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ev.clientX - rect.left;
  mouse.y = ev.clientY - rect.top;
  tooltip.style.display = "none";

  for (const e of enemies) {
    if (e.alive && pointDist(mouse.x, mouse.y, e.x, e.y) <= 14) {
      tooltip.style.left = (ev.pageX + 12) + "px";
      tooltip.style.top = (ev.pageY + 12) + "px";
      tooltip.innerHTML = `<strong>${e.type.toUpperCase()}</strong><br>HP: ${e.hp} / ${e.maxHp}`;
      tooltip.style.display = "block";
      return;
    }
  }
});

canvas.addEventListener("click", () => {
  if (gameOver) return;

  if (activeSpell === "meteor") {
    castMeteor(mouse.x, mouse.y);
    return;
  }

  if (selectedTowerType) {
    const cost = TOWERS[selectedTowerType].cost;
    if (gold < cost) { flashMessage("Not enough gold!"); return; }

    towers.push(new Tower(mouse.x, mouse.y, selectedTowerType));
    gold -= cost;
    updateUI();
    clearSelection();
    return;
  }

  for (const t of towers) {
    if (pointDist(mouse.x, mouse.y, t.x, t.y) <= 18) {
      selectedTower = t;
      renderTowerStats(t);
      return;
    }
  }

  clearSelection();
});

document.querySelectorAll(".tower-btn").forEach(b => {
  b.addEventListener("click", () => {
    const type = b.getAttribute("data-type");
    if (gold < TOWERS[type].cost) { flashMessage("Not enough gold!"); return; }
    clearSelection();
    selectedTowerType = type;
    placing = true;
    b.classList.add("selected");
    selectedInfo.innerHTML = `Placing <strong>${TOWERS[type].name}</strong> Tower.<br>Click map to build.`;
  });
});

document.querySelectorAll(".target-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!selectedTower) return;
    selectedTower.priority = btn.dataset.mode;
    renderTowerStats(selectedTower);
  });
});

document.getElementById("spellMeteor").addEventListener("click", function() {
  clearSelection();
  activeSpell = "meteor";
  this.classList.add("selected");
  selectedInfo.innerHTML = "Click map to target <strong>Meteor Strike</strong>!";
});

document.getElementById("spellFreeze").addEventListener("click", () => {
  castFreeze();
});

upgradeBtn.addEventListener("click", () => {
  if (!selectedTower) return;
  const cost = getUpgradeCost(selectedTower);
  if (gold < cost) { flashMessage("Not enough gold!"); return; }

  gold -= cost;
  selectedTower.level++;
  const next = selectedTower.getNextStats();
  selectedTower.damage = next.damage;
  selectedTower.range = next.range;
  selectedTower.fireRate = next.fireRate;

  updateUI();
  renderTowerStats(selectedTower);
});

sellBtn.addEventListener("click", () => {
  if (!selectedTower) return;
  gold += getSellValue(selectedTower);
  towers = towers.filter(t => t !== selectedTower);
  clearSelection();
  updateUI();
});

startWaveBtn.addEventListener("click", () => {
  if (waveActive || gameOver) return;
  waveActive = true;
  scheduleWave(wave);
  updateUI();
});

function drawPath() {
  // Outer Road Shadow
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 38;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for (let p = 1; p < PATH.length; p++) ctx.lineTo(PATH[p].x, PATH[p].y);
  ctx.stroke();

  // Inner Track
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for (let p = 1; p < PATH.length; p++) ctx.lineTo(PATH[p].x, PATH[p].y);
  ctx.stroke();

  // Waypoints glowing nodes
  for (const pt of PATH) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawPath();

  for (const t of towers) t.draw(selectedTower === t);
  for (const b of bullets) b.draw();
  for (const e of enemies) e.draw();

  // Draw Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 0.03;
    if (p.alpha <= 0) particles.splice(i, 1);
  }

  // Floating text
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const ft = floatTexts[i];
    ctx.fillStyle = ft.color;
    ctx.font = "bold 12px sans-serif";
    ctx.globalAlpha = ft.alpha;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1.0;
    ft.y -= 0.6;
    ft.alpha -= 0.025;
    if (ft.alpha <= 0) floatTexts.splice(i, 1);
  }

  // Placement previews
  if (selectedTowerType && placing) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, TOWERS[selectedTowerType].range, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (activeSpell === "meteor") {
    ctx.strokeStyle = "rgba(239, 68, 68, 0.6)";
    ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 38px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px sans-serif";
    ctx.fillText(`You survived ${wave - 1} waves`, canvas.width / 2, canvas.height / 2 + 15);
    ctx.textAlign = "left";
  }
}

function tick() {
  if (!gameOver) {
    if (waveActive && spawnQueue.length > 0) {
      spawnTimer--;
      if (spawnTimer <= 0) {
        const item = spawnQueue.shift();
        enemies.push(new Enemy(item.type));
        spawnTimer = item.delay;
      }
    }

    for (const e of enemies) if (e.alive) e.update();
    for (const t of towers) t.update();
    for (const b of bullets) if (b.alive) b.update();

    enemies = enemies.filter(e => e.alive);
    bullets = bullets.filter(b => b.alive);

    if (waveActive && spawnQueue.length === 0 && enemies.length === 0) {
      waveActive = false;
      wave++;
      gold += 60;
      updateUI();
    }
  }

  draw();
  requestAnimationFrame(tick);
}

function init() {
  updateUI();
  tick();
}

init();