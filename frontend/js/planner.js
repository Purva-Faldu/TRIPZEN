import './data/vibes-data.js';
import { api } from './api.js';
import { renderNavbar, renderFooter, getCurrentUser, clearUserCache } from './components.js';
import { escapeHtml, formatINR, formatLabel, showToast } from './utils.js';
import { LOCAL_CATEGORIES, LOCAL_DESTINATIONS } from './data/catalog-data.js';
import { VIBE_CATEGORIES } from './data/vibes-data.js';
import { generateLocalTripPlan } from './local-planner-engine.js';

const STEPS = [
  { id: 1, name: 'Budget' },
  { id: 2, name: 'Destination' },
  { id: 3, name: 'Experience' },
  { id: 4, name: 'Travellers' },
  { id: 5, name: 'Stay' },
  { id: 6, name: 'Food' },
  { id: 7, name: 'Transport' },
  { id: 8, name: 'Duration' },
  { id: 9, name: 'Style' },
  { id: 10, name: 'Review' },
];

const params = new URLSearchParams(window.location.search);

const state = {
  step: 1,
  budget: 15000,
  budgetBasis: 'total',
  destinationScope: params.get('scope') === 'international' ? 'international' : 'domestic',
  destinationMode: params.get('destination') ? 'specific' : 'open',
  destinationSlug: params.get('destination') || null,
  destinationQuery: '',
  categories: ['mountains'],
  adults: 2,
  children: 0,
  groupType: 'couple',
  startDate: '',
  endDate: '',
  accommodationType: 'budget',
  roomType: 'double',
  foodPreference: 'vegetarian',
  diningStyles: ['local', 'budget'],
  transportModes: ['train'],
  preferredTransport: 'train',
  durationDays: 4,
  travelStyles: ['relaxed'],
};

function mergeVibesDestinations(baseList) {
  const vibes = Array.isArray(VIBE_CATEGORIES) ? VIBE_CATEGORIES : [];
  const merged = baseList.map((d) => ({ ...d, categories: Array.isArray(d.categories) ? [...d.categories] : [] }));
  const byKey = new Map(merged.map((d) => [d.slug || d.id || d.name, d]));
  for (const cat of vibes) {
    for (const rawScope of ['india', 'international']) {
      const normalizedScope = rawScope === 'india' ? 'domestic' : 'international';
      const items = cat.destinations?.[rawScope] || [];
      for (const item of items) {
        const key = item.slug || item.id || item.name;
        const existing = byKey.get(key);
        if (existing) {
          if (cat.id && !existing.categories.includes(cat.id)) {
            existing.categories.push(cat.id);
          }
          continue;
        }
        const record = {
          id: item.id || key,
          slug: item.slug || key,
          name: item.name,
          scope: normalizedScope,
          stateOrRegion: item.state || item.location || '',
          state: item.state || '',
          location: item.location || '',
          country: item.country || (normalizedScope === 'domestic' ? 'India' : ''),
          categories: cat.id ? [cat.id] : [],
          imageUrl: item.image || '',
          description: item.description || '',
        };
        byKey.set(key, record);
        merged.push(record);
      }
    }
  }
  return merged;
}

let categories = LOCAL_CATEGORIES;
let destinations = mergeVibesDestinations(LOCAL_DESTINATIONS);

async function init() {
  renderNavbar('planner', '../');
  renderFooter('../');

  try {
    const [cRes, dRes] = await Promise.allSettled([
      api.get('/categories'),
      api.get('/destinations?limit=200'),
    ]);
    if (cRes.status === 'fulfilled' && cRes.value?.data?.length) categories = cRes.value.data;
    if (dRes.status === 'fulfilled' && dRes.value?.data?.items?.length) destinations = mergeVibesDestinations(dRes.value.data.items);
  } catch (_) {}

  // Restore non-sensitive 10-stage planner draft if present (e.g., after refresh)
  try {
    const savedDraft = sessionStorage.getItem('tripzen_planner_draft');
    if (savedDraft) {
      const parsed = JSON.parse(savedDraft);
      if (parsed && typeof parsed === 'object') Object.assign(state, parsed);
    }
  } catch (_) {}

  // Pre-apply destination URL hint if supplied
  if (params.get('destination')) {
    state.destinationSlug = params.get('destination');
    state.destinationMode = 'specific';
    const matched = destinations.find((d) => d.slug === state.destinationSlug);
    if (matched) {
      state.destinationScope = matched.scope;
      if (matched.categories?.length) state.categories = [matched.categories[0]];
    } else {
      state.destinationQuery = formatLabel(state.destinationSlug);
      const searchEl = document.getElementById('destSearchInput');
      if (searchEl) searchEl.value = state.destinationQuery;
    }
  }

  renderCategoryCards();
  renderDestinationSuggestions();
  syncScopeButtons();
  bindEvents();
  bindAuthModal();
  goToStep(state.step || 1);
}

function renderPills() {
  const host = document.getElementById('stepPills');
  host.innerHTML = STEPS.map((s) => {
    const cls = s.id === state.step ? 'active' : s.id < state.step ? 'done' : '';
    return `<button type="button" class="step-pill ${cls}" data-goto="${s.id}">${s.id}. ${s.name}</button>`;
  }).join('');
}

function goToStep(stepNum) {
  state.step = Math.max(1, Math.min(STEPS.length, stepNum));
  document.querySelectorAll('.step-panel').forEach((p) => {
    p.classList.toggle('active', Number(p.dataset.step) === state.step);
  });

  const stepInfo = STEPS[state.step - 1];
  const pct = Math.round((state.step / STEPS.length) * 100);
  document.getElementById('stepTitleMeta').textContent = `Step ${state.step} of ${STEPS.length} · ${stepInfo.name}`;
  document.getElementById('stepPctMeta').textContent = `${pct}%`;
  document.getElementById('progressFill').style.width = `${pct}%`;

  document.getElementById('prevStepBtn').disabled = state.step === 1;
  document.getElementById('nextStepBtn').style.display = state.step < STEPS.length ? 'inline-flex' : 'none';
  document.getElementById('generateTripBtn').style.display = state.step === STEPS.length ? 'inline-flex' : 'none';

  renderPills();
  try { sessionStorage.setItem('tripzen_planner_draft', JSON.stringify(state)); } catch (_) {}
  if (state.step === 10) renderReview();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCategoryCards() {
  const host = document.getElementById('categorySelectGrid');
  host.innerHTML = categories.map((c) => {
    const src = c.imageUrl?.startsWith('/') ? '..' + c.imageUrl : (c.imageUrl || '../assets/images/cat-mountains.jpg');
    const selected = state.categories.includes(c.slug);
    return `
      <button type="button" class="cat-select-card ${selected ? 'selected' : ''}" data-cat="${escapeHtml(c.slug)}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(c.name)}" loading="lazy" />
        <span class="cat-check">✓</span>
        <span class="cat-label">${escapeHtml(c.name)}</span>
      </button>
    `;
  }).join('');
}

const FEATURED_DESTINATION_SLUGS = {
  domestic: [
    'manali',
    'goa',
    'jaipur',
    'rishikesh',
    'jaisalmer',
    'varanasi',
    'munnar',
    'andaman-islands',
    'dal-lake',
    'baga-beach',
    'ladakh',
    'taj-mahal'
  ],
  international: [
    'dubai',
    'bali',
    'interlaken',
    'paris',
    'tokyo',
    'santorini',
    'kyoto',
    'phuket',
    'maldives'
  ]
};

function renderDestinationSuggestions() {
  const host = document.getElementById('destSuggestGrid');
  const q = (document.getElementById('destSearchInput')?.value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const seen = new Set();

  let list;
  if (!q) {
    const scopeList = destinations.filter((d) => {
      if (d.scope !== state.destinationScope) return false;
      const key = d.slug || d.id || d.name;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const featuredSlugs = FEATURED_DESTINATION_SLUGS[state.destinationScope] || [];
    const bySlug = new Map(scopeList.map((d) => [String(d.slug || '').toLowerCase(), d]));
    const featured = featuredSlugs.map((s) => bySlug.get(s)).filter(Boolean).slice(0, 9);
    list = featured.length >= 6 ? featured : scopeList.slice(0, 9);
  } else {
    list = destinations.filter((d) => {
      if (d.scope !== state.destinationScope) return false;
      const key = d.slug || d.id || d.name;
      if (seen.has(key)) return false;
      const fields = [
        d.name,
        d.stateOrRegion,
        d.state,
        d.city,
        d.district,
        d.location,
        d.country,
        ...(Array.isArray(d.aliases) ? d.aliases : [])
      ]
        .filter(Boolean)
        .map((val) => String(val).toLowerCase().replace(/\s+/g, ' '));
      const matches = fields.some((f) => f.includes(q));
      if (matches) seen.add(key);
      return matches;
    });

    list.sort((a, b) => {
      const an = (a.name || '').toLowerCase();
      const bn = (b.name || '').toLowerCase();
      const aExact = an === q ? 0 : an.startsWith(q) ? 1 : 2;
      const bExact = bn === q ? 0 : bn.startsWith(q) ? 1 : 2;
      return aExact - bExact;
    });
  }

  if (!list.length) {
    host.innerHTML = `<div class="form-hint">No exact preset match — you can still type a destination or switch to "Open to Suggestions".</div>`;
    return;
  }

  host.innerHTML = list.map((d) => {
    const src = d.imageUrl?.startsWith('/') ? '..' + d.imageUrl : (d.imageUrl || '../assets/images/cat-mountains.jpg');
    const selected = state.destinationSlug === d.slug;
    return `
      <button type="button" class="dest-pick-card ${selected ? 'selected' : ''}" data-slug="${escapeHtml(d.slug)}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(d.name)}" loading="lazy" />
        <div>
          <strong>${escapeHtml(d.name)}</strong>
          <span>${escapeHtml(d.stateOrRegion)}, ${escapeHtml(d.country)}</span>
        </div>
      </button>
    `;
  }).join('');
}

function syncScopeButtons() {
  document.querySelectorAll('#scopeToggle button').forEach((b) => b.classList.toggle('active', b.dataset.scope === state.destinationScope));
  document.querySelectorAll('#destModeToggle button').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.destinationMode));
  document.getElementById('specificDestArea').style.display = state.destinationMode === 'specific' ? 'block' : 'none';
  document.getElementById('openDestNotice').style.display = state.destinationMode === 'open' ? 'flex' : 'none';
  renderDestinationSuggestions();
}

function renderReview() {
  const destObj = destinations.find((d) => d.slug === state.destinationSlug);
  const destLabel = state.destinationMode === 'specific' && destObj
    ? `${destObj.name}, ${destObj.country}`
    : state.destinationMode === 'specific' && state.destinationQuery
      ? state.destinationQuery
      : `Open to suggestions (${state.destinationScope === 'international' ? 'International' : 'Within India'})`;

  const items = [
    { label: 'Total Budget', value: `${formatINR(state.budget)} (${state.budgetBasis === 'per_person' ? 'Per person' : 'Total group'})` },
    { label: 'Destination', value: destLabel },
    { label: 'Experience Categories', value: state.categories.map(formatLabel).join(', ') },
    { label: 'Travellers', value: `${state.adults} Adult(s), ${state.children} Child(ren) · ${formatLabel(state.groupType)}` },
    { label: 'Travel Dates', value: state.startDate ? `${state.startDate}${state.endDate ? ' → ' + state.endDate : ''}` : 'Flexible dates' },
    { label: 'Accommodation', value: `${formatLabel(state.accommodationType)} · ${formatLabel(state.roomType)} room` },
    { label: 'Food Preference', value: `${formatLabel(state.foodPreference)} (${state.diningStyles.map(formatLabel).join(', ')})` },
    { label: 'Transportation', value: `Primary: ${formatLabel(state.preferredTransport)} (Open to: ${state.transportModes.map(formatLabel).join(', ')})` },
    { label: 'Duration', value: `${state.durationDays} Day(s)` },
    { label: 'Additional Styles', value: state.travelStyles.length ? state.travelStyles.map(formatLabel).join(', ') : 'Balanced' },
  ];

  document.getElementById('reviewSummary').innerHTML = items.map((it) => `
    <div class="review-item">
      <label>${escapeHtml(it.label)}</label>
      <strong>${escapeHtml(it.value)}</strong>
    </div>
  `).join('');
}

function setAlert(msg) {
  const el = document.getElementById('plannerAlert');
  el.innerHTML = msg ? `<div class="notice notice-warning">${escapeHtml(msg)}</div>` : '';
}

function bindEvents() {
  document.getElementById('stepPills').addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]');
    if (b) goToStep(Number(b.dataset.goto));
  });

  // Step 1: Budget
  const customInput = document.getElementById('customBudgetInput');
  document.getElementById('budgetPresets').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    document.querySelectorAll('#budgetPresets .choice-card').forEach((c) => c.classList.remove('selected'));
    card.classList.add('selected');
    if (card.dataset.budget === 'custom') {
      customInput.focus();
    } else {
      state.budget = Number(card.dataset.budget);
      customInput.value = state.budget;
    }
  });
  customInput.addEventListener('input', () => {
    state.budget = Number(customInput.value) || 0;
  });
  document.getElementById('budgetBasisToggle').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.budgetBasis = b.dataset.basis;
    document.querySelectorAll('#budgetBasisToggle button').forEach((x) => x.classList.toggle('active', x === b));
  });

  // Step 2: Destination
  document.getElementById('scopeToggle').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.destinationScope = b.dataset.scope;
    state.destinationSlug = null;
    if (state.destinationScope === 'international') {
      state.preferredTransport = 'flight';
      document.getElementById('preferredTransportSelect').value = 'flight';
      if (!state.transportModes.includes('flight')) state.transportModes.push('flight');
    }
    syncScopeButtons();
  });
  document.getElementById('destModeToggle').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.destinationMode = b.dataset.mode;
    syncScopeButtons();
  });
  document.getElementById('destSearchInput').addEventListener('input', (e) => {
    state.destinationQuery = e.target.value.trim();
    renderDestinationSuggestions();
  });
  document.getElementById('destSuggestGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.dest-pick-card');
    if (!card) return;
    state.destinationSlug = card.dataset.slug;
    renderDestinationSuggestions();
  });

  // Step 3: Categories (multi-select)
  document.getElementById('categorySelectGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.cat-select-card');
    if (!card) return;
    const slug = card.dataset.cat;
    if (state.categories.includes(slug)) {
      if (state.categories.length > 1) state.categories = state.categories.filter((c) => c !== slug);
    } else {
      state.categories.push(slug);
    }
    renderCategoryCards();
  });

  // Step 4: Travellers
  document.getElementById('groupTypeGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    state.groupType = card.dataset.group;
    document.querySelectorAll('#groupTypeGrid .choice-card').forEach((c) => c.classList.toggle('selected', c === card));
    if (state.groupType === 'solo') {
      state.adults = 1;
      state.children = 0;
      document.getElementById('adultsInput').value = 1;
      document.getElementById('childrenInput').value = 0;
    }
  });
  document.getElementById('adultsInput').addEventListener('input', (e) => { state.adults = Math.max(1, Number(e.target.value) || 1); });
  document.getElementById('childrenInput').addEventListener('input', (e) => { state.children = Math.max(0, Number(e.target.value) || 0); });
  document.getElementById('startDateInput').addEventListener('change', (e) => { state.startDate = e.target.value; });
  document.getElementById('endDateInput').addEventListener('change', (e) => { state.endDate = e.target.value; });

  // Step 5: Accommodation
  document.getElementById('accommodationGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    state.accommodationType = card.dataset.acc;
    document.querySelectorAll('#accommodationGrid .choice-card').forEach((c) => c.classList.toggle('selected', c === card));
  });
  document.getElementById('roomTypeGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    state.roomType = card.dataset.room;
    document.querySelectorAll('#roomTypeGrid .choice-card').forEach((c) => c.classList.toggle('selected', c === card));
  });

  // Step 6: Food
  document.getElementById('foodPrefGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    state.foodPreference = card.dataset.food;
    document.querySelectorAll('#foodPrefGrid .choice-card').forEach((c) => c.classList.toggle('selected', c === card));
  });
  document.getElementById('diningStyleGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    const val = card.dataset.dining;
    if (state.diningStyles.includes(val)) {
      if (state.diningStyles.length > 1) state.diningStyles = state.diningStyles.filter((x) => x !== val);
    } else {
      state.diningStyles.push(val);
    }
    document.querySelectorAll('#diningStyleGrid .choice-card').forEach((c) => c.classList.toggle('selected', state.diningStyles.includes(c.dataset.dining)));
  });

  // Step 7: Transport
  document.getElementById('transportModesGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    const val = card.dataset.mode;
    if (state.transportModes.includes(val)) {
      if (state.transportModes.length > 1) state.transportModes = state.transportModes.filter((x) => x !== val);
    } else {
      state.transportModes.push(val);
    }
    document.querySelectorAll('#transportModesGrid .choice-card').forEach((c) => c.classList.toggle('selected', state.transportModes.includes(c.dataset.mode)));
    if (!state.transportModes.includes(state.preferredTransport)) {
      state.preferredTransport = state.transportModes[0];
      document.getElementById('preferredTransportSelect').value = state.preferredTransport;
    }
  });
  document.getElementById('preferredTransportSelect').addEventListener('change', (e) => {
    state.preferredTransport = e.target.value;
    if (!state.transportModes.includes(state.preferredTransport)) {
      state.transportModes.push(state.preferredTransport);
    }
  });

  // Step 8: Duration
  const customDays = document.getElementById('customDaysInput');
  document.getElementById('durationGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    state.durationDays = Number(card.dataset.days);
    customDays.value = state.durationDays;
    document.querySelectorAll('#durationGrid .choice-card').forEach((c) => c.classList.toggle('selected', c === card));
  });
  customDays.addEventListener('input', () => {
    state.durationDays = Math.min(30, Math.max(1, Number(customDays.value) || 1));
  });

  // Step 9: Additional Preferences
  document.getElementById('travelStylesGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.choice-card');
    if (!card) return;
    const val = card.dataset.style;
    if (state.travelStyles.includes(val)) {
      state.travelStyles = state.travelStyles.filter((x) => x !== val);
    } else {
      state.travelStyles.push(val);
    }
    card.classList.toggle('selected', state.travelStyles.includes(val));
  });

  // Nav buttons
  document.getElementById('prevStepBtn').addEventListener('click', () => goToStep(state.step - 1));
  document.getElementById('nextStepBtn').addEventListener('click', () => {
    setAlert('');
    if (state.step === 1 && (!state.budget || state.budget < 1000)) {
      return setAlert('Please enter a budget of at least ₹1,000.');
    }
    if (state.step === 3 && state.categories.length === 0) {
      return setAlert('Please select at least one travel experience category.');
    }
    goToStep(state.step + 1);
  });

  // Final Submit -> Strict Mandatory Auth Check -> Generate & Save
  document.getElementById('generateTripBtn').addEventListener('click', async () => {
    setAlert('');
    const user = await getCurrentUser(true);
    if (!user) {
      openAuthModal();
      return;
    }
    await executeTripGeneration();
  });
}

function buildTripPayload() {
  return {
    budget: Math.round(Number(state.budget) || 15000),
    budgetBasis: state.budgetBasis,
    destinationScope: state.destinationScope,
    destinationMode: state.destinationMode,
    destinationSlug: state.destinationSlug,
    destinationQuery: state.destinationQuery || null,
    categories: state.categories,
    adults: state.adults,
    children: state.children,
    groupType: state.groupType,
    startDate: state.startDate || null,
    endDate: state.endDate || null,
    accommodationType: state.accommodationType,
    roomType: state.roomType,
    foodPreference: state.foodPreference,
    diningStyles: state.diningStyles,
    transportModes: state.transportModes,
    preferredTransport: state.preferredTransport,
    durationDays: state.durationDays,
    travelStyles: state.travelStyles.length ? state.travelStyles : ['balanced'],
  };
}

async function executeTripGeneration() {
  const btn = document.getElementById('generateTripBtn');
  setAlert('');
  btn.disabled = true;
  btn.textContent = 'Generating Itinerary…';

  const payload = buildTripPayload();

  try {
    // Authenticated save + generate on backend
    const res = await api.post('/trips', payload);
    sessionStorage.removeItem('tripzen_planner_draft');
    sessionStorage.removeItem('tripzen_active_plan');
    showToast('Your personalized trip plan is ready and saved!', 'success');
    window.location.href = `./dashboard.html?tripId=${encodeURIComponent(res.data.id)}`;
  } catch (err) {
    if (err.status === 401 || err.code === 'AUTH_REQUIRED') {
      openAuthModal();
    } else if (err.status === 503 || err.status === 0 || err.code === 'BACKEND_OFFLINE' || err.code === 'NETWORK_ERROR') {
      const localPlan = generateLocalTripPlan(payload);
      sessionStorage.setItem('tripzen_active_plan', JSON.stringify(localPlan));
      sessionStorage.removeItem('tripzen_planner_draft');
      showToast('Trip plan generated in local preview mode!', 'success');
      window.location.href = './dashboard.html?source=draft';
    } else {
      const detail = err.details?.[0]?.message;
      setAlert(detail || err.message);
      showToast('Could not generate plan. Check inputs.', 'error');
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Generate My Trip Plan';
  }
}

function openAuthModal() {
  const modal = document.getElementById('plannerAuthModal');
  if (!modal) return;
  document.getElementById('plannerAuthAlert').innerHTML = '';
  modal.classList.add('open');
  document.getElementById('pLoginEmail')?.focus();
}

function closeAuthModal() {
  document.getElementById('plannerAuthModal')?.classList.remove('open');
}

function bindAuthModal() {
  const modal = document.getElementById('plannerAuthModal');
  if (!modal) return;

  const tabs = document.getElementById('plannerAuthTabs');
  const loginForm = document.getElementById('plannerLoginForm');
  const regForm = document.getElementById('plannerRegisterForm');
  const alertEl = document.getElementById('plannerAuthAlert');

  const setModalAlert = (msg, type = 'danger') => {
    alertEl.innerHTML = msg ? `<div class="notice notice-${type}">${escapeHtml(msg)}</div>` : '';
  };

  document.getElementById('closePlannerAuthBtn')?.addEventListener('click', closeAuthModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAuthModal();
  });

  tabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-auth-tab]');
    if (!btn) return;
    const mode = btn.dataset.authTab;
    setModalAlert('');
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    loginForm.style.display = mode === 'login' ? 'flex' : 'none';
    regForm.style.display = mode === 'register' ? 'flex' : 'none';
  });

  modal.querySelectorAll('.toggle-pwd-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      btn.textContent = isPwd ? 'Hide' : 'Show';
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setModalAlert('');
    const submitBtn = document.getElementById('pLoginSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in…';
    try {
      await api.post('/auth/login', {
        email: document.getElementById('pLoginEmail').value.trim(),
        password: document.getElementById('pLoginPassword').value,
      });
      clearUserCache();
      renderNavbar('planner', '../');
      closeAuthModal();
      showToast('Signed in! Generating your trip plan…', 'success');
      await executeTripGeneration();
    } catch (err) {
      setModalAlert(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Login & Generate My Trip';
    }
  });

  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setModalAlert('');
    const submitBtn = document.getElementById('pRegSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account…';
    try {
      await api.post('/auth/register', {
        fullName: document.getElementById('pRegName').value.trim(),
        email: document.getElementById('pRegEmail').value.trim(),
        password: document.getElementById('pRegPassword').value,
      });
      clearUserCache();
      renderNavbar('planner', '../');
      closeAuthModal();
      showToast('Account created! Generating your trip plan…', 'success');
      await executeTripGeneration();
    } catch (err) {
      const detail = err.details?.[0]?.message;
      setModalAlert(detail || err.message || 'Could not create account.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Free Account & Generate';
    }
  });
}

init();
