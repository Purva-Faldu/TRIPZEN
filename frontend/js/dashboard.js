import { api } from './api.js';
import { renderNavbar, renderFooter, getCurrentUser } from './components.js';
import { escapeHtml, formatINR, formatLabel, showToast } from './utils.js';
import { renderBudgetDonut, renderBudgetBars } from './charts.js';
import { renderTripMap } from './map.js';
import { mountAssistant } from './assistant.js';
import { generateLocalTripPlan } from './local-planner-engine.js';
import { downloadTripPdf, openFormattedPrintView } from './pdf-export.js';

const params = new URLSearchParams(window.location.search);
let currentTrip = null;
let savedTrips = [];
let mapRendered = false;

async function init() {
  renderNavbar('dashboard', '../');
  renderFooter('../');

  const user = await getCurrentUser();
  const tripIdParam = params.get('tripId');
  const sourceParam = params.get('source');

  if (user) {
    await fetchSavedTrips();
  }

  if (tripIdParam && user) {
    try {
      const res = await api.get(`/trips/${encodeURIComponent(tripIdParam)}`);
      currentTrip = res.data;
    } catch (err) {
      showToast(err.message, 'error');
    }
  } else if (sourceParam === 'draft' || sessionStorage.getItem('tripzen_active_plan')) {
    try {
      currentTrip = JSON.parse(sessionStorage.getItem('tripzen_active_plan'));
    } catch (_) {
      currentTrip = null;
    }
  } else if (savedTrips.length > 0) {
    try {
      const res = await api.get(`/trips/${encodeURIComponent(savedTrips[0].id)}`);
      currentTrip = res.data;
    } catch (_) {}
  }

  if (!currentTrip) {
    document.getElementById('dashEmpty').style.display = 'block';
    document.getElementById('dashContent').style.display = 'none';
    return;
  }

  document.getElementById('dashEmpty').style.display = 'none';
  document.getElementById('dashContent').style.display = 'block';

  bindTabs();
  bindActions();
  renderAll();

  mountAssistant({
    getTripContext: () => currentTrip,
    onApplyPatch: async (patch) => {
      await regenerateWithOverrides(patch);
    },
  });
}

async function fetchSavedTrips() {
  try {
    const res = await api.get('/trips');
    savedTrips = res?.data || [];
  } catch (_) {
    savedTrips = [];
  }
}

function renderAll() {
  const t = currentTrip;
  const isSaved = Boolean(t.id);
  const b = t.budget;
  const p = t.preferences;

  document.getElementById('dashStatusBadge').textContent = isSaved ? `Saved Trip · ${formatLabel(t.status || 'planned')}` : 'Generated Draft (Not Saved Yet)';
  document.getElementById('dashTitle').textContent = t.title;
  document.getElementById('dashMeta').innerHTML = `
    <span>Destination: <strong>${escapeHtml(t.destination.name)}${t.destination.country ? ', ' + escapeHtml(t.destination.country) : ''}</strong></span>
    <span>Duration: <strong>${p.durationDays} Day(s)</strong></span>
    <span>Travellers: <strong>${b.travellers} (${formatLabel(p.groupType)})</strong></span>
    <span>Diet: <strong>${escapeHtml(formatLabel(p.foodPreference))}</strong></span>
    <span>Transport: <strong>${escapeHtml(formatLabel(p.preferredTransport))}</strong></span>
  `;

  document.getElementById('saveTripBtn').style.display = isSaved ? 'none' : 'inline-flex';
  document.getElementById('shareTripBtn').style.display = isSaved ? 'inline-flex' : 'none';
  document.getElementById('deleteTripBtn').style.display = isSaved ? 'inline-flex' : 'none';

  // Budget status alert
  const alertBox = document.getElementById('budgetAlertBox');
  if (!b.isSufficient) {
    alertBox.innerHTML = `
      <div class="notice notice-danger">
        <div>
          <strong>Budget Shortfall Warning (${formatINR(b.shortfallInr)} over your limit):</strong>
          Your selected preferences exceed ${formatINR(b.totalBudgetInr)}. We never hide over-budget costs — review the cost-saving alternatives in the <strong>Budget Breakdown</strong> tab or click <strong>Edit &amp; Regenerate</strong>.
        </div>
      </div>`;
  } else if (b.optimizedNotes?.length) {
    alertBox.innerHTML = `
      <div class="notice notice-success">
        <div><strong>Smart Budget Applied:</strong> ${escapeHtml(b.optimizedNotes.join(' '))}</div>
      </div>`;
  } else {
    alertBox.innerHTML = `
      <div class="notice notice-success">
        <div><strong>Within Budget:</strong> Estimated cost fits comfortably inside ${formatINR(b.totalBudgetInr)}, leaving <strong>${formatINR(b.remainingBudgetInr)}</strong> unallocated plus a safety emergency buffer.</div>
      </div>`;
  }

  // KPIs
  document.getElementById('kpiStrip').innerHTML = `
    <div class="kpi-card">
      <span class="label">Total Budget</span>
      <strong class="val">${formatINR(b.totalBudgetInr)}</strong>
      <small>${b.budgetBasis === 'per_person' ? 'Calculated from per-person budget' : 'Total group budget'}</small>
    </div>
    <div class="kpi-card">
      <span class="label">Estimated Expense</span>
      <strong class="val ${b.isSufficient ? 'good' : 'warn'}">${formatINR(b.estimatedTotalInr)}</strong>
      <small>${b.isSufficient ? 'Includes 8 categories + buffer' : 'Shortfall: ' + formatINR(b.shortfallInr)}</small>
    </div>
    <div class="kpi-card">
      <span class="label">Remaining / Per Person</span>
      <strong class="val">${formatINR(b.remainingBudgetInr)}</strong>
      <small>Est. cost per person: ${formatINR(b.costPerPersonInr)}</small>
    </div>
    <div class="kpi-card">
      <span class="label">Daily Average</span>
      <strong class="val">${formatINR(b.dailyAverageInr)}</strong>
      <small>Across ${p.durationDays} day(s) · ${b.roomsNeeded || 1} room(s)</small>
    </div>
  `;

  renderItinerary();
  renderBudgetPanel();
  renderHotelsPanel();
  renderFoodPanel();
  renderTransportPanel();
  renderSavedTripsPanel();

  mapRendered = false;
  if (document.querySelector('.tab-panel[data-panel="map"]').classList.contains('active')) {
    renderTripMap('tripMapCanvas', 'mapPinList', currentTrip);
    mapRendered = true;
  }
}

function renderItinerary() {
  const host = document.getElementById('panelItinerary');
  const days = currentTrip.itinerary || [];

  host.innerHTML = days.map((d) => `
    <article class="day-card">
      <div class="day-card-head">
        <div>
          <h3>Day ${d.dayNumber}: ${escapeHtml(d.theme)}</h3>
          <span class="day-rest-note">${escapeHtml(d.restNote || '')}</span>
        </div>
        <div style="text-align:right;">
          ${d.date ? `<span class="badge badge-navy">${escapeHtml(d.date)}</span>` : ''}
          <span class="badge badge-emerald">Day Est. ${formatINR(d.estimatedDayCostInr)}</span>
        </div>
      </div>
      <div class="timeline">
        ${(d.activities || []).map((a) => `
          <div class="tl-item">
            <div class="tl-time">${escapeHtml(a.timeSlot)}</div>
            <div class="tl-body">
              <h4>${escapeHtml(a.title)}</h4>
              <p>${escapeHtml(a.description || '')}</p>
              <div class="tl-tags">
                ${a.locationName ? `<span class="badge badge-navy">${escapeHtml(a.locationName)}</span>` : ''}
                ${a.travelTimeMinutes ? `<span>Transit: ~${a.travelTimeMinutes} min</span>` : ''}
                ${a.transportMode ? `<span>Mode: ${escapeHtml(a.transportMode)}</span>` : ''}
                ${a.foodRecommendation ? `<span class="badge badge-orange">Food: ${escapeHtml(a.foodRecommendation)}</span>` : ''}
              </div>
            </div>
            <div class="tl-cost">${a.estimatedCostInr > 0 ? formatINR(a.estimatedCostInr) : 'Included / Free'}</div>
          </div>
        `).join('')}
      </div>
    </article>
  `).join('');
}

function renderBudgetPanel() {
  const b = currentTrip.budget;
  renderBudgetDonut(document.getElementById('budgetDonutHost'), b.lineItems, b.estimatedTotalInr);
  renderBudgetBars(document.getElementById('budgetBarsHost'), b.lineItems);

  const altHost = document.getElementById('budgetAlternativesHost');
  if (b.alternatives?.length) {
    altHost.innerHTML = `
      <h3 style="font-size:1.1rem;margin-bottom:0.75rem;color:var(--color-danger);">Practical Cost-Saving Alternatives</h3>
      <div style="display:grid;gap:0.75rem;">
        ${b.alternatives.map((alt) => `
          <div class="notice notice-warning" style="justify-content:space-between;flex-wrap:wrap;">
            <div>
              <strong>${escapeHtml(alt.title)}</strong>
              <div>${escapeHtml(alt.description)}</div>
            </div>
            ${alt.estimatedSavingInr > 0 ? `<span class="badge badge-emerald">Save ~${formatINR(alt.estimatedSavingInr)}</span>` : ''}
          </div>
        `).join('')}
      </div>`;
  } else {
    altHost.innerHTML = `<div class="notice notice-info"><div>${escapeHtml(b.dataNotice || 'All costs are realistic planning estimates, not live ticket or hotel quotes.')}</div></div>`;
  }
}

function renderHotelsPanel() {
  const host = document.getElementById('panelHotels');
  const hData = currentTrip.hotels || { recommendations: [] };
  host.innerHTML = `
    <div class="notice notice-warning" style="margin-bottom:1.25rem;">
      <div><strong>Sample / Estimated Data:</strong> ${escapeHtml(hData.disclaimer || 'Hotel listings, prices, and ratings are sample estimates because live hotel API integration is not configured.')}</div>
    </div>
    <div class="rec-grid">
      ${(hData.recommendations || []).map((h) => {
        const img = h.imageUrl?.startsWith('/') ? '..' + h.imageUrl : (h.imageUrl || '../assets/images/cat-mountains.jpg');
        return `
          <article class="rec-card">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(h.name)}" loading="lazy" />
            <div class="rec-card-body">
              <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem;">
                <h3 style="font-size:1.05rem;">${escapeHtml(h.name)}</h3>
                <span class="badge badge-orange">★ ${escapeHtml(h.rating)}*</span>
              </div>
              <div class="form-hint">${escapeHtml(h.location)} · ${h.distanceFromAttractionsKm} km from center</div>
              <div style="font-size:0.92rem;"><strong>${formatINR(h.estimatedPricePerNightInr)}</strong> <span class="form-hint">/ night est. · ${h.roomsRecommended} room(s)</span></div>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <span class="badge badge-navy">${escapeHtml(formatLabel(h.category))}</span>
                <span class="badge ${h.fitsBudget ? 'badge-success' : 'badge-warning'}">${h.fitsBudget ? 'Fits Budget Target' : 'Stretch Option'}</span>
              </div>
              <div class="amenity-list">
                ${(h.amenities || []).map((am) => `<span class="badge badge-emerald">${escapeHtml(am)}</span>`).join('')}
              </div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderFoodPanel() {
  const host = document.getElementById('panelFood');
  const fData = currentTrip.restaurants || { recommendations: [] };
  host.innerHTML = `
    <div class="notice notice-info" style="margin-bottom:1.25rem;">
      <div><strong>Strict Dietary Filter (${escapeHtml(fData.dietaryPolicy || '')}):</strong> ${escapeHtml(fData.disclaimer || '')}</div>
    </div>
    <div class="rec-grid">
      ${(fData.recommendations || []).map((r) => `
        <article class="card">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem;margin-bottom:0.35rem;">
            <h3 style="font-size:1.05rem;">${escapeHtml(r.name)}</h3>
            <span class="badge badge-orange">★ ${escapeHtml(r.rating)}*</span>
          </div>
          <div class="form-hint" style="margin-bottom:0.6rem;">${escapeHtml(r.cuisine)} · ${escapeHtml(r.location)}</div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.6rem;">
            <span class="badge badge-emerald">${escapeHtml(r.diningStyleLabel)}</span>
            <span class="badge badge-navy">${formatINR(r.estimatedMealCostInr)} / meal est.</span>
          </div>
          <div style="font-size:0.85rem;color:var(--color-text-muted);">
            <strong>Recommended:</strong> ${(r.recommendedDishes || []).map(escapeHtml).join(', ')}
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderTransportPanel() {
  const host = document.getElementById('panelTransport');
  const tData = currentTrip.transport || { options: [] };
  host.innerHTML = `
    <div class="notice notice-warning" style="margin-bottom:1.25rem;">
      <div><strong>Estimated Fares Only:</strong> ${escapeHtml(tData.disclaimer || '')}</div>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Travel Mode</th>
            <th>Est. Round-Trip (Group)</th>
            <th>Est. Per Person</th>
            <th>Distance</th>
            <th>Est. One-Way Duration</th>
            <th>Best For</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${(tData.options || []).map((o) => `
            <tr class="${o.isSelected ? 'selected-row' : ''}">
              <td><strong>${escapeHtml(o.label)}</strong> ${o.isSelected ? '<span class="badge badge-emerald">Selected</span>' : ''}</td>
              <td><strong>${formatINR(o.estimatedRoundTripCostInr)}</strong></td>
              <td>${formatINR(o.estimatedPerPersonInr)}</td>
              <td>~${o.distanceKm} km</td>
              <td>~${o.estimatedOneWayDurationHours} hrs</td>
              <td>${escapeHtml(o.recommendedFor)}</td>
              <td>${o.isSelected ? '—' : `<button type="button" class="btn btn-outline btn-sm swap-transport-btn" data-mode="${escapeHtml(o.mode)}">Use Mode</button>`}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  host.querySelectorAll('.swap-transport-btn').forEach((btn) => {
    btn.addEventListener('click', () => regenerateWithOverrides({ preferredTransport: btn.dataset.mode }));
  });
}

function renderSavedTripsPanel() {
  const host = document.getElementById('panelSaved');
  if (!savedTrips.length) {
    host.innerHTML = `
      <div class="empty-state">
        <h3>No saved trips yet</h3>
        <p>Sign in and click <strong>Save Trip</strong> above to keep your itineraries, compare budgets side-by-side, and create shareable links.</p>
        <a href="./planner.html" class="btn btn-primary">Plan Another Trip</a>
      </div>`;
    return;
  }

  host.innerHTML = `
    <div class="saved-trips-grid" style="margin-bottom:2rem;">
      ${savedTrips.map((st) => `
        <article class="card" style="display:flex;flex-direction:column;gap:0.65rem;">
          <div style="display:flex;justify-content:space-between;align-items:start;">
            <h3 style="font-size:1.05rem;">${escapeHtml(st.title)}</h3>
            <span class="badge ${st.budget.isSufficient ? 'badge-success' : 'badge-warning'}">${st.budget.isSufficient ? 'On Budget' : 'Over'}</span>
          </div>
          <div class="form-hint">${escapeHtml(st.destination.name)} · ${st.preferences.durationDays} Day(s) · ${st.budget.travellers} Pax</div>
          <div style="font-size:0.9rem;">Est. <strong>${formatINR(st.budget.estimatedTotalInr)}</strong> / Budget ${formatINR(st.budget.totalBudgetInr)}</div>
          <div style="display:flex;gap:0.5rem;margin-top:auto;">
            <a href="./dashboard.html?tripId=${encodeURIComponent(st.id)}" class="btn btn-primary btn-sm">Open Trip</a>
          </div>
        </article>
      `).join('')}
    </div>

    ${savedTrips.length >= 2 ? `
      <h3 style="font-size:1.15rem;margin-bottom:0.75rem;">Cost Comparison</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Trip</th><th>Destination</th><th>Days</th><th>Travellers</th><th>Budget</th><th>Est. Total</th><th>Daily Avg</th></tr>
          </thead>
          <tbody>
            ${savedTrips.slice(0, 5).map((st) => `
              <tr>
                <td><strong>${escapeHtml(st.title)}</strong></td>
                <td>${escapeHtml(st.destination.name)}</td>
                <td>${st.preferences.durationDays}</td>
                <td>${st.budget.travellers}</td>
                <td>${formatINR(st.budget.totalBudgetInr)}</td>
                <td><strong>${formatINR(st.budget.estimatedTotalInr)}</strong></td>
                <td>${formatINR(st.budget.dailyAverageInr)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
  `;
}

async function regenerateWithOverrides(overrides) {
  const payload = {
    ...currentTrip.preferences,
    destinationSlug: currentTrip.destination.slug,
    destinationMode: 'specific',
    ...overrides,
  };
  try {
    if (currentTrip.id) {
      const res = await api.post(`/trips/${encodeURIComponent(currentTrip.id)}/regenerate`, payload);
      currentTrip = res.data;
      await fetchSavedTrips();
      window.history.replaceState({}, '', `./dashboard.html?tripId=${encodeURIComponent(currentTrip.id)}`);
    } else {
      const res = await api.post('/trips/generate', payload);
      currentTrip = res.data;
      sessionStorage.setItem('tripzen_active_plan', JSON.stringify(currentTrip));
    }
    showToast('Itinerary updated!', 'success');
    renderAll();
  } catch (err) {
    if (err.status === 503 || err.status === 0 || err.code === 'BACKEND_OFFLINE' || err.code === 'NETWORK_ERROR') {
      currentTrip = generateLocalTripPlan(payload);
      sessionStorage.setItem('tripzen_active_plan', JSON.stringify(currentTrip));
      showToast('Itinerary updated in local preview mode!', 'success');
      renderAll();
    } else {
      showToast(err.message, 'error');
    }
  }
}

function bindTabs() {
  document.getElementById('dashTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.dash-tab');
    if (!btn) return;
    const key = btn.dataset.tab;
    document.querySelectorAll('.dash-tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === key));
    if (key === 'map' && !mapRendered) {
      renderTripMap('tripMapCanvas', 'mapPinList', currentTrip);
      mapRendered = true;
    }
  });
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('dashModal').classList.add('open');
}

function closeModal() {
  document.getElementById('dashModal').classList.remove('open');
}

function bindActions() {
  document.getElementById('closeModalBtn').addEventListener('click', closeModal);
  document.getElementById('dashModal').addEventListener('click', (e) => {
    if (e.target.id === 'dashModal') closeModal();
  });

  document.getElementById('printPdfBtn').addEventListener('click', () => downloadTripPdf(currentTrip));
  document.getElementById('bottomDownloadPdfBtn')?.addEventListener('click', () => downloadTripPdf(currentTrip));
  document.getElementById('bottomPrintBtn')?.addEventListener('click', () => openFormattedPrintView(currentTrip));

  document.getElementById('saveTripBtn').addEventListener('click', async () => {
    const user = await getCurrentUser();
    if (!user) {
      showToast('Please sign in to save your trip permanently.', 'warning');
      setTimeout(() => {
        window.location.href = `./auth.html?mode=login&next=${encodeURIComponent('./dashboard.html?source=draft')}`;
      }, 700);
      return;
    }
    const payload = {
      ...currentTrip.preferences,
      title: currentTrip.title,
      destinationSlug: currentTrip.destination.slug,
      destinationMode: 'specific',
    };
    try {
      const res = await api.post('/trips', payload);
      currentTrip = res.data;
      sessionStorage.removeItem('tripzen_active_plan');
      await fetchSavedTrips();
      window.history.replaceState({}, '', `./dashboard.html?tripId=${encodeURIComponent(currentTrip.id)}`);
      showToast('Trip saved to your dashboard!', 'success');
      renderAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('editTripBtn').addEventListener('click', () => {
    const p = currentTrip.preferences;
    openModal(
      'Edit & Regenerate Trip',
      `
      <form id="editTripForm" style="display:flex;flex-direction:column;gap:0.9rem;">
        <div class="form-group">
          <label class="form-label">Budget (INR ₹)</label>
          <input class="form-input" name="budget" type="number" min="1000" max="5000000" value="${escapeHtml(p.budget)}" required />
        </div>
        <div class="two-col" style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
          <div class="form-group">
            <label class="form-label">Duration (Days)</label>
            <input class="form-input" name="durationDays" type="number" min="1" max="30" value="${escapeHtml(p.durationDays)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Accommodation</label>
            <select class="form-select" name="accommodationType">
              ${['hostel', 'camping', 'budget', 'homestay', 'standard', 'resort', 'premium', 'luxury'].map((a) => `<option value="${a}" ${p.accommodationType === a ? 'selected' : ''}>${formatLabel(a)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="two-col" style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
          <div class="form-group">
            <label class="form-label">Food Preference</label>
            <select class="form-select" name="foodPreference">
              ${['vegetarian', 'pure_veg', 'jain', 'non_veg', 'vegan', 'no_preference'].map((f) => `<option value="${f}" ${p.foodPreference === f ? 'selected' : ''}>${formatLabel(f)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Transport Mode</label>
            <select class="form-select" name="preferredTransport">
              ${['train', 'bus', 'flight', 'private_car', 'rental_car', 'bike', 'self_drive', 'public_transport'].map((m) => `<option value="${m}" ${p.preferredTransport === m ? 'selected' : ''}>${formatLabel(m)}</option>`).join('')}
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-lg">Regenerate Itinerary</button>
      </form>
      `
    );
    document.getElementById('editTripForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      closeModal();
      await regenerateWithOverrides({
        budget: Number(fd.get('budget')),
        budgetBasis: 'total',
        durationDays: Number(fd.get('durationDays')),
        accommodationType: fd.get('accommodationType'),
        foodPreference: fd.get('foodPreference'),
        preferredTransport: fd.get('preferredTransport'),
      });
    });
  });

  document.getElementById('shareTripBtn').addEventListener('click', async () => {
    try {
      const res = await api.post(`/trips/${encodeURIComponent(currentTrip.id)}/share`, { expiresInDays: 30 });
      const url = res.data.shareUrl;
      openModal(
        'Secure Share Link',
        `
        <p class="form-hint" style="margin-bottom:0.8rem;">Anyone with this token link can view a read-only version of your itinerary (expires in 30 days).</p>
        <input class="form-input" id="shareUrlCopy" value="${escapeHtml(url)}" readonly style="margin-bottom:0.8rem;" />
        <button type="button" class="btn btn-primary" id="copyShareBtn">Copy Link</button>
        `
      );
      document.getElementById('copyShareBtn').addEventListener('click', () => {
        navigator.clipboard?.writeText(url).catch(() => {});
        showToast('Share link copied!', 'success');
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('deleteTripBtn').addEventListener('click', async () => {
    if (!currentTrip.id || !confirm('Delete this saved trip permanently?')) return;
    try {
      await api.del(`/trips/${encodeURIComponent(currentTrip.id)}`);
      showToast('Trip deleted.', 'success');
      window.location.href = './dashboard.html';
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

init();
