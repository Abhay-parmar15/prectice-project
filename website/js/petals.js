/* ==========================================================================
   Delicate Floating Rose Petals & Celebratory Confetti Canvas
   ========================================================================== */

const PETAL_COLORS = ['#F8DDE5', '#ECA7BB', '#F2C1CF', '#DF93A9', '#FCECF0'];

export function spawnRosePetals(container, count = 18) {
  if (!container) return;
  container.innerHTML = '';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = prefersReduced ? 6 : count;

  for (let i = 0; i < total; i++) {
    const el = document.createElement('span');
    el.className = 'petal';

    const size = 12 + Math.random() * 14;
    const left = Math.random() * 100;
    const duration = 11 + Math.random() * 12;
    const delay = -Math.random() * 20;
    const drift = (Math.random() - 0.5) * 140;
    const opacity = 0.42 + Math.random() * 0.42;
    const color = PETAL_COLORS[i % PETAL_COLORS.length];

    el.style.left = `${left}%`;
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay = `${delay}s`;
    el.style.setProperty('--p-drift', `${drift}px`);
    el.style.setProperty('--p-opacity', `${opacity}`);

    el.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2C7 5.5 3 10.5 4.5 16C6 21 11.5 22 12 22C12.5 22 18 21 19.5 16C21 10.5 17 5.5 12 2Z"
              fill="${color}" />
        <path d="M12 4.5C9.5 8 8 12.5 9.5 17.5" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="0.9" stroke-linecap="round"/>
      </svg>
    `;
    container.appendChild(el);
  }
}

export class ConfettiBurst {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.particles = [];
    this.raf = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire(originX = window.innerWidth / 2, originY = window.innerHeight * 0.45, count = 130) {
    if (!this.ctx) return;
    const palette = ['#F8DDE5', '#ECA7BB', '#C97991', '#8D5268', '#D6AE88', '#FFF7F4', '#EED8C2'];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9.5;
      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2 + Math.random() * 5),
        size: 5 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: palette[i % palette.length],
        shape: Math.random() < 0.25 ? 'heart' : Math.random() < 0.55 ? 'rect' : 'circle',
        alpha: 1,
        life: 0,
        maxLife: 110 + Math.random() * 75
      });
    }

    if (!this.raf) this.animate();
  }

  drawHeart(ctx, size) {
    const s = size * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.4, s * 0.7, 0, s * 1.5);
    ctx.bezierCurveTo(s * 1.4, s * 0.7, s, -s * 0.4, 0, s * 0.4);
    ctx.fill();
  }

  animate() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles = this.particles.filter((p) => p.life < p.maxLife);

    for (const p of this.particles) {
      p.life += 1;
      p.vy += 0.14;
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.8));

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.5);
      } else if (p.shape === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.drawHeart(this.ctx, p.size);
      }

      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.raf = requestAnimationFrame(() => this.animate());
    } else {
      this.raf = null;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}
