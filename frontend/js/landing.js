import { api } from './api.js';
import { renderNavbar, renderFooter, getCurrentUser } from './components.js';
import { escapeHtml, formatINR } from './utils.js';
import { LOCAL_DESTINATIONS, DEMO_REVIEWS } from './data/catalog-data.js';
import { initVibesExplorer } from './vibes-explorer.js';

const LANDING_CATEGORY_SLUGS = [
  { slug: 'beaches', label: 'Beaches', sub: 'Coastlines & coves' },
  { slug: 'mountains', label: 'Mountains', sub: 'Valleys & alpine air' },
  { slug: 'forests', label: 'Forests', sub: 'Falls & nature trails' },
  { slug: 'historical', label: 'Historical Places', sub: 'Forts & heritage' },
  { slug: 'deserts', label: 'Deserts', sub: 'Golden dunes & camps' },
  { slug: 'adventure', label: 'Adventure', sub: 'Treks & outdoor thrills' },
  { slug: 'spiritual', label: 'Spiritual Places', sub: 'Sacred ghats & calm' },
  { slug: 'islands', label: 'International Destinations', sub: 'Global escapes', href: './pages/destinations.html?scope=international' },
];

async function init() {
  renderNavbar('home', '');
  renderFooter('');
  initVibesExplorer('vibesExplorer');

  const user = await getCurrentUser();
  const destSection = document.getElementById('destinations');
  if (destSection) destSection.style.display = user ? '' : 'none';

  let destinations = LOCAL_DESTINATIONS.filter((d) => d.isFeatured);
  let reviews = DEMO_REVIEWS;

  try {
    const [destRes, revRes] = await Promise.allSettled([
      api.get('/destinations?featured=true&limit=6'),
      api.get('/testimonials'),
    ]);
    if (destRes.status === 'fulfilled' && destRes.value?.data?.items?.length) destinations = destRes.value.data.items;
    if (revRes.status === 'fulfilled' && revRes.value?.data?.length) reviews = revRes.value.data;
  } catch (_) {
    // Graceful static fallback when browsing without running API server
  }

  renderDestinations(destinations);
  renderTestimonials(reviews);
  bindFaq();
}

function renderCategories(categories) {
  const host = document.getElementById('landingCategories');
  if (!host) return;
  const map = new Map(categories.map((c) => [c.slug, c]));

  host.innerHTML = LANDING_CATEGORY_SLUGS.map((item) => {
    const data = map.get(item.slug) || {};
    const img = data.imageUrl || '/assets/images/cat-mountains.jpg';
    const src = img.startsWith('/') ? '.' + img : img;
    const href = item.href || `./pages/destinations.html?category=${encodeURIComponent(item.slug)}`;
    return `
      <a class="cat-card" href="${escapeHtml(href)}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(item.label)}" loading="lazy" />
        <div class="cat-card-body">
          <h3>${escapeHtml(item.label)}</h3>
          <span>${escapeHtml(item.sub)}</span>
        </div>
      </a>
    `;
  }).join('');
}

function renderDestinations(destinations) {
  const host = document.getElementById('landingDestinations');
  if (!host) return;

  host.innerHTML = destinations.slice(0, 6).map((d) => {
    const img = d.imageUrl?.startsWith('/') ? '.' + d.imageUrl : (d.imageUrl || './assets/images/cat-mountains.jpg');
    return `
      <article class="dest-card">
        <div class="dest-img-wrap">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(d.name)}" loading="lazy" />
          <span class="dest-scope-tag">${d.scope === 'international' ? 'International' : 'Within India'}</span>
        </div>
        <div class="dest-body">
          <div class="dest-title-row">
            <h3>${escapeHtml(d.name)}</h3>
            <span class="dest-rating">★ ${escapeHtml(d.rating)}</span>
          </div>
          <div class="dest-meta">${escapeHtml(d.stateOrRegion)} · ${escapeHtml(d.country)} · Best: ${escapeHtml(d.bestSeason)}</div>
          <p>${escapeHtml(d.shortDescription)}</p>
          <div class="dest-footer">
            <div class="dest-price">Est. from <strong>${formatINR(d.dailyBudgetMin)}</strong>/day</div>
            <a href="./pages/planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(d.scope)}" class="btn btn-primary btn-sm">Plan Trip</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderTestimonials(reviews) {
  const host = document.getElementById('landingTestimonials');
  if (!host) return;

  host.innerHTML = reviews.slice(0, 3).map((r) => `
    <article class="testimonial-card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="testimonial-stars" aria-label="${r.rating} out of 5 stars">${'★'.repeat(Math.min(5, r.rating || 5))}</span>
        ${r.isDemo ? '<span class="badge badge-navy">Demo</span>' : ''}
      </div>
      <p>“${escapeHtml(r.comment)}”</p>
      <div class="testimonial-author">
        <strong>${escapeHtml(r.authorName)}</strong>
        <span>${escapeHtml(r.authorLabel || 'Demo Testimonial')}</span>
      </div>
    </article>
  `).join('');
}

function bindFaq() {
  const list = document.getElementById('faqList');
  if (!list) return;
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    item.classList.toggle('open');
  });
}

function initHeroSlideshow() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg || !heroBg.parentElement) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const slides = [
    './assets/images/cat-beaches.jpg',
    './assets/images/cat-mountains.jpg',
    './assets/images/cat-forests.jpg',
    './assets/images/cat-historical.jpg',
    './assets/images/cat-deserts.jpg',
    './assets/images/cat-adventure.jpg',
    './assets/images/cat-spiritual.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Lions.Gir5_%28cropped%29.jpg/1280px-Lions.Gir5_%28cropped%29.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Dal_Lake_Hazratbal_Srinagar.jpg/1280px-Dal_Lake_Hazratbal_Srinagar.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/1280px-Colosseo_2020.jpg',
  ];

  const nextLayer = document.createElement('div');
  nextLayer.className = 'hero-bg-next';
  nextLayer.setAttribute('aria-hidden', 'true');
  heroBg.insertAdjacentElement('afterend', nextLayer);

  let index = 0;
  let timerId = null;

  const preload = (src) => {
    const img = new Image();
    img.src = src;
  };
  preload(slides[0]);

  const advance = () => {
    const nextUrl = slides[index];
    index = (index + 1) % slides.length;
    preload(slides[index]);

    nextLayer.style.backgroundImage = `url('${nextUrl}')`;
    nextLayer.style.opacity = '1';

    setTimeout(() => {
      heroBg.style.backgroundImage = `url('${nextUrl}')`;
      nextLayer.style.opacity = '0';
    }, 820);
  };

  timerId = setInterval(advance, 3000);
  window.addEventListener('pagehide', () => {
    if (timerId) clearInterval(timerId);
  }, { once: true });
}

function initHeroMobileCarousel() {
  const track = document.querySelector('.hero-cards-fan');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll('.hero-fan-card'));
  if (cards.length < 2) return;

  const mobileQuery = window.matchMedia('(max-width: 767px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let dotsWrap = null;
  let dots = [];
  let currentIndex = 0;
  let intervalId = null;
  let isTouching = false;
  let isVisible = true;
  let touchStartX = 0;
  let touchStartY = 0;
  let observer = null;
  let scrollTimer = null;

  const setActiveDot = (idx) => {
    currentIndex = idx;
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      d.setAttribute('aria-current', i === idx ? 'true' : 'false');
    });
  };

  const goToSlide = (idx, smooth = true) => {
    const targetIdx = ((idx % cards.length) + cards.length) % cards.length;
    const targetLeft = cards[targetIdx].offsetLeft - track.offsetLeft;
    track.scrollTo({
      left: targetLeft,
      behavior: smooth && !reducedMotionQuery.matches ? 'smooth' : 'auto'
    });
    setActiveDot(targetIdx);
  };

  const stopAutoSlide = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    if (!mobileQuery.matches || reducedMotionQuery.matches || isTouching || !isVisible || document.hidden) {
      return;
    }
    intervalId = setInterval(() => {
      goToSlide(currentIndex + 1, true);
    }, 3000);
  };

  const onTouchStart = (e) => {
    if (!mobileQuery.matches || !e.touches.length) return;
    isTouching = true;
    stopAutoSlide();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };

  const onTouchEnd = (e) => {
    if (!mobileQuery.matches) return;
    isTouching = false;
    if (e.changedTouches.length) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
      }
    }
    startAutoSlide();
  };

  const onScroll = () => {
    if (!mobileQuery.matches) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const cardWidth = track.clientWidth || 1;
      const nearest = Math.round(track.scrollLeft / cardWidth);
      const clamped = Math.max(0, Math.min(cards.length - 1, nearest));
      if (clamped !== currentIndex) setActiveDot(clamped);
    }, 80);
  };

  const onVisibilityChange = () => {
    if (document.hidden) stopAutoSlide();
    else startAutoSlide();
  };

  const mountMobile = () => {
    if (dotsWrap) return;
    dotsWrap = document.createElement('div');
    dotsWrap.className = 'hero-carousel-dots';
    dotsWrap.setAttribute('aria-label', 'Category carousel indicators');
    dots = cards.map((card, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero-carousel-dot' + (i === 0 ? ' is-active' : '');
      const label = card.querySelector('span')?.textContent?.trim() || `Slide ${i + 1}`;
      btn.setAttribute('aria-label', `Show ${label}`);
      btn.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      btn.addEventListener('click', () => {
        goToSlide(i, true);
        startAutoSlide();
      });
      dotsWrap.appendChild(btn);
      return btn;
    });
    track.insertAdjacentElement('afterend', dotsWrap);

    track.addEventListener('touchstart', onTouchStart, { passive: true });
    track.addEventListener('touchend', onTouchEnd, { passive: true });
    track.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startAutoSlide();
        else stopAutoSlide();
      }, { threshold: 0.25 });
      observer.observe(track);
    }

    goToSlide(0, false);
    startAutoSlide();
  };

  const unmountMobile = () => {
    stopAutoSlide();
    clearTimeout(scrollTimer);
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    track.removeEventListener('touchstart', onTouchStart);
    track.removeEventListener('touchend', onTouchEnd);
    track.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (dotsWrap) {
      dotsWrap.remove();
      dotsWrap = null;
      dots = [];
    }
    track.scrollLeft = 0;
  };

  const handleBreakpoint = () => {
    if (mobileQuery.matches) mountMobile();
    else unmountMobile();
  };

  handleBreakpoint();
  mobileQuery.addEventListener('change', handleBreakpoint);
  window.addEventListener('pagehide', unmountMobile, { once: true });
}

function initHowItWorksMobileCarousel() {
  const track = document.querySelector('#how-it-works .steps-grid');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll('.step-card'));
  if (cards.length < 2) return;

  const mobileQuery = window.matchMedia('(max-width: 767px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let dotsWrap = null;
  let dots = [];
  let currentIndex = 0;
  let intervalId = null;
  let isTouching = false;
  let isVisible = true;
  let touchStartX = 0;
  let touchStartY = 0;
  let observer = null;
  let scrollTimer = null;

  const setActiveDot = (idx) => {
    currentIndex = idx;
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      d.setAttribute('aria-current', i === idx ? 'true' : 'false');
    });
  };

  const goToSlide = (idx, smooth = true) => {
    const targetIdx = ((idx % cards.length) + cards.length) % cards.length;
    const targetLeft = cards[targetIdx].offsetLeft - track.offsetLeft;
    track.scrollTo({
      left: targetLeft,
      behavior: smooth && !reducedMotionQuery.matches ? 'smooth' : 'auto'
    });
    setActiveDot(targetIdx);
  };

  const stopAutoSlide = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    if (!mobileQuery.matches || reducedMotionQuery.matches || isTouching || !isVisible || document.hidden) {
      return;
    }
    intervalId = setInterval(() => {
      goToSlide(currentIndex + 1, true);
    }, 3000);
  };

  const onTouchStart = (e) => {
    if (!mobileQuery.matches || !e.touches.length) return;
    isTouching = true;
    stopAutoSlide();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };

  const onTouchEnd = (e) => {
    if (!mobileQuery.matches) return;
    isTouching = false;
    if (e.changedTouches.length) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
      }
    }
    startAutoSlide();
  };

  const onScroll = () => {
    if (!mobileQuery.matches) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const cardWidth = track.clientWidth || 1;
      const nearest = Math.round(track.scrollLeft / cardWidth);
      const clamped = Math.max(0, Math.min(cards.length - 1, nearest));
      if (clamped !== currentIndex) setActiveDot(clamped);
    }, 80);
  };

  const onVisibilityChange = () => {
    if (document.hidden) stopAutoSlide();
    else startAutoSlide();
  };

  const mountMobile = () => {
    if (dotsWrap) return;
    dotsWrap = document.createElement('div');
    dotsWrap.className = 'steps-carousel-dots';
    dotsWrap.setAttribute('aria-label', 'How It Works carousel indicators');
    dots = cards.map((card, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'steps-carousel-dot' + (i === 0 ? ' is-active' : '');
      const label = card.querySelector('h3')?.textContent?.trim() || `Step ${i + 1}`;
      btn.setAttribute('aria-label', `Show ${label}`);
      btn.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      btn.addEventListener('click', () => {
        goToSlide(i, true);
        startAutoSlide();
      });
      dotsWrap.appendChild(btn);
      return btn;
    });
    track.insertAdjacentElement('afterend', dotsWrap);

    track.addEventListener('touchstart', onTouchStart, { passive: true });
    track.addEventListener('touchend', onTouchEnd, { passive: true });
    track.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startAutoSlide();
        else stopAutoSlide();
      }, { threshold: 0.25 });
      observer.observe(track);
    }

    goToSlide(0, false);
    startAutoSlide();
  };

  const unmountMobile = () => {
    stopAutoSlide();
    clearTimeout(scrollTimer);
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    track.removeEventListener('touchstart', onTouchStart);
    track.removeEventListener('touchend', onTouchEnd);
    track.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (dotsWrap) {
      dotsWrap.remove();
      dotsWrap = null;
      dots = [];
    }
    track.scrollLeft = 0;
  };

  const handleBreakpoint = () => {
    if (mobileQuery.matches) mountMobile();
    else unmountMobile();
  };

  handleBreakpoint();
  mobileQuery.addEventListener('change', handleBreakpoint);
  window.addEventListener('pagehide', unmountMobile, { once: true });
}

initHowItWorksMobileCarousel();
initHeroMobileCarousel();
initHeroSlideshow();
init();
