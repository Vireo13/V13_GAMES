// js/audio.js — background music / sound helpers
const bgMusic = document.getElementById("bgMusic");

function playMusic(src, onReady) {
  if (bgMusic.src.endsWith(src) && !bgMusic.ended) {
    bgMusic.currentTime = 0;
    bgMusic.play().catch(err => console.log("Audio blocked:", err));
    if (onReady) onReady();
    return;
  }
  bgMusic.src = src;
  bgMusic.load();
  bgMusic.addEventListener("canplay", () => {
    bgMusic.currentTime = 0;
    bgMusic.play().catch(err => console.log("Audio blocked:", err));
    if (onReady) onReady();
  }, { once: true });
}

function stopMusic() {
  bgMusic.pause();
  bgMusic.currentTime = 0;
}
