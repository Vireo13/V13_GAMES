// ---------- Editor Logic & UI Window Dragging Engine ----------

let isEditorMode = false;
let isPlayingTest = false;
let currentTime = 0;
let lastTime = performance.now();

let copiedSpawner = null;
let selectedSpawnerIndex = -1;
let loadedLevelNames = new Set();

// Default songs residing strictly inside bulletstorm-2/songs/
const PRESET_SONGS = [
  { name: "Default Track", file: "default.mp3" },
  { name: "Flamewall", file: "flamewall.mp3" },
  { name: "Cyberstorm", file: "cyberstorm.mp3" },
  { name: "Overdrive", file: "overdrive.mp3" }
];

let levelData = {
  name: "",
  author: "Player1",
  duration: 30.0,
  spawners: [],
  song: {
    file: "songs/default.mp3",
    name: "Default Track",
    offset: 0.0,
    isCustom: false
  }
};

// Auto-increment "Unnamed N" naming logic
function generateNextUnnamedName() {
  let index = 1;
  while (loadedLevelNames.has(`Unnamed ${index}`)) {
    index++;
  }
  return `Unnamed ${index}`;
}

function makeDraggable(panel) {
  const header = panel.querySelector('.panel-header');
  if (!header) return;
  let isDragging = false;
  let offsetX = 0, offsetY = 0;

  header.addEventListener('mousedown', e => {
    isDragging = true;
    offsetX = e.clientX - panel.offsetLeft;
    offsetY = e.clientY - panel.offsetTop;
    panel.style.zIndex = 30;
  });

  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    panel.style.left = `${e.clientX - offsetX}px`;
    panel.style.top = `${e.clientY - offsetY}px`;
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.panel-container').forEach(makeDraggable);
});

function togglePanel(panelId) {
  const panel = document.getElementById(panelId);
  const body = panel.querySelector('.panel-body');
  body.classList.toggle('collapsed');
}

function syncDualInput(sourceId, targetId) {
  const source = document.getElementById(sourceId);
  const target = document.getElementById(targetId);
  target.value = source.value;

  if (sourceId.includes('duration')) {
    levelData.duration = parseFloat(source.value);
    document.getElementById('timelineScrubber').max = levelData.duration;
  }
  updateSelectedSpawner();
}

function updateLevelMeta() {
  const nameInput = document.getElementById('levelName');
  if (!nameInput.value.trim()) {
    levelData.name = generateNextUnnamedName();
    nameInput.value = levelData.name;
  } else {
    levelData.name = nameInput.value.trim();
  }
  levelData.author = document.getElementById('levelAuthor').value;
}

function syncSpawnerPanel() {
  const rightPanel = document.getElementById('rightEditorPanel');
  if (selectedSpawnerIndex < 0 || selectedSpawnerIndex >= levelData.spawners.length) {
    rightPanel.style.opacity = '0.5';
    rightPanel.style.pointerEvents = 'none';
    return;
  }

  rightPanel.style.opacity = '1';
  rightPanel.style.pointerEvents = 'auto';

  const s = levelData.spawners[selectedSpawnerIndex];
  document.getElementById('spawnerType').value = s.type;
  document.getElementById('sidesSlider').value = s.sides || 8;
  document.getElementById('sidesInput').value = s.sides || 8;
  document.getElementById('angleSlider').value = s.angle;
  document.getElementById('angleInput').value = s.angle;
  document.getElementById('speedSlider').value = s.speed;
  document.getElementById('speedInput').value = s.speed;
  document.getElementById('fireMode').value = s.fireMode;
  document.getElementById('fireModeValueInput').value = s.fireValue;

  document.getElementById('showTrajectory').checked = (s.showTrajectory !== undefined) ? s.showTrajectory : true;
  document.getElementById('lineLeadSlider').value = s.lineLeadTime || 0.5;
  document.getElementById('lineLeadInput').value = s.lineLeadTime || 0.5;
  document.getElementById('lineHoldSlider').value = s.lineHoldTime || 0.5;
  document.getElementById('lineHoldInput').value = s.lineHoldTime || 0.5;

  document.getElementById('sidesContainer').style.display = (s.type === 'polygon') ? 'flex' : 'none';
}

function updateSelectedSpawner() {
  if (selectedSpawnerIndex < 0) return;
  const s = levelData.spawners[selectedSpawnerIndex];

  s.type = document.getElementById('spawnerType').value;
  s.sides = parseInt(document.getElementById('sidesInput').value);
  s.angle = parseFloat(document.getElementById('angleInput').value);
  s.speed = parseFloat(document.getElementById('speedInput').value);
  s.fireMode = document.getElementById('fireMode').value;
  s.fireValue = parseFloat(document.getElementById('fireModeValueInput').value);

  s.showTrajectory = document.getElementById('showTrajectory').checked;
  s.lineLeadTime = parseFloat(document.getElementById('lineLeadInput').value);
  s.lineHoldTime = parseFloat(document.getElementById('lineHoldInput').value);

  document.getElementById('sidesContainer').style.display = (s.type === 'polygon') ? 'flex' : 'none';
}

function copySpawner() {
  if (selectedSpawnerIndex >= 0) {
    copiedSpawner = JSON.parse(JSON.stringify(levelData.spawners[selectedSpawnerIndex]));
  }
}

function pasteSpawner() {
  if (copiedSpawner) {
    let newSpawner = JSON.parse(JSON.stringify(copiedSpawner));
    newSpawner.x += 25;
    newSpawner.y += 25;
    levelData.spawners.push(newSpawner);
    selectedSpawnerIndex = levelData.spawners.length - 1;
    syncSpawnerPanel();
  }
}

function deleteSelectedSpawner() {
  if (selectedSpawnerIndex >= 0) {
    levelData.spawners.splice(selectedSpawnerIndex, 1);
    selectedSpawnerIndex = -1;
    syncSpawnerPanel();
  }
}

// ---------- AUDIO & DURATION AUTO-SYNC ENGINE ----------
function autoDetectAndSetSongDuration(audioUrl) {
  const tempAudio = new Audio(audioUrl);
  tempAudio.addEventListener('loadedmetadata', () => {
    if (tempAudio.duration && !isNaN(tempAudio.duration)) {
      const durationSec = Math.round(tempAudio.duration);
      levelData.duration = durationSec;
      document.getElementById('durationSlider').value = durationSec;
      document.getElementById('durationInput').value = durationSec;
      document.getElementById('timelineScrubber').max = durationSec;
    }
  });
}

function updateAudioMeta() {
  const offsetInput = document.getElementById('songOffsetInput');
  if (levelData.song) {
    levelData.song.offset = parseFloat(offsetInput.value) || 0.0;
  }
}

function selectPresetSong(songPath, songName) {
  levelData.song = {
    file: songPath,
    name: songName,
    offset: parseFloat(document.getElementById('songOffsetInput').value) || 0.0,
    isCustom: false
  };

  document.getElementById('songSelectBtn').innerText = `TRACK: ${songName}`;
  autoDetectAndSetSongDuration(songPath);

  const modal = document.getElementById('songSelectModal');
  if (modal) modal.style.display = 'none';
}

function handleCustomAudioImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const dataUrl = evt.target.result;
    levelData.song = {
      file: dataUrl,
      name: file.name,
      offset: parseFloat(document.getElementById('songOffsetInput').value) || 0.0,
      isCustom: true
    };

    document.getElementById('songSelectBtn').innerText = `TRACK: ${file.name}`;
    autoDetectAndSetSongDuration(dataUrl);
    alert(`Custom track "${file.name}" loaded! Level duration adjusted.`);
  };
  reader.readAsDataURL(file);
}

function openSongSelectorModal() {
  let modal = document.getElementById('songSelectModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'songSelectModal';
    modal.className = 'overlay-screen';
    document.body.appendChild(modal);
  }

  let listHTML = PRESET_SONGS.map(s => `
    <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(12, 4, 6, 0.8); border: 1px solid var(--border); padding: 10px 14px; border-radius: 4px; margin-bottom: 8px;">
      <div style="text-align: left;">
        <h4 style="font-family: Orbitron; color: var(--text); font-size: 0.95rem; margin: 0;">${s.name}</h4>
        <span style="font-size: 0.75rem; color: var(--muted);">songs/${s.file}</span>
      </div>
      <button class="v13-btn gold" style="padding: 6px 14px;" onclick="selectPresetSong('songs/${s.file}', '${s.name}')">SELECT</button>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="overlay-box" style="max-width: 460px; width: 90%;">
      <h2 class="overlay-title" style="font-size: 1.6rem; color: var(--accent);">SELECT TRACK</h2>
      <div style="width: 100%; max-height: 260px; overflow-y: auto; margin: 10px 0;">
        ${listHTML}
      </div>
      <button class="v13-btn secondary" style="width: 100%;" onclick="document.getElementById('songSelectModal').style.display='none'">CANCEL</button>
    </div>
  `;

  modal.style.display = 'flex';
}

function syncAudioPanel() {
  if (levelData.song) {
    document.getElementById('songSelectBtn').innerText = `TRACK: ${levelData.song.name || 'Default'}`;
    document.getElementById('songOffsetInput').value = levelData.song.offset || 0.0;
  }
}

// ---------- SAVE / EXPORT / IMPORT ----------
async function saveLevelToFolder() {
  if (!levelData.name || !levelData.name.trim()) {
    levelData.name = generateNextUnnamedName();
    document.getElementById('levelName').value = levelData.name;
  }

  let createdLevels = JSON.parse(localStorage.getItem('bulletstorm_created_levels') || '{}');
  createdLevels[levelData.name] = JSON.parse(JSON.stringify(levelData));
  localStorage.setItem('bulletstorm_created_levels', JSON.stringify(createdLevels));
  loadedLevelNames.add(levelData.name);

  const safeFileName = `${levelData.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.json`;
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: safeFileName,
        types: [{
          description: 'Bulletstorm Level File',
          accept: { 'application/json': ['.json'] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(JSON.stringify(levelData, null, 2));
      await writable.close();
      alert(`Level "${levelData.name}" saved!`);
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }

  alert(`Level "${levelData.name}" saved to Created Levels list!`);
}

function exportJSONFile() {
  if (!levelData.name || !levelData.name.trim()) {
    levelData.name = generateNextUnnamedName();
    document.getElementById('levelName').value = levelData.name;
  }

  const jsonString = JSON.stringify(levelData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  const safeFileName = levelData.name.toLowerCase().replace(/[^a-z0-9]/g, '_');

  a.href = url;
  a.download = `${safeFileName}.json`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
}

function importJSONFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      loadLevelObject(JSON.parse(evt.target.result));
    } catch (err) {
      alert("Invalid JSON level file.");
    }
  };
  reader.readAsText(file);
}

function loadLevelObject(parsedData) {
  levelData = parsedData;
  if (!levelData.name || !levelData.name.trim()) {
    levelData.name = generateNextUnnamedName();
  }
  document.getElementById('levelName').value = levelData.name;
  document.getElementById('levelAuthor').value = levelData.author || "Anonymous";
  document.getElementById('durationSlider').value = levelData.duration || 30;
  document.getElementById('durationInput').value = levelData.duration || 30;
  document.getElementById('timelineScrubber').max = levelData.duration || 30;
  
  syncAudioPanel();
  selectedSpawnerIndex = -1;
  syncSpawnerPanel();
}

function openCreatedLevelsMenu() {
  let modal = document.getElementById('createdLevelModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'createdLevelModal';
    modal.className = 'overlay-screen';
    document.body.appendChild(modal);
  }

  const createdLevels = JSON.parse(localStorage.getItem('bulletstorm_created_levels') || '{}');
  const levelNames = Object.keys(createdLevels);

  let listHTML = '';
  if (levelNames.length === 0) {
    listHTML = `<p style="color: var(--muted); padding: 12px 0;">No saved levels found in your local created list.</p>`;
  } else {
    listHTML = levelNames.map(name => `
      <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(12, 4, 6, 0.8); border: 1px solid var(--border); padding: 10px 14px; border-radius: 4px; margin-bottom: 8px;">
        <div style="text-align: left;">
          <h4 style="font-family: Orbitron; color: var(--text); font-size: 0.95rem; margin: 0;">${name}</h4>
          <span style="font-size: 0.75rem; color: var(--muted);">BY: ${createdLevels[name].author || 'Player1'}</span>
        </div>
        <button class="v13-btn gold" style="padding: 6px 14px;" onclick="loadCreatedLevelByName('${name}')">LOAD</button>
      </div>
    `).join('');
  }

  modal.innerHTML = `
    <div class="overlay-box" style="max-width: 460px; width: 90%;">
      <h2 class="overlay-title" style="font-size: 1.6rem; color: var(--accent);">CREATED LEVELS</h2>
      <div style="width: 100%; max-height: 260px; overflow-y: auto; margin: 10px 0;">
        ${listHTML}
      </div>
      <button class="v13-btn secondary" style="width: 100%;" onclick="document.getElementById('createdLevelModal').style.display='none'">CLOSE</button>
    </div>
  `;

  modal.style.display = 'flex';
}

function loadCreatedLevelByName(name) {
  const createdLevels = JSON.parse(localStorage.getItem('bulletstorm_created_levels') || '{}');
  if (createdLevels[name]) {
    loadLevelObject(createdLevels[name]);
    document.getElementById('createdLevelModal').style.display = 'none';
  }
}