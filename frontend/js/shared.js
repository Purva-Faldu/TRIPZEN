import { api } from './api.js';
import { renderNavbar, renderFooter } from './components.js';
import { escapeHtml, formatINR, formatLabel } from './utils.js';
import { renderBudgetDonut, renderBudgetBars } from './charts.js';

const params = new URLSearchParams(window.location.search);
const token = params.get('token') || '';
const host = document.getElementById('sharedHost');

async function init() {
  renderNavbar('', '../');
  renderFooter('../');

  if (!token) {
    host.innerHTML = `<div class="empty-state"><h3>Invalid share link</h3><p>No share token was provided.</p><a href="../index.html" class="btn btn-primary">Go Home</a></div>`;
    return;
  }

  try {
    const res = await api.get(`/shared/${encodeURIComponent(token)}`);
    const { trip, viewCount } = res.data;
    const b = trip.budget;

    host.innerHTML = `
      <section class="dash-hero">
        <div>
          <span class="eyebrow" style="background:rgba(255,255,255,0.18);color:#fff;">Read-Only Shared Itinerary · ${viewCount} view(s)</span>
          <h1>${escapeHtml(trip.title)}</h1>
          <div class="dash-hero-meta">
            <span>Destination: <strong>${escapeHtml(trip.destination.name)}</strong></span>
            <span>Duration: <strong>${trip.preferences.durationDays} Day(s)</strong></span>
            <span>Travellers: <strong>${b.travellers}</strong></span>
            <span>Diet: <strong>${escapeHtml(formatLabel(trip.preferences.foodPreference))}</strong></span>
          </div>
        </div>
        <div class="dash-actions no-print">
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">Print / Save PDF</button>
          <a href="./planner.html" class="btn btn-on-dark btn-sm">Plan Your Own</a>
        </div>
      </section>

      <div class="card" style="margin-bottom:1.5rem;">
        <h2 style="font-size:1.3rem;margin-bottom:1rem;">Budget Summary</h2>
        <div class="budget-grid">
          <div class="chart-box" id="sharedDonut"></div>
          <div class="bar-list" id="sharedBars"></div>
        </div>
      </div>

      ${(trip.itinerary || []).map((d) => `
        <article class="day-card">
          <div class="day-card-head">
            <div>
              <h3>Day ${d.dayNumber}: ${escapeHtml(d.theme)}</h3>
              <span class="day-rest-note">${escapeHtml(d.restNote || '')}</span>
            </div>
            <span class="badge badge-emerald">Day Est. ${formatINR(d.estimatedDayCostInr)}</span>
          </div>
          <div class="timeline">
            ${(d.activities || []).map((a) => `
              <div class="tl-item">
                <div class="tl-time">${escapeHtml(a.timeSlot)}</div>
                <div class="tl-body">
                  <h4>${escapeHtml(a.title)}</h4>
                  <p>${escapeHtml(a.description || '')}</p>
                </div>
                <div class="tl-cost">${a.estimatedCostInr > 0 ? formatINR(a.estimatedCostInr) : 'Free / Included'}</div>
              </div>
            `).join('')}
          </div>
        </article>
      `).join('')}
    `;

    renderBudgetDonut(document.getElementById('sharedDonut'), b.lineItems, b.estimatedTotalInr);
    renderBudgetBars(document.getElementById('sharedBars'), b.lineItems);
  } catch (err) {
    host.innerHTML = `<div class="empty-state"><h3>Link unavailable</h3><p>${escapeHtml(err.message)}</p><a href="../index.html" class="btn btn-primary">Explore YatraSetu</a></div>`;
  }
}

init();
