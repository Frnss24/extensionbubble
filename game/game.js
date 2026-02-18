import { Ball } from "./physics.js";

/* =========================
   DOM ELEMENTS
========================= */
const waveDisplay = document.getElementById("wave");
const zenToggle = document.getElementById("zenToggle");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");

/* =========================
   THEME DETECTION
========================= */
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(e) {
  if (e.matches) {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
}

applyTheme(prefersDark);
prefersDark.addEventListener("change", applyTheme);

/* =========================
   AUDIO
========================= */
const popSound = new Audio("../assets/pop.mp3");
popSound.volume = 0.4;

/* =========================
   CANVAS SETUP
========================= */
canvas.width = 360;
canvas.height = 260;

/* =========================
   STATE
========================= */
let score = 0;
let particles = [];
let balls = [];

let wave = 1;
let waveSize = 10;
let isZenMode = false;

/* =========================
   ZEN MODE
========================= */
zenToggle.addEventListener("click", () => {
  isZenMode = !isZenMode;
  zenToggle.classList.toggle("active");
  popSound.volume = isZenMode ? 0.2 : 0.4;
});

/* =========================
   SPAWN SYSTEM
========================= */
function spawnBall() {
  const ball = new Ball(
    Math.random() * canvas.width,
    50,
    15 + Math.random() * 25,
    canvas
  );

  const speedMultiplier = 1 + wave * 0.05;
  ball.dx *= speedMultiplier;
  ball.dy *= speedMultiplier;

  balls.push(ball);
}

function spawnWave() {
  waveSize = 8 + wave * 2;

  for (let i = 0; i < waveSize; i++) {
    spawnBall();
  }

  if (waveDisplay) {
    waveDisplay.textContent = wave;
  }

  wave++;
}

/* =========================
   PARTICLE CLASS
========================= */
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 5 + 2;

    const speedMultiplier = isZenMode ? 3 : 6;

    this.speedX = (Math.random() - 0.5) * speedMultiplier;
    this.speedY = (Math.random() - 0.5) * speedMultiplier;

    this.alpha = 1;
    this.color = color;
  }

  update(ctx) {
    this.x += this.speedX;
    this.y += this.speedY;
    this.alpha -= isZenMode ? 0.01 : 0.02;

    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/* =========================
   ANIMATION LOOP
========================= */
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  balls.forEach(ball => {
    ball.gravity = isZenMode ? 0.1 : 0.5;
    ball.update(ctx);
  });

  balls = balls.filter(ball => ball.scale < 2);

  if (balls.length === 0) {
    spawnWave();
  }

  particles = particles.filter(p => p.alpha > 0);
  particles.forEach(p => p.update(ctx));

  requestAnimationFrame(animate);
}

/* =========================
   CLICK EVENT (FINAL FIXED)
========================= */
canvas.addEventListener("click", function (e) {

  const rect = canvas.getBoundingClientRect();

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const mouseX = (e.clientX - rect.left) * scaleX;
  const mouseY = (e.clientY - rect.top) * scaleY;

  for (let i = balls.length - 1; i >= 0; i--) {

    const ball = balls[i];

    const dx = mouseX - ball.x;
    const dy = mouseY - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const scaledRadius = ball.radius * ball.scale;

    if (distance <= scaledRadius + 2 && !ball.isExploding) {

      ball.isExploding = true;

      popSound.currentTime = 0;
      popSound.play();

      for (let j = 0; j < 20; j++) {
        particles.push(new Particle(ball.x, ball.y, ball.color));
      }

      score++;
      scoreDisplay.textContent = score;

      break;
    }
  }
});

/* =========================
   INIT
========================= */
spawnWave();
animate();