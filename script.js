/* ===== PARTICLE BACKGROUND ===== */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = Math.floor(window.innerWidth / 8);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let scrollY = window.scrollY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  window.addEventListener('scroll', () => {
    let newScrollY = window.scrollY;
    let deltaY = newScrollY - scrollY;
    scrollY = newScrollY;

    document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);

    particles.forEach(p => {
      p.y -= deltaY * (p.size * 0.2);
    });
  });

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() > 0.85 ? (Math.random() * 0.5 + 0.5) : (Math.random() * 0.3 + 0.1);
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        this.x -= (dx / dist) * force * 1.5;
        this.y -= (dy / dist) * force * 1.5;
      }

      if (this.x < -50) this.x = canvas.width + 50;
      if (this.x > canvas.width + 50) this.x = -50;
      if (this.y < -50) this.y = canvas.height + 50;
      if (this.y > canvas.height + 50) this.y = -50;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 168, 76, ${this.opacity})`;
      if (this.opacity > 0.6) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(201, 168, 76, 0.8)';
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(201, 168, 76, ${0.08 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ===== CUSTOM CURSOR ===== */
(function initCursor() {
  if (window.innerWidth < 768) return;

  const cursorAura = document.createElement('div');
  cursorAura.className = 'custom-cursor-aura';
  document.body.appendChild(cursorAura);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    cursorAura.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(updateCursor);
  }
  requestAnimationFrame(updateCursor);

  document.querySelectorAll('a, button, .btn, .btn-submit, .skill-pill, .project-card, .contact-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorAura.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
      cursorAura.classList.remove('active');
    });
  });
})();

/* ===== NAVBAR SCROLL & ACTIVE LINK ===== */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('.section, #hero');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active');
    });
  });
})();

/* ===== MOBILE MENU ===== */
(function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const overlay = document.querySelector('.mobile-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-menu a');

  function closeMenu() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isActive = mobileMenu.classList.contains('active');
    if (isActive) { closeMenu(); }
    else {
      hamburger.classList.add('active');
      mobileMenu.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  });

  overlay.addEventListener('click', closeMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));
})();

/* ===== TYPEWRITER EFFECT ===== */
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  const phrases = [
    "I Don't Just Predict the Future — I Build It.",
    "Always evolving. Always building. Never settling."
  ];
  let phraseIndex = 0, charIndex = 0, isDeleting = false;

  function type() {
    const current = phrases[phraseIndex];
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex--);
      if (charIndex < 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 30);
    } else {
      el.textContent = current.substring(0, charIndex++);
      if (charIndex > current.length) {
        isDeleting = true;
        setTimeout(type, 2000);
        return;
      }
      setTimeout(type, 50);
    }
  }
  type();
})();

/* ===== SCROLL REVEAL ANIMATIONS ===== */
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target.hasAttribute('data-stagger-children')) {
          const delayOffset = parseInt(entry.target.getAttribute('data-stagger-delay')) || 0;
          const children = entry.target.querySelectorAll('.reveal-stagger, .reveal-left');
          children.forEach((child, i) => {
            setTimeout(() => child.classList.add('active'), delayOffset + i * 150);
          });
        }
        entry.target.classList.add('active');
      } else {
        entry.target.classList.remove('active');
        if (entry.target.hasAttribute('data-stagger-children')) {
          const children = entry.target.querySelectorAll('.reveal-stagger, .reveal-left');
          children.forEach(child => child.classList.remove('active'));
        }
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -15% 0px' });

  document.querySelectorAll('#hero, .reveal, .reveal-left, .reveal-scale, [data-stagger-children]').forEach(el => observer.observe(el));
})();

/* ===== SMOOTH SCROLL FOR ALL NAV LINKS ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ===== EXACT HERO TIMELINE ANIMATION ===== */
(function initHeroTimeline() {
  const ring = document.getElementById('heroRing');
  const photo = document.getElementById('heroPhoto');
  const hero = document.getElementById('hero');
  
  if (!ring || !photo) return;

  let currentRotation = 0;
  let currentSpeed = 0;
  let ringScale = 0.8;
  let ringOpacity = 0;
  
  let phase = 'init';
  
  // Page Loads (0.0s)

  // Ring fades + scales in (0.1s)
  setTimeout(() => { 
    phase = 'appear'; 
  }, 100);

  // Accelerates into fast spin (0.4s)
  setTimeout(() => { 
    phase = 'accelerate'; 
  }, 400);

  // Peak speed & glow blazing (1.0s)
  setTimeout(() => { 
    phase = 'peak'; 
    ring.classList.add('glow-blazing'); 
  }, 1000);

  // Decelerates & photo reveals (1.8s)
  setTimeout(() => { 
    phase = 'decelerate'; 
    ring.classList.remove('glow-blazing');
    photo.classList.add('revealed'); 
  }, 1800);

  // Ring stops & flares once (2.8s)
  setTimeout(() => { 
    phase = 'stop'; 
    currentSpeed = 0;
    ring.classList.add('glow-blazing'); // Ring glows brightly once the photo fully reveals
    setTimeout(() => ring.classList.remove('glow-blazing'), 600);
  }, 2800);

  // Seamlessly transitions to idle rotation (3.0s)
  setTimeout(() => { 
    phase = 'idle'; 
  }, 3000);

  let lastScrollY = window.scrollY;
  let currentDirection = 1; // 1 = clockwise, -1 = anti-clockwise

  function animateRing() {
    let targetSpeed = 0;
    let isExiting = false;
    let extraSpeed = 0;

    if (hero) {
      let currentScrollY = window.scrollY;
      let deltaY = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      // Track scroll direction: down = anti-clockwise (-1), up = clockwise (1)
      if (deltaY > 0) currentDirection = -1;
      else if (deltaY < 0) currentDirection = 1;

      // Calculate extra speed based strictly on how fast they are scrolling
      extraSpeed = Math.abs(deltaY) * 0.15; // Velocity multiplier
      if (extraSpeed > 25) extraSpeed = 25; // Speed limit

      let scrollPercent = currentScrollY / hero.offsetHeight;
      if (scrollPercent > 0.8) isExiting = true;
    }

    if (phase === 'appear') {
      ringOpacity += (1 - ringOpacity) * 0.2;
      ringScale += (1 - ringScale) * 0.2;
    } else if (phase === 'accelerate') {
      currentSpeed += (22 - currentSpeed) * 0.05; // Fixed clockwise for intro
    } else if (phase === 'peak') {
      currentSpeed = 22;
    } else if (phase === 'decelerate') {
      currentSpeed *= 0.94; // Friction
    } else if (phase === 'stop') {
      currentSpeed = 0;
    } else if (phase === 'idle') {
      // Base normal speed is 0.5, applied in the last recorded direction
      targetSpeed = (0.5 + extraSpeed) * currentDirection;
      currentSpeed += (targetSpeed - currentSpeed) * 0.1; // Smooth momentum
      
      // Scroll Exit Logic
      if (isExiting && !photo.classList.contains('exited')) {
        photo.classList.remove('revealed');
        photo.classList.add('exited');
        phase = 'exit';
      }
    } else if (phase === 'exit') {
      // Extra acceleration when collapsing off screen
      targetSpeed = (0.5 + extraSpeed + 5) * currentDirection;
      currentSpeed += (targetSpeed - currentSpeed) * 0.1;
      
      ringScale *= 0.92; // Collapse
      ringOpacity *= 0.85; // Fade out
       
      if (!isExiting) { // User scrolled back up
        phase = 'idle';
        photo.classList.remove('exited');
        photo.classList.add('revealed');
        ringOpacity = 1;
        ringScale = 1;
      }
    }

    if (phase !== 'exit' && phase !== 'init') {
      ringScale = Math.min(ringScale, 1);
      ringOpacity = Math.min(ringOpacity, 1);
    }

    currentRotation += currentSpeed;
    
    // Apply calculated properties smoothly without overwriting CSS pulse animations
    ring.style.transform = `scale(${ringScale}) rotate(${currentRotation}deg)`;
    ring.style.opacity = ringOpacity;
    
    requestAnimationFrame(animateRing);
  }

  requestAnimationFrame(animateRing);
})();
