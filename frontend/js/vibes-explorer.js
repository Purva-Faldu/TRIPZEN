/**
 * TRIPZEN Interactive Layered Destination Explorer
 * Stage 1: Featured Category Layered Slider (starts on Beaches)
 * Stage 2: Region Selection (Within India / International)
 * Stage 3: Overlapping Destination Card Stack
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

  function render() {
    if (state.stage === 'categories') renderCategoriesStage();
    else if (state.stage === 'region') renderRegionStage();
    else renderDestinationsStage();
  }

  function renderCategoriesStage() {
    const total = VIBE_CATEGORIES.length;
    const prevIdx = (state.catIndex - 1 + total) % total;
    const nextIdx = (state.catIndex + 1) % total;

    host.innerHTML = `
      <div class="vibes-stage">
        <div class="vibes-slider-wrap" id="vibesCatSlider">
          ${VIBE_CATEGORIES.map((cat, idx) => {
            const cls = idx === state.catIndex ? 'is-active'
              : idx === prevIdx ? 'is-prev'
              : idx === nextIdx ? 'is-next'
              : 'is-hidden';
            return `
              <article class="vibes-slide ${cls}" data-cat-idx="${idx}" ${idx === state.catIndex ? 'tabindex="0" role="button" aria-label="Explore ' + escapeHtml(cat.title) + '"' : ''}>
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
            `;
          }).join('')}
        </div>

        <div class="vibes-controls">
          <div class="vibes-dots" id="vibesCatDots">
            ${VIBE_CATEGORIES.map((c, idx) => `
              <button type="button" class="vibes-dot ${idx === state.catIndex ? 'active' : ''}" data-goto-cat="${idx}">${escapeHtml(c.title)}</button>
            `).join('')}
          </div>
          <div class="vibes-arrows">
            <button type="button" class="vibes-arrow-btn" id="vibesCatPrev" aria-label="Previous category">←</button>
            <button type="button" class="vibes-arrow-btn" id="vibesCatNext" aria-label="Next category">→</button>
          </div>
        </div>
      </div>
    `;

    const goPrev = () => { state.catIndex = (state.catIndex - 1 + total) % total; renderCategoriesStage(); };
    const goNext = () => { state.catIndex = (state.catIndex + 1) % total; renderCategoriesStage(); };

    host.querySelector('#vibesCatPrev')?.addEventListener('click', goPrev);
    host.querySelector('#vibesCatNext')?.addEventListener('click', goNext);
    host.querySelector('#vibesCatDots')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-goto-cat]');
      if (b) { state.catIndex = Number(b.dataset.gotoCat); renderCategoriesStage(); }
    });
    host.querySelectorAll('.explore-cat-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.stage = 'region';
        render();
      });
    });

    // Make the entire active category card clickable (while preserving swipe)
    const activeSlide = host.querySelector('.vibes-slide.is-active');
    if (activeSlide) {
      let downX = 0;
      activeSlide.addEventListener('pointerdown', (e) => { downX = e.clientX; });
      activeSlide.addEventListener('click', (e) => {
        if (Math.abs(e.clientX - downX) > 10) return;
        if (e.target.closest('.explore-cat-btn')) return;
        state.stage = 'region';
        render();
      });
      activeSlide.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          state.stage = 'region';
          render();
        }
      });
    }

    const slider = host.querySelector('#vibesCatSlider');
    if (slider) bindSwipe(slider, goPrev, goNext);
  }

  function renderRegionStage() {
    const cat = VIBE_CATEGORIES[state.catIndex];
    host.innerHTML = `
      <div class="vibes-stage">
        <div class="vibes-topbar">
          <button type="button" class="btn btn-outline btn-sm" id="backToCatsBtn">← Back to Categories</button>
          <span class="badge badge-emerald">Selected Vibe: ${escapeHtml(cat.title)}</span>
        </div>

        <div class="vibes-region-grid">
          <button type="button" class="vibes-region-card" data-region="india">
            <img src="./assets/images/cat-historical.jpg" alt="Explore destinations within India" loading="lazy" />
            <div class="vibes-region-body">
              <span class="badge badge-gold" style="margin-bottom:8px;">Within India</span>
              <h3>Explore India</h3>
              <p>Discover beautiful ${escapeHtml(cat.title.toLowerCase())} destinations across India.</p>
            </div>
          </button>

          <button type="button" class="vibes-region-card" data-region="international">
            <img src="./assets/images/dest-interlaken.jpg" alt="Explore international destinations worldwide" loading="lazy" />
            <div class="vibes-region-body">
              <span class="badge badge-gold" style="margin-bottom:8px;">International</span>
              <h3>Explore the World</h3>
              <p>Discover incredible ${escapeHtml(cat.title.toLowerCase())} destinations worldwide.</p>
            </div>
          </button>
        </div>
      </div>
    `;

    host.querySelector('#backToCatsBtn')?.addEventListener('click', () => {
      state.stage = 'categories';
      render();
    });
    host.querySelectorAll('.vibes-region-card').forEach((card) => {
      card.addEventListener('click', () => {
        state.region = card.dataset.region;
        state.destIndex = 0;
        state.stage = 'destinations';
        render();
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

    const prevIdx = (state.destIndex - 1 + total) % total;
    const nextIdx = (state.destIndex + 1) % total;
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
          ${list.map((d, idx) => {
            const cls = idx === state.destIndex ? 'is-active'
              : total > 1 && idx === prevIdx ? 'is-prev'
              : total > 1 && idx === nextIdx ? 'is-next'
              : 'is-hidden';
            return `
              <article class="vibes-dest-card ${cls}" data-dest-idx="${idx}" data-href="./pages/planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(scopeParam)}" ${idx === state.destIndex ? 'tabindex="0" role="link" aria-label="Explore ' + escapeHtml(d.name) + '"' : ''}>
                <div class="vibes-dest-img">
                  <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.name)}" loading="${idx === state.destIndex ? 'eager' : 'lazy'}" />
                </div>
                <div class="vibes-dest-info">
                  <div>
                    <span class="badge badge-navy" style="margin-bottom:8px;">${escapeHtml(cat.title)}</span>
                    <h3>${escapeHtml(d.name)}</h3>
                    <div class="vibes-dest-loc">${escapeHtml(d.location)}</div>
                    <p class="vibes-dest-desc">${escapeHtml(d.description)}</p>
                  </div>
                  <div class="vibes-dest-foot">
                    <div>
                      <span class="form-hint" style="display:block;">Est. from</span>
                      <strong style="color:var(--color-dark);">${formatINR(d.budget)}/day</strong>
                    </div>
                    <a href="./pages/planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(scopeParam)}" class="btn btn-primary btn-sm">Explore Destination →</a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="vibes-controls">
          <span class="form-hint">Destination ${state.destIndex + 1} of ${total}</span>
          <div class="vibes-arrows">
            <button type="button" class="vibes-arrow-btn" id="vibesDestPrev" aria-label="Previous destination">←</button>
            <button type="button" class="vibes-arrow-btn" id="vibesDestNext" aria-label="Next destination">→</button>
          </div>
        </div>
      </div>
    `;

    const goPrev = () => { state.destIndex = (state.destIndex - 1 + total) % total; renderDestinationsStage(); };
    const goNext = () => { state.destIndex = (state.destIndex + 1) % total; renderDestinationsStage(); };

    host.querySelector('#backToRegionBtn')?.addEventListener('click', () => { state.stage = 'region'; render(); });
    host.querySelector('#resetVibesBtn')?.addEventListener('click', () => { state.stage = 'categories'; render(); });
    host.querySelector('#vibesDestPrev')?.addEventListener('click', goPrev);
    host.querySelector('#vibesDestNext')?.addEventListener('click', goNext);

    host.querySelectorAll('.vibes-dest-card.is-prev').forEach((c) => c.addEventListener('click', goPrev));
    host.querySelectorAll('.vibes-dest-card.is-next').forEach((c) => c.addEventListener('click', goNext));

    // Make the entire active destination card clickable
    const activeDest = host.querySelector('.vibes-dest-card.is-active');
    if (activeDest) {
      let downX = 0;
      activeDest.addEventListener('pointerdown', (e) => { downX = e.clientX; });
      activeDest.addEventListener('click', (e) => {
        if (Math.abs(e.clientX - downX) > 10) return;
        if (e.target.closest('a')) return;
        window.location.href = activeDest.dataset.href;
      });
      activeDest.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = activeDest.dataset.href;
        }
      });
    }

    const stack = host.querySelector('#vibesDestStack');
    if (stack) bindSwipe(stack, goPrev, goNext);
  }

  render();
}
