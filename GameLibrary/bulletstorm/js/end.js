// js/end.js — end-of-level logic (final)

window.unlockedLevel = window.unlockedLevel || parseInt(localStorage.getItem("unlockedLevel")) || 0;

function endLevel(won) {
  gameRunning = false;
  bgMusic.pause();
  bgMusic.currentTime = 0;
  canvas.style.display = "none";
  menu.style.display = "flex";

  const timeMsg = `Time Survived: ${formatTime(performance.now() - timeStart)}`;

  if (won) {
    if (currentLevel < levels.length - 1) {
      unlockedLevel = Math.max(unlockedLevel, currentLevel + 1);
      localStorage.setItem("unlockedLevel", unlockedLevel);
    }

    if (currentLevel === 4 && !localStorage.getItem("level6_unlocked")) {
      playEndingCutscene();
      return;
    }

    if (currentLevel === 5) {
      localStorage.setItem("beatLevel6", "1");
      localStorage.setItem("level7_unlocked", "1");
      showPopup(
        `<strong>...how.</strong><br>No seriously. How. Go outside.`,
        [{ text: "BACK TO MENU", onClick: () => showLevelSelect() }]
      );
    } else {
      showPopup(
        `<strong>${levels[currentLevel].name} complete!</strong><br>${timeMsg}`,
        [{ text: "BACK TO MENU", onClick: () => showLevelSelect() }]
      );
    }
  } else {
    // --- player died — use showPopup so it's centered and styled ---
    showPopup(
      `<strong>you died.</strong><br>${timeMsg}`,
      [
        { text: "PLAY AGAIN",   onClick: () => { pendingLevelIndex = currentLevel; startLevelWithSoundReminder(); } },
        { text: "LEVEL SELECT", onClick: () => showLevelSelect() }
      ]
    );
  }
}

window.endLevel = endLevel;

function startLevel5Cutscene() {
  bullets = [];
  warnings = [];
  gameRunning = true;
  paused = false;

  const oldSpawnPattern = spawnPattern;
  spawnPattern = () => {};

  bgMusic.src = "audio/ending-music.mp3";
  bgMusic.loop = true;
  bgMusic.volume = 0;
  bgMusic.play().catch(() => {});

  const fadeDurationMS = 3000;
  const audioStartTime = performance.now();
  function fadeAudio() {
    const elapsed = performance.now() - audioStartTime;
    bgMusic.volume = Math.min(elapsed / fadeDurationMS, 1);
    if (bgMusic.volume < 1) requestAnimationFrame(fadeAudio);
  }
  fadeAudio();

  const endingMessages = [
    "You actually made it.",
    "Genuinely impressive.",
    "Most people don't get past level 3.",
    "You dodged hundreds of bullets,",
    "died probably more times than you'd like to admit,",
    "and kept going anyway.",
    "That's the whole game. Thanks for playing.",
    "...or is it?"
  ];

  const fadeFrames = 60;
  let holdFrames = 120;
  let index = 0;
  let opacity = 0;

  function drawEndingMessages() {
    ctx.fillStyle = "#080d14";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawPlayer();

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = "#ddeef2";
    ctx.font = "bold 48px 'Space Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(endingMessages[index], canvas.width / 2, canvas.height / 2);
    ctx.restore();

    if (opacity < 1 && holdFrames === 120) {
      opacity += 1 / fadeFrames;
      requestAnimationFrame(drawEndingMessages);
    } else if (holdFrames > 0) {
      holdFrames--;
      requestAnimationFrame(drawEndingMessages);
    } else if (opacity > 0) {
      opacity -= 1 / fadeFrames;
      requestAnimationFrame(drawEndingMessages);
    } else {
      index++;
      if (index < endingMessages.length) {
        opacity = 0;
        holdFrames = 120;
        drawEndingMessages();
      } else {
        startCredits();
      }
    }
  }

  function startCredits() {
    const messages = [
      "BulletStorm",
      " ",
      "Development & Game Design",
      "Me, ChatGPT, and Claude",
      " ",
      "Programming Help",
      "Claude",
      " ",
      "Playtesting",
      "Alecz and Wesley",
      " ",
      "Inspired by Undertale",
      " ",
      "Thanks for playing.",
      " ",
      " ",
      " ",
      "Check the level select.",
    ];

    const lineHeight = 64;
    const scrollSpeed = 1;
    let offsetY = canvas.height;

    function drawCredits() {
      ctx.fillStyle = "#080d14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawPlayer();

      ctx.textAlign = "center";
      messages.forEach((msg, i) => {
        const y = offsetY + i * lineHeight;
        if (y > -50 && y < canvas.height + 50) {
          const isHeader = i === 0 || (messages[i - 1] === " " && msg !== " ");
          ctx.font = isHeader
            ? "bold 40px 'Space Mono', monospace"
            : "24px 'Space Mono', monospace";
          ctx.fillStyle = isHeader ? "#22c1c3" : "#7aacb2";
          ctx.fillText(msg, canvas.width / 2, y);
        }
      });

      offsetY -= scrollSpeed;
      if (offsetY + messages.length * lineHeight > 0) {
        requestAnimationFrame(drawCredits);
      } else {
        showLevel6Await();
      }
    }

    drawCredits();
  }

  function showLevel6Await() {
    localStorage.setItem("level6_unlocked", "1");
    localStorage.setItem("level6_unlocked_popup_shown", "0");
    let opacity = 0;
    let holdFrames = 180;

    function drawFinalMessage() {
      ctx.fillStyle = "#080d14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawPlayer();

      ctx.save();
      ctx.globalAlpha = opacity;

      // title glow
      ctx.shadowColor = "#22c1c3";
      ctx.shadowBlur = 30;
      ctx.fillStyle = "#22c1c3";
      ctx.font = "bold 80px 'Space Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BULLETSTORM", canvas.width / 2, canvas.height / 2 - 40);

      ctx.shadowBlur = 0;
      ctx.font = "22px 'Space Mono', monospace";
      ctx.fillStyle = "#ddeef2";
      ctx.fillText("something else has been unlocked.", canvas.width / 2, canvas.height / 2 + 40);
      ctx.restore();

      if (opacity < 1 && holdFrames === 180) {
        opacity += 1 / 60;
        requestAnimationFrame(drawFinalMessage);
      } else if (holdFrames > 0) {
        holdFrames--;
        requestAnimationFrame(drawFinalMessage);
      } else if (opacity > 0) {
        opacity -= 1 / 60;
        requestAnimationFrame(drawFinalMessage);
      } else {
        endLevel(true);
        spawnPattern = oldSpawnPattern;
      }
    }

    drawFinalMessage();
  }

  drawEndingMessages();
}