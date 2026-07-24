// js/save.js — improved save system for BulletStorm 

const SAVE_NAMESPACE = "BulletStormSave"; // keeps data separate from other V13_GAMES saves

// default save structure
let saveData = {
  unlockedLevel: 0,
  achievements: {
    beatLevel6: false
  }
};

// Load save from localStorage
function loadSave() {
  const data = localStorage.getItem(SAVE_NAMESPACE);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      saveData = Object.assign(saveData, parsed);
    } catch (e) {
      console.warn("Failed to parse BulletStorm save, using defaults.");
    }
  }
}

// Save to localStorage
function saveGame() {
  localStorage.setItem(SAVE_NAMESPACE, JSON.stringify(saveData));
}

// Unlock a level
function unlockLevel(index) {
  if (index > saveData.unlockedLevel) {
    saveData.unlockedLevel = index;
    saveGame();
  }
}

// Award level 6 trophy
function awardLevel6Trophy() {
  saveData.achievements.beatLevel6 = true;
  if (saveData.unlockedLevel < 6) saveData.unlockedLevel = 6; // ensure level 6 is unlocked
  saveGame();
}

// Check if level 6 trophy is unlocked
function hasLevel6Trophy() {
  return saveData.achievements.beatLevel6;
}

// Initialize save
loadSave();

// make a global unlockedLevel variable for end.js
let unlockedLevel = saveData.unlockedLevel;
