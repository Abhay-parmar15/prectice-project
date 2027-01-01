/* ==========================================================================
   Dynamic Motion Engine
   - Scroll-reveal IntersectionObserver with tasteful stagger
   - Top silk scroll progress ribbon
   - Subtle ambient twinkling sparkles
   - Desktop 3D parallax tilt on hero floral frame
   - Delicate cursor stardust trail (desktop pointer only)
   - Heart-pop micro-burst on Polaroid favorite click
   ========================================================================== */

let revealObserver = null;

export function initScrollRibbon() {
  const ribbon = document.getElementById('scrollRibbon');
  if (!ribbon) return;

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    ribbon.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

export function initSparkles(container, count = 18) {
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  container.innerHTML = '';
  const glyphs = ['✦', '✧', '·', '⋆'];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle-dot';
    el.textContent = glyphs[i % glyphs.length];
    el.style.left = `${Math.random() * 96 + 2}%`;
    el.style.top = `${Math.random() * 94 + 3}%`;
    el.style.setProperty('--sp-size', `${9 + Math.random() * 11}px`);
    el.style.setProperty('--sp-dur', `${3.4 + Math.random() * 3.8}s`);
    el.style.setProperty('--sp-delay', `${-Math.random() * 5}s`);
    el.style.setProperty('--sp-alpha', `${0.32 + Math.random() * 0.48}`);
    container.appendChild(el);
  }
}

export function observeReveals(selector = '.chapter-card, .polaroid-card, .timeline-item') {
  const items = Array.from(document.querySelectorAll(selector));
  if (!items.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
  }

  items.forEach((el, idx) => {
    if (el.classList.contains('is-revealed')) return;
    el.classList.add('reveal-item');
    el.style.setProperty('--reveal-delay', `${Math.min(idx % 6, 5) * 65}ms`);
    revealObserver.observe(el);
  });
}

export function initHeroTilt() {
  const frame = document.querySelector('.hero-frame-outer');
  if (!frame) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  frame.classList.add('tilt-target');

  frame.addEventListener('mousemove', (e) => {
    const rect = frame.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    frame.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-2px)`;
  });

  frame.addEventListener('mouseleave', () => {
    frame.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0)';
  });
}

export function initCursorSparkles() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let last = 0;
  const glyphs = ['✦', '·', '♡', '✧'];

  window.addEventListener(
    'pointermove',
    (e) => {
      const now = performance.now();
      if (now - last < 95) return;
      last = now;

      const el = document.createElement('span');
      el.className = 'cursor-sparkle';
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.style.color = Math.random() < 0.45 ? '#D6AE88' : '#C97991';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 880);
    },
    { passive: true }
  );
}

export function burstHeartsAt(x, y) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const offsets = [-18, -6, 8, 20];
  offsets.forEach((hx, i) => {
    const el = document.createElement('span');
    el.className = 'heart-pop';
    el.textContent = i % 2 === 0 ? '♥' : '♡';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--hx', `${hx}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  });
}
