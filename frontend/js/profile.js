import { api } from './api.js';
import { renderNavbar, renderFooter, clearUserCache } from './components.js';
import { escapeHtml, formatINR, showToast } from './utils.js';

async function init() {
  renderNavbar('profile', '../');
  renderFooter('../');

  try {
    const meRes = await api.get('/auth/me');
    const { user, profile } = meRes.data;
    document.getElementById('profName').value = user.fullName || '';
    document.getElementById('profEmail').value = user.email || '';
    document.getElementById('profCity').value = profile?.homeCity || '';
    document.getElementById('profFood').value = profile?.defaultFoodPreference || 'vegetarian';
    document.getElementById('profStyle').value = profile?.defaultTravelStyle || 'balanced';
    document.getElementById('profPhone').value = profile?.phone || '';
    document.getElementById('profBio').value = profile?.bio || '';
  } catch (_) {
    window.location.href = './auth.html?mode=login&next=./profile.html';
    return;
  }

  try {
    const favRes = await api.get('/saved-destinations');
    const favs = favRes?.data || [];
    const host = document.getElementById('savedFavsHost');
    if (!favs.length) {
      host.innerHTML = 'No favourite destinations saved yet. <a href="./destinations.html" style="color:var(--color-primary);font-weight:600;">Explore destinations →</a>';
    } else {
      host.innerHTML = favs.map((d) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.65rem 0;border-bottom:1px solid var(--color-border);">
          <div>
            <strong style="color:var(--color-secondary);">${escapeHtml(d.name)}</strong>
            <div class="form-hint">${escapeHtml(d.stateOrRegion)}, ${escapeHtml(d.country)} · From ${formatINR(d.dailyBudgetMin)}/day est.</div>
          </div>
          <a href="./planner.html?destination=${encodeURIComponent(d.slug)}&scope=${encodeURIComponent(d.scope)}" class="btn btn-primary btn-sm">Plan</a>
        </div>
      `).join('');
    }
  } catch (_) {}

  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', {
        fullName: document.getElementById('profName').value.trim(),
        homeCity: document.getElementById('profCity').value.trim() || null,
        defaultFoodPreference: document.getElementById('profFood').value,
        defaultTravelStyle: document.getElementById('profStyle').value,
        phone: document.getElementById('profPhone').value.trim() || null,
        bio: document.getElementById('profBio').value.trim() || null,
      });
      clearUserCache();
      showToast('Profile updated!', 'success');
      renderNavbar('profile', '../');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
      await api.post('/auth/logout', {});
    } catch (_) {}
    clearUserCache();
    showToast('Signed out safely.', 'info');
    window.location.href = '../index.html';
  });
}

init();
