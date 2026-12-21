import { api } from './api.js';
import { renderNavbar, renderFooter, getCurrentUser } from './components.js';
import { escapeHtml, formatINR, showToast } from './utils.js';
import { LOCAL_CATEGORIES, LOCAL_DESTINATIONS } from './data/catalog-data.js';

const params = new URLSearchParams(window.location.search);
const searchEl = document.getElementById('destSearch');
const scopeEl = document.getElementById('destScope');
const catEl = document.getElementById('destCategory');
const gridEl = document.getElementById('destGrid');
const emptyEl = document.getElementById('destEmpty');

async function loadCategories() {
  let cats = LOCAL_CATEGORIES;
  try {
    const res = await api.get('/categories');
    if (res?.data?.length) cats = res.data;
  } catch (_) {}

  catEl.innerHTML = `<option value="">All Experiences</option>` +
    cats.map((c) => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join('');

  if (params.get('category')) catEl.value = params.get('category');
  if (params.get('scope')) scopeEl.value = params.get('scope');
}

async function loadDestinations() {
  const q = searchEl.value.trim();
  const scope = scopeEl.value;
  const category = catEl.value;

  let items = [];
  try {
    const qs = new URLSearchParams();
    if (q) qs.set('search', q);
    if (scope) qs.set('scope', scope);
    if (category) qs.set('category', category);
    qs.set('limit', '30');
    const res = await api.get(`/destinations?${qs.toString()}`);
    items = res?.data?.items || [];
  } catch (_) {
    items = LOCAL_DESTINATIONS.filter((d) => {
      if (scope && d.scope !== scope) return false;
      if (category && !d.categories.includes(category)) return false;
      if (q) {
        const lower = q.toLowerCase();
        return d.name.toLowerCase().includes(lower) || d.stateOrRegion.toLowerCase().includes(lower) || d.country.toLowerCase().includes(lower);
      }
      return true;
    });
  }

  if (!items.length) {
    gridEl.innerHTML = '';
    emptyEl.style.display = 'block';
    emptyEl.innerHTML = `
      <div class="empty-state">
        <h3>No matching destinations found</h3>
        <p>Try clearing filters or search for a broader region.</p>
        <button type="button" class="btn btn-outline" id="clearFiltersBtn">Reset Filters</button>
      </div>`;
    emptyEl.querySelector('#clearFiltersBtn')?.addEventListener('click', () => {
      searchEl.value = '';
      scopeEl.value = '';
      catEl.value = '';
      loadDestinations();
    });
    return;
  }

  emptyEl.style.display = 'none';
  gridEl.innerHTML = items.map((d) => {
    const img = d.imageUrl?.startsWith('/') ? '..' + d.imageUrl : (d.imageUrl || '../assets/images/cat-mountains.jpg');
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
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="btn btn-outline btn-sm save-dest-btn" data-slug="${escapeHtml(d.slug)}">${d.isSaved ? 'Saved ♥' : 'Save'}</button>
              <a href="./planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(d.scope)}" class="btn btn-primary btn-sm">Plan</a>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

gridEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('.save-dest-btn');
  if (!btn) return;
  const user = await getCurrentUser();
  if (!user) {
    showToast('Please sign in to save favourite destinations.', 'warning');
    setTimeout(() => { window.location.href = './auth.html?mode=login&next=./destinations.html'; }, 700);
    return;
  }
  try {
    const res = await api.post(`/destinations/${encodeURIComponent(btn.dataset.slug)}/save`, {});
    btn.textContent = res.data.saved ? 'Saved ♥' : 'Save';
    showToast(res.message, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('applyFilterBtn').addEventListener('click', loadDestinations);
searchEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') loadDestinations(); });

renderNavbar('destinations', '../');
renderFooter('../');
await loadCategories();
await loadDestinations();
