const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const score1El = document.getElementById("score1");
const score2El = document.getElementById("score2");
const messageEl = document.getElementById("message");
const startButton = document.getElementById("startButton");
const musicButton = document.getElementById("musicButton");
const backgroundMusic = document.getElementById("backgroundMusic");

const W = canvas.width;
const H = canvas.height;
const paddle = { width: 13, height: 96, speed: 6.5 };
const player1 = { x: 25, y: H / 2 - 48, score: 0 };
const player2 = { x: W - 38, y: H / 2 - 48, score: 0 };
const ball = { x: W / 2, y: H / 2, radius: 9, vx: 5, vy: 3 };
const keys = Object.create(null);
const winningScore = 7;
let running = false;
let gameOver = false;
let musicEnabled = true;

// Small background stars sit over the uploaded logo image.
const stars = Array.from({ length: 65 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  radius: Math.random() * 1.3 + 0.3,
  alpha: Math.random() * 0.45 + 0.15
}));

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  keys[key] = true;
  if (["arrowup", "arrowdown", " "].includes(key)) event.preventDefault();
  if (event.code === "Space" && !running && !gameOver) startGame();
});

document.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

startButton.addEventListener("click", startGame);
musicButton.addEventListener("click", toggleMusic);

function toggleMusic() {
  musicEnabled = !musicEnabled;
  backgroundMusic.muted = !musicEnabled;
  musicButton.textContent = musicEnabled ? "MUSIC: ON" : "MUSIC: OFF";
  musicButton.setAttribute("aria-pressed", String(!musicEnabled));

  if (musicEnabled && running) {
    backgroundMusic.play().catch(() => {
      messageEl.textContent = "Press START to enable the soundtrack.";
    });
  }
}

function startMusic() {
  if (!musicEnabled) return;
  backgroundMusic.volume = 0.35;
  backgroundMusic.play().catch(() => {
    messageEl.textContent = "Game on! If music does not start, check your browser audio settings.";
  });
}

function resetBall(direction = 1) {
  ball.x = W / 2;
  ball.y = H / 2;
  ball.vx = 5 * direction;
  ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 2);
}

function startGame() {
  if (gameOver) {
    player1.score = 0;
    player2.score = 0;
    score1El.textContent = "0";
    score2El.textContent = "0";
    gameOver = false;
  }

  resetBall(Math.random() > 0.5 ? 1 : -1);
  running = true;
  messageEl.textContent = "GAME ON!";
  startMusic();
}

function scorePoint(player) {
  player.score += 1;
  score1El.textContent = player1.score;
  score2El.textContent = player2.score;

  if (player.score >= winningScore) {
    running = false;
    gameOver = true;
    messageEl.textContent = player === player1 ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!";
    backgroundMusic.pause();
    return;
  }

  running = false;
  messageEl.textContent = "POINT! Press SPACE or START to continue.";
  resetBall(player === player1 ? 1 : -1);
}

function update() {
  if (!running) return;

  if (keys.w) player1.y -= paddle.speed;
  if (keys.s) player1.y += paddle.speed;
  if (keys.arrowup) player2.y -= paddle.speed;
  if (keys.arrowdown) player2.y += paddle.speed;

  player1.y = Math.max(0, Math.min(H - paddle.height, player1.y));
  player2.y = Math.max(0, Math.min(H - paddle.height, player2.y));

  ball.x += ball.vx;
  ball.y += ball.vy;

  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= H) {
    ball.vy *= -1;
  }

  const leftHit = ball.vx < 0 &&
    ball.x - ball.radius <= player1.x + paddle.width &&
    ball.x + ball.radius >= player1.x &&
    ball.y >= player1.y &&
    ball.y <= player1.y + paddle.height;

  const rightHit = ball.vx > 0 &&
    ball.x + ball.radius >= player2.x &&
    ball.x - ball.radius <= player2.x + paddle.width &&
    ball.y >= player2.y &&
    ball.y <= player2.y + paddle.height;

  if (leftHit) {
    ball.x = player1.x + paddle.width + ball.radius;
    ball.vx = Math.min(Math.abs(ball.vx) * 1.06, 10);
    ball.vy += ((ball.y - (player1.y + paddle.height / 2)) /
      (paddle.height / 2)) * 1.8;
  }

  if (rightHit) {
    ball.x = player2.x - ball.radius;
    ball.vx = -Math.min(Math.abs(ball.vx) * 1.06, 10);
    ball.vy += ((ball.y - (player2.y + paddle.height / 2)) /
      (paddle.height / 2)) * 1.8;
  }

  if (ball.x < 0) scorePoint(player2);
  if (ball.x > W) scorePoint(player1);
}

function drawBackgroundDetails() {
  stars.forEach((star) => {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Darken the logo slightly so the game pieces stay easy to see.
  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawBackgroundDetails();

  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.setLineDash([10, 12]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.setLineDash([]);

  // Paddles
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 12;
  ctx.fillRect(player1.x, player1.y, paddle.width, paddle.height);
  ctx.fillRect(player2.x, player2.y, paddle.width, paddle.height);

  // Comet-style Pong ball and its short motion trail.
  const trailDirection = ball.vx >= 0 ? -1 : 1;
  const trail = ctx.createLinearGradient(
    ball.x + trailDirection * 2, ball.y,
    ball.x + trailDirection * 34, ball.y - ball.vy * 2
  );
  trail.addColorStop(0, "rgba(255,255,255,.8)");
  trail.addColorStop(1, "rgba(255,255,255,0)");
  ctx.strokeStyle = trail;
  ctx.lineWidth = ball.radius * 1.5;
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y);
  ctx.lineTo(ball.x + trailDirection * 34, ball.y - ball.vy * 2);
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

draw();
loop();
