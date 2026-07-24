// js/utils.js — helper functions

function hasLevel6Trophy(){
  return !!localStorage.getItem("beatLevel6");
}

// format time nicely
function formatTime(ms){
  const totalSeconds = Math.floor(ms/1000);
  const minutes = Math.floor(totalSeconds/60);
  const seconds = totalSeconds%60;
  const milliseconds = Math.floor(ms%1000/10);
  return `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}.${String(milliseconds).padStart(2,"0")}`;
}
