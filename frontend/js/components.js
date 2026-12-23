/**
 * TRIPZEN Shared UI Components (Navbar, Footer & Session Sync)
 */
import { api } from './api.js';
import { escapeHtml, getSvgIcon } from './utils.js';

let currentUserCache = null;
let activeNavKey = null;
let navObserver = null;
let navListenersBound = false;
let scrollLockTimer = null;
let isProgrammaticScroll = false;

export async function getCurrentUser(force = false) {
  if (!force && currentUserCache !== null) return currentUserCache;
  try {
    const res = await api.get('/auth/me');
    currentUserCache = res?.data?.user || false;
  } catch (_) {
    currentUserCache = false;
  }
  return currentUserCache || null;
}

export function clearUserCache() {
  currentUserCache = null;
}

export function renderNavbar(activeKey = 'home', basePrefix = '') {
  const host = document.getElementById('site-navbar');
  if (!host) return;

  const p = basePrefix; // '' from index.html, '../' from pages/*.html

  const renderAuthSlot = (user) =>
    user
      ? `
      <a href="${p}pages/dashboard.html" class="btn btn-ghost btn-sm">My Trips</a>
      <a href="${p}pages/profile.html" class="btn btn-outline btn-sm">${escapeHtml(user.fullName.split(' ')[0] || 'Profile')}</a>
    `
      : `
      <a href="${p}pages/auth.html?mode=login" class="btn btn-ghost">Login</a>
      <a href="${p}pages/planner.html" class="btn btn-primary">Get Started</a>
    `;

  const isHeroHome = activeKey === 'home';
  host.className = isHeroHome ? 'navbar navbar-hero' : 'navbar';
  host.innerHTML = isHeroHome
    ? `
    <div class="container nav-inner-centered">
      <ul class="nav-links nav-group-left" id="navLinks">
        <li><a href="${p}index.html" data-nav="home">Home</a></li>
        <li><a href="${p}index.html#about" data-nav="about">About Us</a></li>
        <li><a href="${p}pages/destinations.html" data-nav="destinations">Explore Destinations</a></li>
        <li aria-hidden="true"><span class="nav-indicator" id="navIndicator"></span></li>
      </ul>

      <a href="${p}index.html" class="brand-logo" aria-label="TRIPZEN Home">
        <span class="brand-mark">${getSvgIcon('compass', 20)}</span>
        <span>TRIPZEN<span class="accent-dot">.</span></span>
      </a>

      <div class="nav-group-right">
        <ul class="nav-links">
          <li><a href="${p}index.html#how-it-works" data-nav="how-it-works">How It Works</a></li>
          <li><a href="${p}index.html#features" data-nav="features">Features</a></li>
        </ul>
        <div class="nav-actions" id="navActions">
          ${renderAuthSlot(currentUserCache || null)}
        </div>
        <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded="false">
          ${getSvgIcon('menu', 22)}
        </button>
      </div>
    </div>
    `
    : `
    <div class="container nav-inner">
      <a href="${p}index.html" class="brand-logo" aria-label="TRIPZEN Home">
        <span class="brand-mark">${getSvgIcon('compass', 20)}</span>
        <span>TRIPZEN<span class="accent-dot">.</span></span>
      </a>

      <ul class="nav-links" id="navLinks">
        <li><a href="${p}index.html" data-nav="home">Home</a></li>
        <li><a href="${p}pages/destinations.html" data-nav="destinations">Explore Destinations</a></li>
        <li><a href="${p}index.html#how-it-works" data-nav="how-it-works">How It Works</a></li>
        <li><a href="${p}index.html#features" data-nav="features">Features</a></li>
        <li><a href="${p}index.html#about" data-nav="about">About Us</a></li>
        <li aria-hidden="true"><span class="nav-indicator" id="navIndicator"></span></li>
      </ul>

      <div class="nav-actions" id="navActions">
        ${renderAuthSlot(currentUserCache || null)}
      </div>

      <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded="false">
        ${getSvgIcon('menu', 22)}
      </button>
    </div>
  `;

  if (isHeroHome) {
    const syncHeroScroll = () => {
      host.classList.toggle('navbar-scrolled', window.scrollY > 40);
    };
    syncHeroScroll();
    window.addEventListener('scroll', syncHeroScroll, { passive: true });
  }

  const toggle = host.querySelector('#navToggle');
  toggle?.addEventListener('click', () => {
    const isOpen = host.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  const indicator = host.querySelector('#navIndicator');

  const positionIndicator = () => {
    if (!indicator) return;
    const activeLink = host.querySelector('.nav-links a.active');
    if (!activeLink || activeLink.offsetWidth === 0) {
      indicator.classList.remove('ready');
      return;
    }
    indicator.style.width = `${activeLink.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    indicator.classList.add('ready');
  };

  const setActiveNav = (key) => {
    if (!key || activeNavKey === key) return;
    activeNavKey = key;
    host.querySelectorAll('.nav-links a[data-nav]').forEach((link) => {
      const isMatch = link.dataset.nav === key;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    requestAnimationFrame(positionIndicator);
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(positionIndicator);
  }
  window.addEventListener('resize', positionIndicator, { passive: true });

  const lockScrollDetection = (ms = 1400) => {
    isProgrammaticScroll = true;
    clearTimeout(scrollLockTimer);
    const unlock = () => {
      clearTimeout(scrollLockTimer);
      isProgrammaticScroll = false;
    };
    window.addEventListener('scrollend', unlock, { once: true });
    scrollLockTimer = setTimeout(unlock, ms);
  };

  // Close mobile menu and immediately sync active state on click
  host.querySelectorAll('.nav-links a[data-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      lockScrollDetection(750);
      setActiveNav(link.dataset.nav);
      if (host.classList.contains('menu-open')) {
        host.classList.remove('menu-open');
        toggle?.setAttribute('aria-expanded', 'false');
      }
    });
  });

  if (navObserver) {
    navObserver.disconnect();
    navObserver = null;
  }

  if (activeKey === 'home') {
    const hashToKey = {
      '#how-it-works': 'how-it-works',
      '#features': 'features',
      '#about': 'about',
    };

    const syncFromHash = () => {
      lockScrollDetection(750);
      const key = hashToKey[window.location.hash] || 'home';
      setActiveNav(key);
    };

    // Initial state on load
    activeNavKey = null;
    setActiveNav(hashToKey[window.location.hash] || 'home');

    if (!navListenersBound) {
      navListenersBound = true;
      window.addEventListener('hashchange', syncFromHash);
      window.addEventListener('popstate', syncFromHash);
      window.addEventListener('scroll', () => {
        if (isProgrammaticScroll) return;
        if (window.scrollY < 160) setActiveNav('home');
      }, { passive: true });
    }

    // Single centralized IntersectionObserver for Home page sections
    const sectionEntries = [
      { id: 'about', key: 'about' },
      { id: 'how-it-works', key: 'how-it-works' },
      { id: 'features', key: 'features' },
    ]
      .map((s) => ({ ...s, el: document.getElementById(s.id) }))
      .filter((s) => s.el);

    if (sectionEntries.length && 'IntersectionObserver' in window) {
      const visible = new Set();
      navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const match = sectionEntries.find((s) => s.el === entry.target);
            if (!match) return;
            if (entry.isIntersecting) visible.add(match.key);
            else visible.delete(match.key);
          });

          if (isProgrammaticScroll) return;

          if (window.scrollY < 160) {
            setActiveNav('home');
          } else if (visible.size > 0) {
            const firstVisible = sectionEntries.find((s) => visible.has(s.key));
            if (firstVisible) setActiveNav(firstVisible.key);
          }
        },
        { rootMargin: '-80px 0px -55% 0px', threshold: 0 }
      );
      sectionEntries.forEach((s) => navObserver.observe(s.el));
    }
  } else {
    activeNavKey = null;
    setActiveNav(activeKey);
  }

  // Non-blocking session sync so navbar paints instantly even on static servers
  getCurrentUser().then((user) => {
    const actionsEl = host.querySelector('#navActions');
    if (actionsEl && user) {
      actionsEl.innerHTML = renderAuthSlot(user);
    }
  });
}

export function renderFooter(basePrefix = '') {
  const host = document.getElementById('site-footer');
  if (!host) return;
  const p = basePrefix;
  const year = new Date().getFullYear();

  host.className = 'footer';
  host.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="${p}index.html" class="brand-logo">
            <span class="brand-mark">${getSvgIcon('compass', 20)}</span>
            <span>TRIPZEN<span class="accent-dot">.</span></span>
          </a>
          <p>Your Journey. Your Budget. Your Perfect Plan. Smart, calm, budget-aware travel planning built for real travellers across India and abroad.</p>
          <div class="footer-socials" aria-label="Social media links">
            <a href="#social-instagram" aria-label="Instagram">IG</a>
            <a href="#social-x" aria-label="X">X</a>
            <a href="#social-linkedin" aria-label="LinkedIn">in</a>
            <a href="#social-youtube" aria-label="YouTube">YT</a>
          </div>
        </div>

        <div>
          <h4>Explore</h4>
          <ul class="footer-links">
            <li><a href="${p}index.html#about">About TRIPZEN</a></li>
            <li><a href="${p}pages/destinations.html">Destinations</a></li>
            <li><a href="${p}pages/planner.html">Smart Trip Planner</a></li>
            <li><a href="${p}pages/dashboard.html">Trip Dashboard</a></li>
          </ul>
        </div>

        <div>
          <h4>Support</h4>
          <ul class="footer-links">
            <li><a href="${p}index.html#how-it-works">How It Works</a></li>
            <li><a href="${p}index.html#faq">FAQ</a></li>
            <li><a href="mailto:hello@tripzen.example">Contact Us</a></li>
            <li><a href="${p}pages/auth.html?mode=login">Sign In</a></li>
          </ul>
        </div>

        <div>
          <h4>Legal & Transparency</h4>
          <ul class="footer-links">
            <li><a href="#privacy-policy" data-legal="privacy">Privacy Policy</a></li>
            <li><a href="#terms" data-legal="terms">Terms & Conditions</a></li>
            <li><span style="font-size:0.78rem;color:rgba(255,255,255,0.52)">Sample/estimated data used when live travel APIs are unconfigured.</span></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© ${year} TRIPZEN. All rights reserved.</span>
        <span>Built with security, calm pacing, and honest budgeting in mind.</span>
      </div>
    </div>
  `;
}
