const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreEl = document.getElementById("score");
const endScreen = document.getElementById("endScreen");
const playAgainBtn = document.getElementById("playAgain");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

// ====== SETTINGS ======
// What you *say* is required to win:
const DISPLAY_GOAL = 10;

// What actually ends the game (your secret):
const ACTUAL_WIN_SCORE = 6;

// Hearts slower:
const SPAWN_MS = 900; // higher = fewer hearts
const HEART_FALL_PX_PER_SEC_MIN = 85;
const HEART_FALL_PX_PER_SEC_MAX = 135;

// Basket bigger:
player.style.fontSize = "78px";
player.style.bottom = "92px";

// Movement:
const MOVE_SPEED_PX_PER_SEC = 420;

// Funny photo to show after she clicks YES
// Put this file next to index.html (in src/)
const FUNNY_PHOTO_SRC = "donkey.jpg";

// ====== STATE ======
let score = 0;
let playerX = window.innerWidth / 2;
let running = false;
let startedOnce = false;

const hearts = []; // {el, x, y, speedPxPerSec}
let leftHeld = false;
let rightHeld = false;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function setPlayerX(x) {
  playerX = clamp(x, 0, window.innerWidth);
  player.style.left = `${playerX}px`;
}

function updateScore() {
  // show progress out of 10 (even though we stop at 6)
  scoreEl.textContent = `${score} / ${DISPLAY_GOAL}`;
}

function spawnHeart() {
  const el = document.createElement("div");
  el.className = "heart";
  el.textContent = "💖";

  const x = Math.random() * (window.innerWidth - 40) + 20;
  const y = -40;

  const speedPxPerSec =
    HEART_FALL_PX_PER_SEC_MIN +
    Math.random() * (HEART_FALL_PX_PER_SEC_MAX - HEART_FALL_PX_PER_SEC_MIN);

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  game.appendChild(el);
  hearts.push({ el, x, y, speedPxPerSec });
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function showFunnyPhotoFullScreen() {
  // Remove everything and show the photo fullscreen
  document.body.innerHTML = "";

  const wrap = document.createElement("div");
  wrap.style.position = "fixed";
  wrap.style.inset = "0";
  wrap.style.background = "#000";
  wrap.style.display = "grid";
  wrap.style.placeItems = "center";

  const img = document.createElement("img");
  img.src = FUNNY_PHOTO_SRC;
  img.alt = "Funny pic";
  img.style.width = "100vw";
  img.style.height = "100vh";
  img.style.objectFit = "cover";

  // Optional caption
  const caption = document.createElement("div");
  caption.textContent = "SHE SAID YES 💘";
  caption.style.position = "fixed";
  caption.style.top = "18px";
  caption.style.left = "50%";
  caption.style.transform = "translateX(-50%)";
  caption.style.padding = "10px 14px";
  caption.style.borderRadius = "14px";
  caption.style.background = "rgba(0,0,0,0.55)";
  caption.style.color = "white";
  caption.style.fontSize = "22px";
  caption.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
  caption.style.backdropFilter = "blur(8px)";

  wrap.appendChild(img);
  document.body.appendChild(wrap);
  document.body.appendChild(caption);
}

function ensureYesButtonOnEndScreen() {
  // Add a YES button to the existing end screen card if it doesn't exist
  const card = endScreen.querySelector(".card");
  if (!card) return;

  if (document.getElementById("yesValentine")) return;

  const yesBtn = document.createElement("button");
  yesBtn.id = "yesValentine";
  yesBtn.textContent = "YES 💘";
  yesBtn.style.border = "none";
  yesBtn.style.background = "#ff4d7d";
  yesBtn.style.color = "white";
  yesBtn.style.fontSize = "18px";
  yesBtn.style.padding = "12px 16px";
  yesBtn.style.borderRadius = "12px";
  yesBtn.style.cursor = "pointer";
  yesBtn.style.marginRight = "10px";

  yesBtn.addEventListener("click", () => {
    showFunnyPhotoFullScreen();
  });

  // Place YES button before Play again
  card.insertBefore(yesBtn, playAgainBtn);
}

function endGame() {
  running = false;

  // Make sure the YES button exists
  ensureYesButtonOnEndScreen();

  endScreen.classList.remove("hidden");
}

function resetGame() {
  hearts.forEach(h => h.el.remove());
  hearts.length = 0;

  score = 0;
  updateScore();
  endScreen.classList.add("hidden");
}

function createStartOverlay() {
  const overlay = document.createElement("div");
  overlay.id = "startScreen";
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.display = "grid";
  overlay.style.placeItems = "center";
  overlay.style.background = "rgba(0,0,0,0.75)";
  overlay.style.zIndex = "30";

  const card = document.createElement("div");
  card.style.width = "min(560px, 90vw)";
  card.style.background = "rgba(255,255,255,0.10)";
  card.style.border = "1px solid rgba(255,255,255,0.18)";
  card.style.padding = "22px";
  card.style.borderRadius = "18px";
  card.style.textAlign = "center";
  card.style.backdropFilter = "blur(10px)";

  const title = document.createElement("h1");
  title.textContent = "Catch the Hearts 💖";
  title.style.margin = "0 0 10px";

  const p = document.createElement("p");
  p.textContent =
    `Move the basket left and right and catch the falling hearts. ` +
    `Get to ${DISPLAY_GOAL} hearts to win!`;
  p.style.margin = "0 0 16px";
  p.style.fontSize = "18px";
  p.style.lineHeight = "1.35";

  const small = document.createElement("div");
  small.textContent = "Tip: You can drag with your finger/mouse, or use ◀ ▶ / arrow keys.";
  small.style.opacity = "0.85";
  small.style.fontSize = "14px";
  small.style.marginBottom = "16px";

  const btn = document.createElement("button");
  btn.textContent = "I'm ready";
  btn.style.border = "none";
  btn.style.background = "#ff4d7d";
  btn.style.color = "white";
  btn.style.fontSize = "16px";
  btn.style.padding = "10px 14px";
  btn.style.borderRadius = "12px";
  btn.style.cursor = "pointer";

  btn.addEventListener("click", () => {
    overlay.remove();
    startGame();
  });

  card.appendChild(title);
  card.appendChild(p);
  card.appendChild(small);
  card.appendChild(btn);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
}

function startGame() {
  resetGame();
  running = true;
  lastSpawn = 0;
  lastFrame = 0;

  if (!startedOnce) {
    startedOnce = true;
    requestAnimationFrame(loop);
  }
}

// ====== GAME LOOP ======
let lastSpawn = 0;
let lastFrame = 0;

function loop(ts) {
  const dt = lastFrame ? (ts - lastFrame) / 1000 : 0;
  lastFrame = ts;

  if (running) {
    if (ts - lastSpawn > SPAWN_MS) {
      spawnHeart();
      lastSpawn = ts;
    }

    if (leftHeld) setPlayerX(playerX - MOVE_SPEED_PX_PER_SEC * dt);
    if (rightHeld) setPlayerX(playerX + MOVE_SPEED_PX_PER_SEC * dt);

    // Bigger hitbox
    const pw = 110, ph = 80;
    const px = playerX - pw / 2;
    const py = window.innerHeight - 92 - ph;

    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.y += h.speedPxPerSec * dt;
      h.el.style.transform = `translateY(${h.y}px)`;

      const hx = h.x - 18, hy = h.y - 18, hw = 36, hh = 36;

      if (rectsOverlap(px, py, pw, ph, hx, hy, hw, hh)) {
        h.el.remove();
        hearts.splice(i, 1);

        score++;
        updateScore();

        // Secret stop at 6
        if (score >= ACTUAL_WIN_SCORE) endGame();
        continue;
      }

      if (h.y > window.innerHeight + 120) {
        h.el.remove();
        hearts.splice(i, 1);
      }
    }
  }

  requestAnimationFrame(loop);
}

// ====== INPUT ======
window.addEventListener("keydown", (e) => {
  if (!running) return;
  if (e.key === "ArrowLeft" || e.key === "a") leftHeld = true;
  if (e.key === "ArrowRight" || e.key === "d") rightHeld = true;
});
window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a") leftHeld = false;
  if (e.key === "ArrowRight" || e.key === "d") rightHeld = false;
});

game.addEventListener("pointermove", (e) => {
  if (!running) return;
  setPlayerX(e.clientX);
});

function hold(btn, setTrue, setFalse) {
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); setTrue(); });
  btn.addEventListener("pointerup", setFalse);
  btn.addEventListener("pointercancel", setFalse);
  btn.addEventListener("pointerleave", setFalse);
}
hold(leftBtn, () => leftHeld = true, () => leftHeld = false);
hold(rightBtn, () => rightHeld = true, () => rightHeld = false);

window.addEventListener("resize", () => setPlayerX(window.innerWidth / 2));

playAgainBtn.addEventListener("click", () => {
  endScreen.classList.add("hidden");
  createStartOverlay();
});

// ====== INIT ======
setPlayerX(window.innerWidth / 2);
updateScore();
createStartOverlay();
