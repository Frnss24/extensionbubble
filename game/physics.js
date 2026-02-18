export class Ball {
  constructor(x, y, radius, canvas) {
    this.canvas = canvas;

    this.x = x;
    this.y = y;
    this.radius = radius;

    this.dx = (Math.random() - 0.5) * 4;
    this.dy = Math.random() * 4;

    this.gravity = 0.5;

    this.scale = 1;
    this.isExploding = false;

    this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
  }

  draw(ctx) {
    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, this.scale);

    // Soft subtle shadow (lebih calm di background putih)
    ctx.shadowBlur = 6;
    ctx.shadowColor = "rgba(0,0,0,0.08)";

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);

    // Soft radial highlight
    const gradient = ctx.createRadialGradient(
      -this.radius * 0.3,
      -this.radius * 0.3,
      this.radius * 0.2,
      0,
      0,
      this.radius
    );

    gradient.addColorStop(0, "rgba(255,255,255,0.6)");
    gradient.addColorStop(1, this.color);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  update(ctx) {
    // Gravity
    this.dy += this.gravity;

    // Movement
    this.x += this.dx;
    this.y += this.dy;

    // Bounce bottom
    if (this.y + this.radius > this.canvas.height) {
      this.y = this.canvas.height - this.radius;
      this.dy *= -0.8;

      // sedikit friction horizontal biar natural
      this.dx *= 0.98;
    }

    // Bounce side walls
    if (
      this.x + this.radius > this.canvas.width ||
      this.x - this.radius < 0
    ) {
      this.dx *= -1;
    }

    // Smooth explode animation
    if (this.isExploding) {
      this.scale += 0.08; // lebih smooth dari 0.1
    }

    this.draw(ctx);
  }
}