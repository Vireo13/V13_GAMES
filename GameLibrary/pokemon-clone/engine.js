// ---------- Full Remastered Pocket Monsters Engine ----------

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 16;
const VIEWPORT_COLS = 10;
const VIEWPORT_ROWS = 9;

function resizeDisplay() {
  const scale = Math.min((window.innerWidth * 0.9) / 160, (window.innerHeight * 0.6) / 144);
  canvas.style.width = `${Math.floor(160 * scale)}px`;
  canvas.style.height = `${Math.floor(144 * scale)}px`;
}
window.addEventListener('resize', resizeDisplay);
resizeDisplay();

// ── TITLE ART IMAGE LOADER ──
const mewtwoImg = new Image();
mewtwoImg.src = 'assets/mewtwo.png';

// ── WORLD MAPS ──
// Overworld Grid (24x20)
// 0: Grass, 1: TallGrass, 2: Path, 3: Tree, 4: Water, 6: PC TopL, 7: PC TopR, 8: PC BotL, 9: PC Door
const overworldMap = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,0,0,0,0,0,3,1,1,1,1,1,3,0,0,0,0,0,0,0,0,0,0,3],
  [3,0,2,2,2,0,3,1,1,1,1,1,3,0,2,2,2,2,2,2,2,0,0,3],
  [3,0,2,0,2,0,3,3,3,0,0,3,3,0,2,6,7,0,0,0,2,0,0,3],
  [3,0,2,0,2,0,0,0,0,0,0,0,0,0,2,8,9,0,0,0,2,0,0,3],
  [3,0,2,2,2,2,2,2,2,2,2,2,2,2,2,0,0,0,0,0,2,0,0,3],
  [3,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,2,0,0,3],
  [3,3,3,3,3,0,1,1,1,1,0,0,2,0,1,1,1,1,0,0,2,0,0,3],
  [3,4,4,4,3,0,1,1,1,1,0,0,2,2,2,2,2,2,2,2,2,0,0,3],
  [3,4,4,4,3,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,3],
  [3,4,4,4,3,0,0,0,0,0,0,3,3,0,2,2,2,2,2,2,2,2,0,3],
  [3,3,3,3,3,0,2,2,2,2,2,3,3,0,2,0,0,0,0,0,0,2,0,3],
  [3,0,0,0,0,0,2,0,0,0,2,2,2,2,2,0,1,1,1,0,0,2,0,3],
  [3,0,1,1,1,0,2,0,1,0,0,0,0,0,0,0,1,1,1,0,0,2,0,3],
  [3,0,1,1,1,0,2,0,1,1,1,1,1,1,0,0,1,1,1,0,0,2,0,3],
  [3,0,0,0,0,0,2,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,0,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,0,3],
  [3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3],
  [3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3],
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]
];

// Interior Pokémon Center Grid (10x8)
// 3: Wall, 5: FloorTile, 10: Carpet, 11: Counter, 12: PC Station
const centerInteriorMap = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3,12,11,11,11, 3,11,11,11, 3],
  [3, 5, 5, 5, 5, 5, 5, 5, 5, 3],
  [3, 5, 5,10,10,10,10, 5, 5, 3],
  [3, 5, 5,10,10,10,10, 5, 5, 3],
  [3, 5, 5,10,10,10,10, 5, 5, 3],
  [3, 5, 5,10,10,10,10, 5, 5, 3],
  [3, 3, 3, 3,10,10, 3, 3, 3, 3]
];

let activeMap = overworldMap;
let activeCols = 24;
let activeRows = 20;
let isInterior = false;

// ── GAME STATES ──
const GameState = {
  TITLE: 0, INTRO_NAME: 1, INTRO_STARTER: 2, EXPLORE: 3, 
  PAUSE_MENU: 4, PARTY_VIEW: 5, BAG_VIEW: 6, PC_BOX_VIEW: 7, SHOP_VIEW: 8,
  BATTLE_TRANSITION: 9, BATTLE: 10, DIALOGUE: 11
};
let currentState = GameState.TITLE;

// Player & Storage
const player = {
  name: 'RED',
  gridX: 2, gridY: 2,
  pixelX: 2 * TILE_SIZE, pixelY: 2 * TILE_SIZE,
  dir: 'down',
  isMoving: false,
  animFrame: 0,
  moveSpeed: 1.5,
  stepsSinceEncounter: 0,
  party: [],
  pcBox: [],
  bag: [ { id: 1, qty: 5 }, { id: 2, qty: 3 } ],
  money: 2000
};

// NPCs & Trainers
const npcs = [
  { x: 8, y: 3, sprite: PixelArt.trainerBoy, name: 'TRAINER JOEY', isTrainer: true, defeated: false, party: [ createPokemonInstance(1, 4) ] }
];

// Input Keys & Debounce Delay Engine
const keys = {};
let keyLock = false;
let keyCooldownTimer = 0;

function consumeInput() {
  keyLock = true;
  keyCooldownTimer = Date.now() + 180;
}

function canInput() {
  return !keyLock && Date.now() > keyCooldownTimer;
}

window.addEventListener('keydown', e => {
  keys[e.key] = true;
});
window.addEventListener('keyup', e => { 
  keys[e.key] = false; 
  keyLock = false; 
});

const bindBtn = (id, keyName) => {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('touchstart', (e) => { e.preventDefault(); keys[keyName] = true; });
  btn.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; keyLock = false; });
  btn.addEventListener('mousedown', () => { keys[keyName] = true; });
  btn.addEventListener('mouseup', () => { keys[keyName] = false; keyLock = false; });
};

bindBtn('btnUp', 'ArrowUp'); bindBtn('btnDown', 'ArrowDown');
bindBtn('btnLeft', 'ArrowLeft'); bindBtn('btnRight', 'ArrowRight');
bindBtn('btnA', 'z'); bindBtn('btnB', 'x');
bindBtn('btnStart', 'Enter'); bindBtn('btnSelect', 'Shift');

// ── SAVE & LOAD ENGINE ──
function saveGame() {
  localStorage.setItem('pkmn_save_data', JSON.stringify({
    name: player.name, gridX: player.gridX, gridY: player.gridY,
    party: player.party, pcBox: player.pcBox, bag: player.bag, money: player.money
  }));
}

function loadGame() {
  const d = localStorage.getItem('pkmn_save_data');
  if (d) {
    const p = JSON.parse(d);
    player.name = p.name; player.gridX = p.gridX; player.gridY = p.gridY;
    player.pixelX = p.gridX * TILE_SIZE; player.pixelY = p.gridY * TILE_SIZE;
    player.party = p.party; player.pcBox = p.pcBox; player.bag = p.bag; player.money = p.money;
    currentState = GameState.EXPLORE;
  }
}

// ── SOLID COLLISION ENGINE ──
function isSolid(gx, gy) {
  if (gx < 0 || gx >= activeCols || gy < 0 || gy >= activeRows) return true;
  const tile = activeMap[gy][gx];
  return tile === 3 || tile === 4 || tile === 6 || tile === 7 || tile === 8 || tile === 11 || tile === 12;
}

function checkTileEvents() {
  const tile = activeMap[player.gridY][player.gridX];

  if (!isInterior && tile === 9) {
    isInterior = true;
    activeMap = centerInteriorMap;
    activeCols = 10; activeRows = 8;
    player.gridX = 4; player.gridY = 6;
    player.pixelX = 4 * TILE_SIZE; player.pixelY = 6 * TILE_SIZE;
    return;
  }

  if (isInterior && player.gridY === 7) {
    isInterior = false;
    activeMap = overworldMap;
    activeCols = 24; activeRows = 20;
    player.gridX = 16; player.gridY = 5;
    player.pixelX = 16 * TILE_SIZE; player.pixelY = 5 * TILE_SIZE;
    return;
  }

  if (tile === 1) {
    player.stepsSinceEncounter++;
    const chance = Math.min(0.05 + (player.stepsSinceEncounter * 0.04), 0.35);
    if (Math.random() < chance) {
      player.stepsSinceEncounter = 0;
      triggerWildBattle();
    }
  }
}

let dialogueLines = [];
let dialogueIdx = 0;
function startDialogue(lines) {
  dialogueLines = lines;
  dialogueIdx = 0;
  currentState = GameState.DIALOGUE;
  consumeInput();
}

// ── TITLE & PAUSE LOGIC ──
let titleOption = 0;

function updateTitle() {
  if (!canInput()) return;
  if (keys['ArrowUp'] || keys['w']) { titleOption = 0; consumeInput(); }
  if (keys['ArrowDown'] || keys['s']) { titleOption = 1; consumeInput(); }

  if (keys['z'] || keys['Enter']) {
    consumeInput();
    if (titleOption === 0) currentState = GameState.INTRO_NAME;
    else loadGame();
  }
}

let pauseIndex = 0;
const pauseOptions = ['PARTY', 'BAG', 'PC BOX', 'SAVE', 'EXIT'];

function updatePauseMenu() {
  if (!canInput()) return;
  if (keys['ArrowUp'] || keys['w']) { pauseIndex = Math.max(0, pauseIndex - 1); consumeInput(); }
  if (keys['ArrowDown'] || keys['s']) { pauseIndex = Math.min(pauseOptions.length - 1, pauseIndex + 1); consumeInput(); }
  if (keys['x']) { currentState = GameState.EXPLORE; consumeInput(); }

  if (keys['z'] || keys['Enter']) {
    consumeInput();
    const opt = pauseOptions[pauseIndex];
    if (opt === 'PARTY') currentState = GameState.PARTY_VIEW;
    else if (opt === 'BAG') currentState = GameState.BAG_VIEW;
    else if (opt === 'PC BOX') currentState = GameState.PC_BOX_VIEW;
    else if (opt === 'SAVE') { saveGame(); startDialogue(["Game progress saved!"]); }
    else if (opt === 'EXIT') currentState = GameState.EXPLORE;
  }
}

function updatePlayer() {
  if (keys['Enter'] && canInput()) { consumeInput(); currentState = GameState.PAUSE_MENU; return; }

  if (player.isMoving) {
    const targetX = player.gridX * TILE_SIZE;
    const targetY = player.gridY * TILE_SIZE;

    if (player.pixelX < targetX) player.pixelX = Math.min(player.pixelX + player.moveSpeed, targetX);
    if (player.pixelX > targetX) player.pixelX = Math.max(player.pixelX - player.moveSpeed, targetX);
    if (player.pixelY < targetY) player.pixelY = Math.min(player.pixelY + player.moveSpeed, targetY);
    if (player.pixelY > targetY) player.pixelY = Math.max(player.pixelY - player.moveSpeed, targetY);

    player.animFrame = (player.animFrame + 0.2) % 2;

    if (player.pixelX === targetX && player.pixelY === targetY) {
      player.isMoving = false;
      checkTileEvents();
    }
    return;
  }

  let dx = 0, dy = 0;
  if (keys['ArrowUp'] || keys['w']) { dy = -1; player.dir = 'up'; }
  else if (keys['ArrowDown'] || keys['s']) { dy = 1; player.dir = 'down'; }
  else if (keys['ArrowLeft'] || keys['a']) { dx = -1; player.dir = 'left'; }
  else if (keys['ArrowRight'] || keys['d']) { dx = 1; player.dir = 'right'; }

  if (dx !== 0 || dy !== 0) {
    const newGx = player.gridX + dx;
    const newGy = player.gridY + dy;

    if (!isSolid(newGx, newGy)) {
      player.gridX = newGx; player.gridY = newGy;
      player.isMoving = true;
    }
  }

  if (keys['z'] && canInput()) {
    consumeInput();
    if (isInterior && player.gridY <= 3 && player.gridX <= 4) {
      player.party.forEach(m => m.currentHp = m.maxHp);
      startDialogue(["NURSE JOY: Welcome!", "Your Pokemon are fully healed!"]);
    } else if (isInterior && player.gridY <= 3 && player.gridX >= 6) {
      currentState = GameState.SHOP_VIEW;
    } else {
      npcs.forEach(npc => {
        if (Math.abs(npc.x - player.gridX) <= 1 && Math.abs(npc.y - player.gridY) <= 1) {
          if (npc.isTrainer && !npc.defeated) {
            triggerTrainerBattle(npc);
          } else {
            startDialogue([`${npc.name}: Nice weather today!`]);
          }
        }
      });
    }
  }
}

// ── BATTLE SYSTEM ──
let activeEnemy = null;
let isTrainerBattle = false;
let currentTrainer = null;
let battleMenuIndex = 0;
let moveMenuIndex = 0;
let inMoveSelect = false;
let battleMessage = "";

function triggerWildBattle() {
  const keysArray = Object.keys(PokemonDB);
  const randId = keysArray[Math.floor(Math.random() * keysArray.length)];
  activeEnemy = createPokemonInstance(randId, Math.floor(Math.random() * 3) + 3);
  isTrainerBattle = false;
  battleMessage = `Wild ${activeEnemy.name} appeared!`;
  currentState = GameState.BATTLE;
}

function triggerTrainerBattle(npc) {
  currentTrainer = npc;
  activeEnemy = npc.party[0];
  isTrainerBattle = true;
  battleMessage = `${npc.name} wants to battle!`;
  currentState = GameState.BATTLE;
}

function updateBattle() {
  if (!canInput()) return;
  const activeMon = player.party[0];

  if (!inMoveSelect) {
    if (keys['ArrowLeft'] || keys['a']) { battleMenuIndex = Math.max(0, battleMenuIndex - 1); consumeInput(); }
    if (keys['ArrowRight'] || keys['d']) { battleMenuIndex = Math.min(2, battleMenuIndex + 1); consumeInput(); }

    if (keys['z'] || keys['Enter']) {
      consumeInput();
      if (battleMenuIndex === 0) { inMoveSelect = true; moveMenuIndex = 0; }
      else if (battleMenuIndex === 1) attemptCatch();
      else if (battleMenuIndex === 2) {
        if (isTrainerBattle) { battleMessage = "Can't run from trainer!"; return; }
        battleMessage = "Got away safely!";
        setTimeout(() => { currentState = GameState.EXPLORE; }, 1000);
      }
    }
  } else {
    if (keys['ArrowUp'] || keys['w']) { moveMenuIndex = Math.max(0, moveMenuIndex - 1); consumeInput(); }
    if (keys['ArrowDown'] || keys['s']) { moveMenuIndex = Math.min(activeMon.moves.length - 1, moveMenuIndex + 1); consumeInput(); }
    if (keys['x']) { inMoveSelect = false; consumeInput(); }

    if (keys['z'] || keys['Enter']) {
      consumeInput();
      executeTurn(activeMon.moves[moveMenuIndex]);
      inMoveSelect = false;
    }
  }
}

function executeTurn(move) {
  const activeMon = player.party[0];
  const dmg = Math.floor((move.power * (activeMon.attack / activeEnemy.defense)) / 4) + 2;
  activeEnemy.currentHp = Math.max(0, activeEnemy.currentHp - dmg);
  battleMessage = `${activeMon.name} used ${move.name}!`;

  if (activeEnemy.currentHp === 0) {
    setTimeout(() => {
      battleMessage = `${activeEnemy.name} fainted!`;
      activeMon.exp += 25;
      checkLevelUp(activeMon);

      if (isTrainerBattle) currentTrainer.defeated = true;
      setTimeout(() => { currentState = GameState.EXPLORE; }, 1200);
    }, 800);
    return;
  }

  setTimeout(() => {
    const enemyMove = activeEnemy.moves[Math.floor(Math.random() * activeEnemy.moves.length)];
    const enemyDmg = Math.floor((enemyMove.power * (activeEnemy.attack / activeMon.defense)) / 4) + 2;
    activeMon.currentHp = Math.max(0, activeMon.currentHp - enemyDmg);
    battleMessage = `${activeEnemy.name} used ${enemyMove.name}!`;

    if (activeMon.currentHp === 0) {
      setTimeout(() => {
        battleMessage = `${activeMon.name} fainted!`;
        activeMon.currentHp = activeMon.maxHp;
        setTimeout(() => { currentState = GameState.EXPLORE; }, 1200);
      }, 800);
    }
  }, 1000);
}

function checkLevelUp(mon) {
  if (mon.exp >= 50) {
    mon.level++;
    mon.exp = 0;
    mon.maxHp += 3; mon.attack += 2; mon.defense += 2; mon.speed += 2;
    mon.currentHp = mon.maxHp;
    battleMessage = `${mon.name} grew to level ${mon.level}!`;

    const newMove = mon.movesByLevel.find(m => m.lvl === mon.level);
    if (newMove && !mon.moves.some(m => m.name === newMove.move.name)) {
      mon.moves.push(newMove.move);
      battleMessage += ` Learned ${newMove.move.name}!`;
    }
  }
}

function attemptCatch() {
  if (isTrainerBattle) { battleMessage = "Don't be a thief!"; return; }
  const ballSlot = player.bag.find(i => i.id === 1);
  if (!ballSlot || ballSlot.qty <= 0) { battleMessage = "No Pokeballs!"; return; }

  ballSlot.qty--;
  battleMessage = "Threw a POKEBALL!";
  
  setTimeout(() => {
    if (Math.random() < 0.6) {
      battleMessage = `Gotcha! ${activeEnemy.name} caught!`;
      if (player.party.length < 6) player.party.push(activeEnemy);
      else player.pcBox.push(activeEnemy);
      setTimeout(() => { currentState = GameState.EXPLORE; }, 1400);
    } else {
      battleMessage = "Aww! It broke free!";
    }
  }, 1000);
}

// ── RENDER ENGINE ──
function renderTitle() {
  ctx.fillStyle = '#8bac0f';
  ctx.fillRect(0, 0, 160, 144);

  // Main Title Header
  ctx.fillStyle = '#0f380f';
  ctx.font = 'bold 12px monospace';
  ctx.fillText("POKEMON", 50, 16);
  ctx.fillStyle = '#306230';
  ctx.fillText("GENESIS", 54, 28);

  // Render assets/mewtwo.png image asset
  if (mewtwoImg.complete && mewtwoImg.naturalWidth !== 0) {
    ctx.drawImage(mewtwoImg, 54, 32, 52, 64);
  } else {
    ctx.fillStyle = '#0f380f';
    ctx.font = '8px monospace';
    ctx.fillText("LOADING...", 56, 65);
  }

  // Menu Options
  ctx.fillStyle = '#0f380f';
  ctx.font = '8px monospace';
  ctx.fillText(titleOption === 0 ? "> NEW GAME" : "  NEW GAME", 42, 114);
  ctx.fillText(titleOption === 1 ? "> CONTINUE" : "  CONTINUE", 42, 126);
}

function renderWorld() {
  const camX = Math.max(0, Math.min(player.pixelX - 72, (activeCols * TILE_SIZE) - 160));
  const camY = Math.max(0, Math.min(player.pixelY - 64, (activeRows * TILE_SIZE) - 144));

  ctx.save();
  ctx.translate(-camX, -camY);

  for (let r = 0; r < activeRows; r++) {
    for (let c = 0; c < activeCols; c++) {
      const t = activeMap[r][c];
      let tileM = PixelArt.tiles.grass;

      if (t === 1) tileM = PixelArt.tiles.tallGrass;
      if (t === 2) tileM = PixelArt.tiles.path;
      if (t === 3) tileM = PixelArt.tiles.tree;
      if (t === 4) tileM = PixelArt.tiles.water;
      if (t === 5) tileM = PixelArt.tiles.floorTile;
      if (t === 6) tileM = PixelArt.tiles.centerTopLeft;
      if (t === 7) tileM = PixelArt.tiles.centerTopRight;
      if (t === 8) tileM = PixelArt.tiles.centerBottomLeft;
      if (t === 9) tileM = PixelArt.tiles.centerDoor;
      if (t === 10) tileM = PixelArt.tiles.carpetTile;
      if (t === 11) tileM = PixelArt.tiles.counterTile;
      if (t === 12) tileM = PixelArt.tiles.pcStationTile;

      PixelArt.drawPixelMatrix(ctx, tileM, c * TILE_SIZE, r * TILE_SIZE, 1);
    }
  }

  if (isInterior) {
    PixelArt.drawPixelMatrix(ctx, PixelArt.npcNurse, 2 * TILE_SIZE, 0 * TILE_SIZE, 1);
  } else {
    npcs.forEach(n => PixelArt.drawPixelMatrix(ctx, n.sprite, n.x * TILE_SIZE, n.y * TILE_SIZE, 1));
  }

  PixelArt.drawPixelMatrix(ctx, PixelArt.player[player.dir], player.pixelX, player.pixelY, 1);
  ctx.restore();
}

function renderPauseMenu() {
  renderWorld();
  ctx.fillStyle = '#0f380f'; ctx.fillRect(90, 10, 65, 100);
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(92, 12, 61, 96);

  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  pauseOptions.forEach((opt, idx) => {
    const cursor = (idx === pauseIndex) ? '>' : ' ';
    ctx.fillText(`${cursor}${opt}`, 96, 28 + (idx * 16));
  });
}

function renderPartyView() {
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, 160, 144);
  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  ctx.fillText("--- YOUR PARTY ---", 25, 15);

  player.party.forEach((mon, idx) => {
    ctx.fillText(`${idx + 1}.${mon.name} L${mon.level} HP:${mon.currentHp}/${mon.maxHp}`, 10, 35 + (idx * 16));
  });
  ctx.fillText("Press X to Exit", 25, 135);
  if (keys['x'] && canInput()) { consumeInput(); currentState = GameState.PAUSE_MENU; }
}

function renderBagView() {
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, 160, 144);
  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  ctx.fillText("--- ITEM BAG ---", 30, 15);

  player.bag.forEach((slot, idx) => {
    const item = ItemDB[slot.id];
    ctx.fillText(`${item.name} x${slot.qty}`, 15, 35 + (idx * 16));
  });
  ctx.fillText("Press X to Exit", 30, 135);
  if (keys['x'] && canInput()) { consumeInput(); currentState = GameState.PAUSE_MENU; }
}

function renderShopView() {
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, 160, 144);
  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  ctx.fillText("--- POKEMART SHOP ---", 15, 15);
  ctx.fillText(`Money: $${player.money}`, 15, 30);

  ctx.fillText("1. POKEBALL - $200", 15, 55);
  ctx.fillText("2. POTION   - $300", 15, 75);
  ctx.fillText("Press 1/2 to Buy | X to Exit", 10, 125);

  if (keys['1'] && canInput()) {
    consumeInput();
    if (player.money >= 200) {
      player.money -= 200;
      const b = player.bag.find(i => i.id === 1);
      if (b) b.qty++; else player.bag.push({ id: 1, qty: 1 });
    }
  }
  if (keys['x'] && canInput()) { consumeInput(); currentState = GameState.EXPLORE; }
}

function renderDialogue() {
  renderWorld();
  ctx.fillStyle = '#0f380f'; ctx.fillRect(4, 90, 152, 50);
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(6, 92, 148, 46);

  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  ctx.fillText(dialogueLines[dialogueIdx] || "", 10, 110);

  if ((keys['z'] || keys['Enter']) && canInput()) {
    consumeInput();
    dialogueIdx++;
    if (dialogueIdx >= dialogueLines.length) currentState = GameState.EXPLORE;
  }
}

function renderBattle() {
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, 160, 144);
  const activeMon = player.party[0];

  PixelArt.drawPixelMatrix(ctx, activeEnemy.sprite, 100, 10, 3);
  ctx.fillStyle = '#0f380f'; ctx.font = '8px monospace';
  ctx.fillText(`${activeEnemy.name} L${activeEnemy.level}`, 8, 16);

  PixelArt.drawPixelMatrix(ctx, activeMon.sprite, 12, 42, 3);
  ctx.fillText(`${activeMon.name} L${activeMon.level}`, 84, 56);
  ctx.fillText(`HP: ${activeMon.currentHp}/${activeMon.maxHp}`, 84, 68);

  ctx.fillStyle = '#0f380f'; ctx.fillRect(4, 90, 152, 50);
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(6, 92, 148, 46);
  ctx.fillStyle = '#0f380f'; ctx.fillText(battleMessage, 10, 104);

  if (!inMoveSelect) {
    ctx.fillText(battleMenuIndex === 0 ? ">FIGHT" : " FIGHT", 10, 124);
    ctx.fillText(battleMenuIndex === 1 ? ">BALL" : " BALL", 58, 124);
    ctx.fillText(battleMenuIndex === 2 ? ">RUN" : " RUN", 110, 124);
  } else {
    activeMon.moves.forEach((m, idx) => {
      ctx.fillText(`${idx === moveMenuIndex ? '>' : ' '}${m.name}`, 10, 118 + (idx * 10));
    });
  }
}

// ── MAIN ENGINE LOOP ──
function loop() {
  ctx.clearRect(0, 0, 160, 144);

  if (currentState === GameState.TITLE) { updateTitle(); renderTitle(); }
  else if (currentState === GameState.INTRO_NAME) {
    player.party.push(createPokemonInstance(7, 5));
    currentState = GameState.EXPLORE;
  }
  else if (currentState === GameState.EXPLORE) { updatePlayer(); renderWorld(); }
  else if (currentState === GameState.PAUSE_MENU) { updatePauseMenu(); renderPauseMenu(); }
  else if (currentState === GameState.PARTY_VIEW) renderPartyView();
  else if (currentState === GameState.BAG_VIEW) renderBagView();
  else if (currentState === GameState.SHOP_VIEW) renderShopView();
  else if (currentState === GameState.DIALOGUE) renderDialogue();
  else if (currentState === GameState.BATTLE) { updateBattle(); renderBattle(); }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);