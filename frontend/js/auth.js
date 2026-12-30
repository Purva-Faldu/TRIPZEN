import { api } from './api.js';
import { renderNavbar, renderFooter, clearUserCache } from './components.js';
import { escapeHtml, showToast } from './utils.js';

const params = new URLSearchParams(window.location.search);
const initialMode = params.get('mode') || 'login';
const resetToken = params.get('token') || '';
const nextUrl = params.get('next') || './dashboard.html';

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const forgotForm = document.getElementById('forgotForm');
const resetForm = document.getElementById('resetForm');
const tabsWrap = document.getElementById('authTabs');
const alertBox = document.getElementById('authAlert');

function setAlert(message, type = 'danger') {
  alertBox.innerHTML = message ? `<div class="notice notice-${type}">${escapeHtml(message)}</div>` : '';
}

function setMode(mode) {
  setAlert('');
  loginForm.style.display = mode === 'login' ? 'flex' : 'none';
  registerForm.style.display = mode === 'register' ? 'flex' : 'none';
  forgotForm.style.display = mode === 'forgot' ? 'flex' : 'none';
  resetForm.style.display = mode === 'reset' ? 'flex' : 'none';
  tabsWrap.style.display = mode === 'login' || mode === 'register' ? 'flex' : 'none';

  tabsWrap.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function safeRedirect(target) {
  if (target && target.startsWith('./') && !target.includes('://')) {
    window.location.href = target;
  } else {
    window.location.href = './dashboard.html';
  }
}

async function init() {
  renderNavbar('auth', '../');
  renderFooter('../');

  setMode(resetToken ? 'reset' : initialMode);

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.auth-tab');
    if (btn) setMode(btn.dataset.mode);
  });

  document.getElementById('showForgotBtn')?.addEventListener('click', () => setMode('forgot'));
  document.getElementById('backToLoginFromForgot')?.addEventListener('click', () => setMode('login'));

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert('');
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await api.post('/auth/login', {
        email: document.getElementById('loginEmail').value.trim(),
        password: document.getElementById('loginPassword').value,
      });
      clearUserCache();
      showToast('Signed in successfully!', 'success');
      safeRedirect(nextUrl);
    } catch (err) {
      setAlert(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert('');
    const btn = registerForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await api.post('/auth/register', {
        fullName: document.getElementById('regName').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        password: document.getElementById('regPassword').value,
      });
      clearUserCache();
      showToast('Account created! Welcome to YatraSetu.', 'success');
      safeRedirect(nextUrl);
    } catch (err) {
      const detail = err.details?.[0]?.message;
      setAlert(detail || err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert('');
    const btn = forgotForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const res = await api.post('/auth/forgot-password', {
        email: document.getElementById('forgotEmail').value.trim(),
      });
      let msg = res.message || 'Check your inbox for a reset link.';
      if (res.devPreviewLink) {
        alertBox.innerHTML = `
          <div class="notice notice-info">
            <div>
              ${escapeHtml(msg)}<br />
              <small>Dev preview (SMTP unconfigured): <a href="${escapeHtml(res.devPreviewLink)}" style="text-decoration:underline;font-weight:700;">Open reset link</a></small>
            </div>
          </div>`;
      } else {
        setAlert(msg, 'success');
      }
    } catch (err) {
      setAlert(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert('');
    const btn = resetForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const res = await api.post('/auth/reset-password', {
        token: resetToken,
        password: document.getElementById('resetPassword').value,
      });
      setMode('login');
      setAlert(res.message || 'Password updated. Please sign in.', 'success');
    } catch (err) {
      setAlert(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  });
}

init();
