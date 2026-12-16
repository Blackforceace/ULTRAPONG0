const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const score1El = document.getElementById("score1");
const score2El = document.getElementById("score2");
const messageEl = document.getElementById("message");
const startButton = document.getElementById("startButton");
const W = canvas.width, H = canvas.height;
const paddle = { width: 12, height: 92, speed: 6 };
const player1 = { x: 24, y: H / 2 - 46, score: 0 };
const player2 = { x: W - 36, y: H / 2 - 46, score: 0 };
const ball = { x: W / 2, y: H / 2, radius: 8, vx: 5, vy: 3 };
const keys = {};
let running = false, gameOver = false;
const winningScore = 7;

document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (["ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
  if (e.code === "Space" && !running && !gameOver) startGame();
});
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);
startButton.addEventListener("click", startGame);

function resetBall(direction = 1) {
  ball.x = W / 2; ball.y = H / 2;
  ball.vx = 5 * direction;
  ball.vy = (Math.random() > .5 ? 1 : -1) * (2 + Math.random() * 2);
}
function startGame() {
  if (gameOver) {
    player1.score = 0; player2.score = 0;
    score1El.textContent = "0"; score2El.textContent = "0";
    gameOver = false;
  }
  resetBall(Math.random() > .5 ? 1 : -1);
  running = true; messageEl.textContent = "GAME ON!";
}
function scorePoint(player) {
  player.score++;
  score1El.textContent = player1.score;
  score2El.textContent = player2.score;
  if (player.score >= winningScore) {
    running = false; gameOver = true;
    messageEl.textContent = player === player1 ? "PLAYER 1 WINS!" : "PLAYER 2 WINS!";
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
  ball.x += ball.vx; ball.y += ball.vy;
  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= H) ball.vy *= -1;
  const leftHit = ball.vx < 0 && ball.x - ball.radius <= player1.x + paddle.width &&
    ball.x + ball.radius >= player1.x && ball.y >= player1.y && ball.y <= player1.y + paddle.height;
  const rightHit = ball.vx > 0 && ball.x + ball.radius >= player2.x &&
    ball.x - ball.radius <= player2.x + paddle.width && ball.y >= player2.y && ball.y <= player2.y + paddle.height;
  if (leftHit) {
    ball.x = player1.x + paddle.width + ball.radius;
    ball.vx = Math.min(Math.abs(ball.vx) * 1.06, 10);
    ball.vy += ((ball.y - (player1.y + paddle.height / 2)) / (paddle.height / 2)) * 1.8;
  }
  if (rightHit) {
    ball.x = player2.x - ball.radius;
    ball.vx = -Math.min(Math.abs(ball.vx) * 1.06, 10);
    ball.vy += ((ball.y - (player2.y + paddle.height / 2)) / (paddle.height / 2)) * 1.8;
  }
  if (ball.x < 0) scorePoint(player2);
  if (ball.x > W) scorePoint(player1);
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "#666"; ctx.setLineDash([10, 12]); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "white";
  ctx.fillRect(player1.x, player1.y, paddle.width, paddle.height);
  ctx.fillRect(player2.x, player2.y, paddle.width, paddle.height);
  ctx.shadowColor = "white"; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}
function loop() { update(); draw(); requestAnimationFrame(loop); }
draw(); loop();
