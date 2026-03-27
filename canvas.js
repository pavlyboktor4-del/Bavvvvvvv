/**
 * Living Entity Background - Organic Particle System
 */
class ParticleSystem {
  constructor() {
    this.canvas = document.getElementById('vitality-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 80;
    this.mouse = { x: -1000, y: -1000 };
    this.radius = 200; // Interaction radius
    this.isStatic = false;
    this.animationId = null;
    this.velocityMultiplier = 1;

    this.init();
    this.animate();
    this.handleResize();

    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  init() {
    this.handleResize();
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(new Particle(this.canvas.width, this.canvas.height));
    }
  }

  handleResize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setStatic(value) {
    this.isStatic = value;
    if (this.isStatic) {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      if (!this.animationId) {
        this.animate();
      }
    }
  }

  setVelocityMultiplier(multiplier) {
      this.velocityMultiplier = multiplier;
  }

  animate() {
    if (this.isStatic) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.update(this.mouse, this.radius, this.velocityMultiplier);
      p.draw(this.ctx);
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }
}

class Particle {
  constructor(width, height) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.baseX = this.x;
    this.baseY = this.y;
    this.size = Math.random() * 3 + 1;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5;
    this.color = 'rgba(168, 85, 247, 0.6)'; // Purple-ish
  }

  update(mouse, radius, velocityMultiplier) {
    // Autonomous Movement
    this.x += this.vx * velocityMultiplier;
    this.y += this.vy * velocityMultiplier;

    // Wrap around screen
    if (this.x < 0) this.x = window.innerWidth;
    if (this.x > window.innerWidth) this.x = 0;
    if (this.y < 0) this.y = window.innerHeight;
    if (this.y > window.innerHeight) this.y = 0;

    // Mouse Interaction (Repel/Attract)
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < radius) {
      const force = (radius - distance) / radius;
      const directionX = dx / distance;
      const directionY = dy / distance;
      
      // Repel effect
      this.x -= directionX * force * 5;
      this.y -= directionY * force * 5;
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

export const particleSystem = new ParticleSystem();
