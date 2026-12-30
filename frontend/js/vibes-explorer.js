/**
 * YatraSetu Interactive Layered Destination Explorer
 * - Smooth CSS class-based card-stack slide transitions (no abrupt DOM replacement)
 * - Clicking a destination card ONLY selects it & brings it forward
 * - Trip Planner opens EXCLUSIVELY via the explicit "Explore Destination" button
 */
import { VIBE_CATEGORIES } from './data/vibes-data.js';
import { escapeHtml, formatINR } from './utils.js';

export function initVibesExplorer(containerId) {
  const host = document.getElementById(containerId);
  if (!host) return;

  const state = {
    stage: 'categories', // 'categories' | 'region' | 'destinations'
    catIndex: 0,         // Starts on Beaches (index 0)
    region: 'india',     // 'india' | 'international'
    destIndex: 0,
    isTransitioning: false,
  };

  function bindSwipe(el, onPrev, onNext) {
    let startX = 0;
    let dragging = false;
    el.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      dragging = true;
    });
    el.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (dx > 48) onPrev();
      else if (dx < -48) onNext();
    });
    el.addEventListener('pointercancel', () => { dragging = false; });
  }

  function transitionToStage(nextStage, direction = 'forward', delayMs = 280) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;
    const stageEl = host.querySelector('.vibes-stage');
    if (stageEl) {
      stageEl.classList.add(direction === 'back' ? 'is-leaving-back' : 'is-leaving-forward');
    }
    setTimeout(() => {
      state.stage = nextStage;
      state.isTransitioning = false;
      render();
    }, delayMs);
  }

  function render() {
    if (state.stage === 'categories') renderCategoriesStage();
    else if (state.stage === 'region') renderRegionStage();
    else renderDestinationsStage();
  }

  function renderCategoriesStage() {
    const total = VIBE_CATEGORIES.length;

    host.innerHTML = `
      <div class="vibes-stage">
        <div class="vibes-slider-wrap" id="vibesCatSlider">
          ${VIBE_CATEGORIES.map((cat, idx) => `
            <article class="vibes-slide" data-cat-idx="${idx}" tabindex="0" role="button" aria-label="Explore ${escapeHtml(cat.title)}">
              <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.title)}" loading="${idx === state.catIndex ? 'eager' : 'lazy'}" />
              <div class="vibes-slide-content">
                <span class="vibes-slide-sub">${escapeHtml(cat.subtitle)}</span>
                <h3>${escapeHtml(cat.title)}</h3>
                <p>${escapeHtml(cat.description)}</p>
                <div>
                  <button type="button" class="btn btn-secondary btn-lg explore-cat-btn" data-cat-id="${escapeHtml(cat.id)}">Explore More →</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="vibes-controls">
          <div class="vibes-dots" id="vibesCatDots">
            ${VIBE_CATEGORIES.map((c, idx) => `
              <button type="button" class="vibes-dot" data-goto-cat="${idx}">${escapeHtml(c.title)}</button>
            `).join('')}
          </div>
          <div class="vibes-arrows">
            <button type="button" class="vibes-arrow-btn" id="vibesCatPrev" aria-label="Previous category">←</button>
            <button type="button" class="vibes-arrow-btn" id="vibesCatNext" aria-label="Next category">→</button>
          </div>
        </div>
      </div>
    `;

    const slides = Array.from(host.querySelectorAll('.vibes-slide'));
    const dots = Array.from(host.querySelectorAll('.vibes-dot'));

    const updateCatClasses = () => {
      const prevIdx = (state.catIndex - 1 + total) % total;
      const nextIdx = (state.catIndex + 1) % total;
      slides.forEach((el, idx) => {
        el.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
        if (idx === state.catIndex) el.classList.add('is-active');
        else if (idx === prevIdx) el.classList.add('is-prev');
        else if (idx === nextIdx) el.classList.add('is-next');
        else el.classList.add('is-hidden');
      });
      dots.forEach((d, idx) => d.classList.toggle('active', idx === state.catIndex));
    };

    const goPrev = () => { state.catIndex = (state.catIndex - 1 + total) % total; updateCatClasses(); };
    const goNext = () => { state.catIndex = (state.catIndex + 1) % total; updateCatClasses(); };

    updateCatClasses();

    host.querySelector('#vibesCatPrev')?.addEventListener('click', goPrev);
    host.querySelector('#vibesCatNext')?.addEventListener('click', goNext);
    host.querySelector('#vibesCatDots')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-goto-cat]');
      if (b) { state.catIndex = Number(b.dataset.gotoCat); updateCatClasses(); }
    });

    host.querySelectorAll('.explore-cat-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        transitionToStage('region', 'forward');
      });
    });

    slides.forEach((slide, idx) => {
      let downX = 0;
      slide.addEventListener('pointerdown', (e) => { downX = e.clientX; });
      slide.addEventListener('click', (e) => {
        if (Math.abs(e.clientX - downX) > 10) return;
        if (e.target.closest('.explore-cat-btn')) return;
        if (idx !== state.catIndex) {
          state.catIndex = idx;
          updateCatClasses();
        } else {
          transitionToStage('region', 'forward');
        }
      });
    });

    const slider = host.querySelector('#vibesCatSlider');
    if (slider) bindSwipe(slider, goPrev, goNext);
  }

  function renderRegionStage() {
    const cat = VIBE_CATEGORIES[state.catIndex];
    const hasIndia = Array.isArray(cat.destinations?.india) && cat.destinations.india.length > 0;
    const hasIntl = Array.isArray(cat.destinations?.international) && cat.destinations.international.length > 0;
    const singleColStyle = !(hasIndia && hasIntl) ? ' style="grid-template-columns:minmax(280px,560px);justify-content:center;"' : '';

    host.innerHTML = `
      <div class="vibes-stage">
        <div class="vibes-topbar">
          <button type="button" class="btn btn-outline btn-sm" id="backToCatsBtn">← Back to Categories</button>
          <span class="badge badge-emerald">Selected Vibe: ${escapeHtml(cat.title)}</span>
        </div>

        <div class="vibes-region-grid"${singleColStyle}>
          ${hasIndia ? `
          <button type="button" class="vibes-region-card" data-region="india">
            <img src="${escapeHtml(cat.indiaImage || cat.image)}" alt="Explore ${escapeHtml(cat.title)} within India" loading="lazy" />
            <div class="vibes-region-body">
              <span class="badge badge-gold" style="margin-bottom:8px;">Within India</span>
              <h3>Explore India</h3>
              <p>Discover beautiful ${escapeHtml(cat.title.toLowerCase())} destinations across India.</p>
            </div>
          </button>
          ` : ''}

          ${hasIntl ? `
          <button type="button" class="vibes-region-card" data-region="international">
            <img src="${escapeHtml(cat.internationalImage || './assets/images/dest-interlaken.jpg')}" alt="Explore ${escapeHtml(cat.title)} internationally" loading="lazy" />
            <div class="vibes-region-body">
              <span class="badge badge-gold" style="margin-bottom:8px;">International</span>
              <h3>Explore International</h3>
              <p>Discover incredible ${escapeHtml(cat.title.toLowerCase())} destinations worldwide.</p>
            </div>
          </button>
          ` : ''}
        </div>
      </div>
    `;

    host.querySelector('#backToCatsBtn')?.addEventListener('click', () => {
      transitionToStage('categories', 'back');
    });

    const cards = Array.from(host.querySelectorAll('.vibes-region-card'));
    cards.forEach((card) => {
      card.addEventListener('click', () => {
        if (state.isTransitioning) return;
        cards.forEach((c) => {
          c.classList.toggle('is-selected', c === card);
          c.classList.toggle('is-dismissed', c !== card);
        });
        state.region = card.dataset.region;
        state.destIndex = 0;
        transitionToStage('destinations', 'forward', 340);
      });
    });
  }

  function renderDestinationsStage() {
    const cat = VIBE_CATEGORIES[state.catIndex];
    const list = cat.destinations[state.region] || [];
    const total = list.length;
    if (!total) {
      state.stage = 'region';
      render();
      return;
    }

    const scopeParam = state.region === 'india' ? 'domestic' : 'international';

    host.innerHTML = `
      <div class="vibes-stage">
        <div class="vibes-topbar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="backToRegionBtn">← Back to Region</button>
            <button type="button" class="btn btn-ghost btn-sm" id="resetVibesBtn">All Categories</button>
          </div>
          <span class="badge badge-emerald">${escapeHtml(cat.title)} · ${state.region === 'india' ? 'Within India' : 'International'}</span>
        </div>

        <div class="vibes-stack-stage" id="vibesDestStack">
          ${list.map((d, idx) => `
            <article class="vibes-dest-card" data-dest-idx="${idx}">
              <div class="vibes-dest-img">
                <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.name)}" loading="${idx === state.destIndex ? 'eager' : 'lazy'}" />
              </div>
              <div class="vibes-dest-info">
                <div>
                  <span class="badge badge-navy" style="margin-bottom:8px;">${escapeHtml(cat.title)}</span>
                  <h3>${escapeHtml(d.name)}</h3>
                  <div class="vibes-dest-loc">${escapeHtml(d.location)}${d.bestTime ? ' · Best: ' + escapeHtml(d.bestTime) : ''}</div>
                  <p class="vibes-dest-desc">${escapeHtml(d.description)}</p>
                </div>
                <div class="vibes-dest-foot">
                  <div>
                    <span class="form-hint" style="display:block;">Est. from</span>
                    <strong style="color:var(--color-dark);">${formatINR(d.budget)}/day</strong>
                  </div>
                  <a href="./pages/planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(scopeParam)}" class="btn btn-primary btn-sm explore-dest-btn">Explore Destination →</a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="vibes-controls">
          <span class="form-hint" id="vibesDestCounter">Destination ${state.destIndex + 1} of ${total}</span>
          <div class="vibes-arrows">
            <button type="button" class="vibes-arrow-btn" id="vibesDestPrev" aria-label="Previous destination">←</button>
            <button type="button" class="vibes-arrow-btn" id="vibesDestNext" aria-label="Next destination">→</button>
          </div>
        </div>
      </div>
    `;

    const cards = Array.from(host.querySelectorAll('.vibes-dest-card'));
    const counter = host.querySelector('#vibesDestCounter');

    const updateDestClasses = () => {
      const prevIdx = (state.destIndex - 1 + total) % total;
      const nextIdx = (state.destIndex + 1) % total;
      cards.forEach((el, idx) => {
        el.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
        if (idx === state.destIndex) el.classList.add('is-active');
        else if (total > 1 && idx === prevIdx) el.classList.add('is-prev');
        else if (total > 1 && idx === nextIdx) el.classList.add('is-next');
        else el.classList.add('is-hidden');
      });
      if (counter) counter.textContent = `Destination ${state.destIndex + 1} of ${total}`;
    };

    const goPrev = () => { state.destIndex = (state.destIndex - 1 + total) % total; updateDestClasses(); };
    const goNext = () => { state.destIndex = (state.destIndex + 1) % total; updateDestClasses(); };

    updateDestClasses();

    host.querySelector('#backToRegionBtn')?.addEventListener('click', () => transitionToStage('region', 'back'));
    host.querySelector('#resetVibesBtn')?.addEventListener('click', () => transitionToStage('categories', 'back'));
    host.querySelector('#vibesDestPrev')?.addEventListener('click', goPrev);
    host.querySelector('#vibesDestNext')?.addEventListener('click', goNext);

    // Clicking anywhere on a destination card (except Explore Destination) advances or selects it
    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.explore-dest-btn, button, a')) return;
        if (idx !== state.destIndex) {
          state.destIndex = idx;
          updateDestClasses();
        } else {
          goNext();
        }
      });
    });

    // Only the explicit Explore Destination button navigates to the Trip Planner
    host.querySelectorAll('.explore-dest-btn').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    });

    const stack = host.querySelector('#vibesDestStack');
    if (stack) bindSwipe(stack, goPrev, goNext);
  }

  render();
}
