/* ═══════════════════════════════════════════════════════════════════════
   SOMASRI S — PERSONAL PORTFOLIO SCRIPTS
   Unified Navigation, Scroll Reveal, Flagship Tabs & Case Study Modal
   ═══════════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ── 0. Desktop Cursor Glow ── */
  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && !prefersReducedMotion && isFinePointer) {
    window.addEventListener('pointermove', (e) => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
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

  /* ── 2. Header Scroll State, Scroll Progress & Active Section Spy ── */
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scroll-progress');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

  function handleScroll() {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle('scrolled', scrollY > 12);

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
      progressBar.style.width = `${progress}%`;
    }

    if (sections.length && navLinks.length) {
      let currentId = '';
      sections.forEach(sec => {
        if (scrollY >= sec.offsetTop - 130) currentId = sec.id;
      });
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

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
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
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
      erpTabBtns.forEach(b => b.classList.remove('active'));
      erpPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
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
