// js/main.js — initialization and global setup

window.addEventListener("DOMContentLoaded", () => {
  // --- Back button setup ---
  const backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.onclick = () => {
      gameRunning = false;
      cancelAnimationFrame(animationFrame);
      canvas.style.display = "none";
      menu.style.display = "block";
      showLevelSelect();
    };
  }

  // --- Sound popup OK button ---
  const soundOkBtn = document.getElementById("soundOkBtn");
  if (soundOkBtn) {
    soundOkBtn.onclick = () => {
      document.getElementById("soundPopup").style.display = "none";
    };
  }

  // --- Build initial menu ---
  if (typeof showLevelSelect === "function") {
    // Wait until all scripts are loaded, then show the main menu
    const startBtn = document.getElementById("startBtn");
    if (startBtn) {
      startBtn.onclick = () => showLevelSelect();
    }
  }
});
