/* ═══════════════════════════════════════════════════════════════════════
   SOMASRI S — PERSONAL PORTFOLIO SCRIPTS
   Unified Navigation, Scroll Reveal, Flagship Tabs & Case Study Modal
   ═══════════════════════════════════════════════════════════════════════ */

// Activate async-loaded stylesheets without inline onload handlers (CSP-safe)
// Scheduled via rAF to avoid forcing synchronous style recalc before initial measurements
requestAnimationFrame(() => {
  document.querySelectorAll('link[data-async-css]').forEach((link) => {
    link.media = 'all';
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ── 0. Desktop Cursor Glow (composited transform via rAF) ── */
  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && !prefersReducedMotion && isFinePointer) {
    let glowX = 0, glowY = 0, glowRaf = 0;
    window.addEventListener('pointermove', (e) => {
      glowX = e.clientX;
      glowY = e.clientY;
      if (!glowRaf) {
        glowRaf = requestAnimationFrame(() => {
          glowRaf = 0;
          cursorGlow.style.opacity = '1';
          cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
        });
      }
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  /* ── Shared Section Palette & Layout Cache (avoids forced reflows on scroll) ── */
  let targetRgb = [56, 189, 248];
  const sectionPalettes = {
    home: [56, 189, 248],         // Sky Cyan
    about: [99, 102, 241],        // Indigo
    skills: [56, 189, 248],       // Cyan Constellation
    projects: [52, 211, 153],     // Emerald Tech
    achievements: [251, 191, 36], // Warm Gold Accent
    education: [56, 189, 248],    // Sky
    contact: [52, 211, 153]       // Emerald Closing
  };
  let scrollFactor = 0;

  /* ── 0b. Global Interactive Atmosphere Canvas (Particles, Network, Light Trails, Section-Aware Palette) ── */
  const atmoCanvas = document.getElementById('atmosphere-canvas');
  if (atmoCanvas && !prefersReducedMotion) {
    const ctx = atmoCanvas.getContext('2d');
    const isMobile = window.innerWidth < 768;
    let width = 0, height = 0;
    let pointer = { x: null, y: null };
    let isTabVisible = !document.hidden;

    let currentRgb = [56, 189, 248];

    const particleCount = isMobile ? 14 : 44;
    const particles = [];
    const trails = [];

    function resizeAtmo() {
      width = atmoCanvas.width = window.innerWidth;
      height = atmoCanvas.height = window.innerHeight;
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.8 + 0.8,
          alpha: Math.random() * 0.45 + 0.2,
          depth: Math.random() * 0.6 + 0.4
        });
      }
    }

    function spawnTrail() {
      if (isMobile || trails.length >= 2) return;
      const fromLeft = Math.random() > 0.5;
      trails.push({
        x: fromLeft ? -80 : width + 80,
        y: Math.random() * height * 0.85,
        vx: (fromLeft ? 1 : -1) * (Math.random() * 1.1 + 0.9),
        vy: (Math.random() - 0.5) * 0.45,
        len: Math.random() * 90 + 70,
        life: 0,
        maxLife: 240
      });
    }

    const startAtmo = () => {
      resizeAtmo();
      initParticles();
      requestAnimationFrame(renderAtmo);
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(startAtmo, { timeout: 1200 });
    } else {
      setTimeout(startAtmo, 300);
    }
    window.addEventListener('resize', () => {
      resizeAtmo();
      initParticles();
    }, { passive: true });

    if (isFinePointer) {
      window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }, { passive: true });
      document.addEventListener('mouseleave', () => {
        pointer.x = null;
        pointer.y = null;
      });
    }

    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
    });

    function renderAtmo() {
      if (isTabVisible && ctx) {
        ctx.clearRect(0, 0, width, height);

        // Smoothly lerp section-aware RGB accent
        for (let c = 0; c < 3; c++) {
          currentRgb[c] += (targetRgb[c] - currentRgb[c]) * 0.03;
        }
        const [r, g, b] = currentRgb.map(Math.round);

        // Occasional glowing light trails
        if (Math.random() < 0.008) spawnTrail();
        for (let t = trails.length - 1; t >= 0; t--) {
          const tr = trails[t];
          tr.x += tr.vx;
          tr.y += tr.vy;
          tr.life++;
          const fade = Math.sin((tr.life / tr.maxLife) * Math.PI);
          const grad = ctx.createLinearGradient(tr.x, tr.y, tr.x - tr.vx * tr.len * 0.6, tr.y - tr.vy * tr.len * 0.6);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(0.32 * fade).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.beginPath();
          ctx.moveTo(tr.x, tr.y);
          ctx.lineTo(tr.x - tr.vx * tr.len * 0.6, tr.y - tr.vy * tr.len * 0.6);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (tr.life >= tr.maxLife) trails.splice(t, 1);
        }

        // Particles + network lines
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          const drawY = (p.y - (scrollFactor * p.depth)) % height;
          const py = drawY < 0 ? drawY + height : drawY;

          // Subtle mouse repulsion/attraction
          if (pointer.x !== null && !isMobile) {
            const mdx = pointer.x - p.x;
            const mdy = pointer.y - py;
            const mDist = Math.hypot(mdx, mdy);
            if (mDist < 175 && mDist > 1) {
              p.x += (mdx / mDist) * 0.14;
              p.y += (mdy / mDist) * 0.14;
              ctx.beginPath();
              ctx.moveTo(p.x, py);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${((1 - mDist / 175) * 0.22).toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
          ctx.fill();

          const maxLink = isMobile ? 95 : 135;
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const qDrawY = (q.y - (scrollFactor * q.depth)) % height;
            const qy = qDrawY < 0 ? qDrawY + height : qDrawY;
            const dist = Math.hypot(p.x - q.x, py - qy);
            if (dist < maxLink) {
              ctx.beginPath();
              ctx.moveTo(p.x, py);
              ctx.lineTo(q.x, qy);
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${((1 - dist / maxLink) * 0.13).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(renderAtmo);
    }
  }

  /* ── 1. Mobile Navigation ── */
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('open');
    });

    primaryNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ── 2. Header Scroll State, Scroll Progress & Active Section Spy (Reflow-Free) ── */
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scroll-progress');
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];

  let cachedDocHeight = 0;
  let cachedWinHeight = window.innerHeight;
  let cachedSections = [];
  let scrollRaf = 0;

  function measureLayout() {
    // Batch all DOM reads together before any writes
    cachedWinHeight = window.innerHeight;
    cachedDocHeight = Math.max(document.documentElement.scrollHeight - cachedWinHeight, 1);
    cachedSections = sections.map(sec => ({ id: sec.id, top: sec.offsetTop }));
  }

  function applyScrollVisuals() {
    scrollRaf = 0;
    const scrollY = window.scrollY;
    scrollFactor = scrollY * 0.04;

    if (header) header.classList.toggle('scrolled', scrollY > 12);

    if (progressBar && cachedDocHeight > 0) {
      const ratio = Math.min(Math.max(scrollY / cachedDocHeight, 0), 1);
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (cachedSections.length) {
      let currentId = 'home';
      const navThreshold = scrollY + 130;
      const atmoThreshold = scrollY + cachedWinHeight * 0.45;
      let atmoId = 'home';
      for (let i = 0; i < cachedSections.length; i++) {
        const s = cachedSections[i];
        if (navThreshold >= s.top) currentId = s.id;
        if (atmoThreshold >= s.top) atmoId = s.id;
      }
      if (sectionPalettes[atmoId]) targetRgb = sectionPalettes[atmoId];
      for (let i = 0; i < navLinks.length; i++) {
        navLinks[i].classList.toggle('active', navLinks[i].getAttribute('href') === `#${currentId}`);
      }
    }
  }

  function onScroll() {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(applyScrollVisuals);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measureLayout();
    onScroll();
  }, { passive: true });
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => { measureLayout(); applyScrollVisuals(); }, { timeout: 400 });
  } else {
    setTimeout(() => { measureLayout(); applyScrollVisuals(); }, 100);
  }

  /* ── 3. Consistent Staggered Scroll Reveals & Education Timeline ── */
  const revealEls = document.querySelectorAll('.reveal, .edu-timeline');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    document.querySelectorAll('.skills-grid, .projects-list, .achievements-grid').forEach(group => {
      group.querySelectorAll('.reveal').forEach((child, idx) => {
        child.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
      });
    });

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ── 3b. Subtle 3D Tilt on Achievement Cards (Desktop Fine Pointer) ── */
  if (!prefersReducedMotion && isFinePointer) {
    document.querySelectorAll('.award-tilt').forEach(card => {
      let rect = null;
      let tiltRaf = 0;
      let lastX = 0, lastY = 0;
      card.addEventListener('pointerenter', () => {
        rect = card.getBoundingClientRect();
      }, { passive: true });
      card.addEventListener('pointermove', (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        lastX = e.clientX;
        lastY = e.clientY;
        if (!tiltRaf) {
          tiltRaf = requestAnimationFrame(() => {
            tiltRaf = 0;
            if (!rect) return;
            const px = (lastX - rect.left) / rect.width;
            const py = (lastY - rect.top) / rect.height;
            card.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
            card.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
          });
        }
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        rect = null;
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ── 4. Flagship FoodFactoryERP Module Preview Tabs ── */
  const erpTabBtns = document.querySelectorAll('.erp-tab-btn');
  const erpPanels = document.querySelectorAll('.erp-panel');
  erpTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.erpTab;
      erpTabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      erpPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const panel = document.getElementById(`erp-panel-${target}`);
      if (panel) panel.classList.add('active');
    });
  });

  /* ── 5. Project Case Details Modal (Projects 02 - 07) ── */
  const projectData = {
    hotel: {
      eyebrow: '02 // HOSPITALITY & MOBILE SYSTEMS',
      title: 'Business Hotel Companion / Business Hotel OS',
      summary: 'A cross-platform hotel management ecosystem pairing a guest-facing mobile companion app with a staff-side operating system for real-time room operations, service requests, and communication.',
      contribution: 'Designed and built the mobile UI with React Native & Expo, integrated the Express.js REST API, and structured the PostgreSQL schema for room and reservation management.',
      features: [
        'Real-time room availability and reservation status tracking',
        'Guest mobile companion with instant service request workflows',
        'Staff operations dashboard with live request notifications',
        'Role-based authentication separating guest and staff actions'
      ],
      stack: ['React Native', 'Expo', 'Node.js', 'Express.js', 'PostgreSQL']
    },
    revive: {
      eyebrow: '03 // FINTECH & AI AGENTS',
      title: 'REVIVE AI — FinTech Revenue Recovery Agent',
      summary: 'An AI-powered FinTech agent that detects at-risk revenue streams, predicts customer churn patterns, and surfaces automated recovery recommendations for finance and operations teams.',
      contribution: 'Built the Python ML prediction pipeline, designed the React analytics dashboard for revenue insights, and connected backend ingestion via Express.js APIs.',
      features: [
        'AI-driven churn and revenue risk prediction scoring',
        'Automated recovery workflow recommendations',
        'Structured financial data pipeline integration',
        'Interactive analytics dashboard for revenue operations'
      ],
      stack: ['Python', 'AI / ML', 'React', 'Node.js', 'Express.js']
    },
    privasight: {
      eyebrow: '04 // HEALTHCARE & PRIVACY ML',
      title: 'PrivaSight — Privacy-Preserving Healthcare ML',
      summary: 'A privacy-first machine learning framework for healthcare analytics. Applies differential privacy and federated learning techniques so models train on sensitive patient data without centralizing raw records.',
      contribution: 'Implemented differential privacy mechanisms in Python, engineered the data anonymisation pipeline, and built the evaluation framework for healthcare datasets.',
      features: [
        'Differential privacy noise injection in ML training loops',
        'Federated learning workflow without centralizing patient records',
        'Healthcare dataset anonymisation and preprocessing',
        'Model performance benchmarking under strict privacy budgets'
      ],
      stack: ['Python', 'Machine Learning', 'Differential Privacy', 'Federated Learning']
    },
    qibr: {
      eyebrow: '05 // COMPILERS & DATA ENGINEERING',
      title: 'QiBR QGate — Alteryx-to-Python Converter',
      summary: 'A code translation engine that parses Alteryx workflow XML definitions and compiles them into clean, executable Python scripts using Abstract Syntax Tree (AST) transformations.',
      contribution: 'Built the Alteryx XML parser, designed the AST transformation layer, and implemented Python code generation for core Alteryx data processing tools.',
      features: [
        'Automated Alteryx workflow XML parsing and node graph extraction',
        'AST-based intermediate representation and code translation',
        'Clean Python script generation using pandas & numpy equivalents',
        'Validation layer verifying translated workflow correctness'
      ],
      stack: ['Python', 'TypeScript', 'AST Parsing', 'XML']
    },
    aire: {
      eyebrow: '06 // EDTECH & DIGITAL PUBLIC INFRASTRUCTURE',
      title: 'AIRE — APAAR ID-Based Student Data Management',
      summary: 'A centralized academic data management platform leveraging government-linked APAAR (Academic Bank of Credits) IDs for unified student identity, credit tracking, and cross-institution record sharing.',
      contribution: 'Designed the full-stack architecture, built the React student and admin portals, and implemented the Express.js API and MySQL schema for APAAR ID integration.',
      features: [
        'APAAR ID-linked student academic record management',
        'Credit accumulation tracking across institutions',
        'Role-separated student and institutional admin portals',
        'Bulk student enrollment and academic report generation'
      ],
      stack: ['React', 'Node.js', 'Express.js', 'MySQL']
    },
    campuscare: {
      eyebrow: '07 // CAMPUS ITSM · TECHFEST HACKATHON WINNER',
      title: 'CampusCare — Campus Help Desk & ITSM Platform',
      summary: 'A full-stack IT Service Management (ITSM) pnpm monorepo for campus environments—managing IT support tickets, incidents, assets, SLAs, workflow automation, and role-based access with 30 Prisma models and 20 backend feature modules.',
      contribution: 'Built in team collaboration (Snehan S, Rishabh M, Somasri S) for the TechFest Internal Hackathon at Bannari Amman Institute of Technology; contributed to the feature-based React/TypeScript frontend, Express 5 REST modules, and PostgreSQL/Prisma workflows.',
      features: [
        'End-to-end ticket, incident, asset, and SLA lifecycle management',
        'Real-time updates via Socket.IO and VAPID web-push notifications',
        'Granular Temporary Privilege Escalation (GTPE) and RBAC guards',
        'Shared @campuscare/* workspace packages with Zod end-to-end validation'
      ],
      stack: ['React 19', 'TypeScript', 'Express 5', 'Prisma 7', 'PostgreSQL', 'Socket.IO', 'Tailwind CSS 4']
    }
  };

  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalContribution = document.getElementById('modal-contribution');
  const modalFeatures = document.getElementById('modal-features');
  const modalStack = document.getElementById('modal-stack');

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modal) return;
    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalContribution.textContent = data.contribution;

    modalFeatures.innerHTML = '';
    data.features.forEach(f => {
      const li = document.createElement('li');
      li.textContent = f;
      modalFeatures.appendChild(li);
    });

    modalStack.innerHTML = '';
    data.stack.forEach(s => {
      const span = document.createElement('span');
      span.className = 'stack-tag';
      span.textContent = s;
      modalStack.appendChild(span);
    });

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-project-modal]').forEach(btn => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.projectModal));
  });
  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeProjectModal();
    });
  }

  /* ── 6. Contact Form Handler ── */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (form && formStatus) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !email || !message) {
        formStatus.textContent = 'Please complete your name, email, and message.';
        formStatus.className = 'form-note error';
        return;
      }
      const subject = encodeURIComponent(`Portfolio Enquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:somasri7300@gmail.com?subject=${subject}&body=${body}`;
      formStatus.textContent = 'Opening your default email client…';
      formStatus.className = 'form-note success';
    });
  }
});
