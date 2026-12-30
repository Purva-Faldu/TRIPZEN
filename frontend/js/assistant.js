/**
 * YatraSetu AI Travel Assistant Drawer Widget
 * Communicates strictly with the server-side /api/assistant/chat endpoint.
 */
import { api } from './api.js';
import { escapeHtml, showToast } from './utils.js';

const QUICK_PROMPTS = [
  'Can I complete this trip in ₹10,000?',
  'Suggest cheaper hotels.',
  'Replace expensive transportation.',
  'Add more adventure activities.',
  'Make my trip more relaxed.',
  'Suggest hidden places.',
  'Change my itinerary from 4 days to 6 days.',
];

export function mountAssistant({ getTripContext, onApplyPatch }) {
  if (document.getElementById('aiDrawer')) return;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'ai-fab no-print';
  fab.id = 'aiFab';
  fab.textContent = '✦ AI Travel Assistant';

  const drawer = document.createElement('aside');
  drawer.className = 'ai-drawer no-print';
  drawer.id = 'aiDrawer';
  drawer.setAttribute('aria-label', 'AI Travel Assistant');
  drawer.innerHTML = `
    <div class="ai-head">
      <div>
        <h4>YatraSetu AI Assistant</h4>
        <span style="font-size:0.72rem;color:rgba(255,255,255,0.75);" id="aiProviderBadge">Context-aware travel helper</span>
      </div>
      <button type="button" id="aiCloseBtn" style="color:#fff;font-size:1.3rem;" aria-label="Close assistant">×</button>
    </div>
    <div class="ai-messages" id="aiMessages">
      <div class="ai-msg assistant">Hi! I have your current trip plan in context. Ask me to adjust budget, swap transport, find cheaper stays, suggest hidden gems, or change trip duration.</div>
    </div>
    <div class="ai-prompts" id="aiQuickPrompts">
      ${QUICK_PROMPTS.map((q) => `<button type="button" class="ai-prompt-chip">${escapeHtml(q)}</button>`).join('')}
    </div>
    <form class="ai-input-bar" id="aiForm">
      <input type="text" id="aiInput" placeholder="Ask about your trip..." maxlength="1000" required />
      <button type="submit" class="btn btn-primary btn-sm">Send</button>
    </form>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(drawer);

  const messagesEl = drawer.querySelector('#aiMessages');
  const inputEl = drawer.querySelector('#aiInput');
  const badgeEl = drawer.querySelector('#aiProviderBadge');
  const history = [];

  const appendMsg = (role, text, suggestedPatch = null) => {
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    div.textContent = text;
    if (suggestedPatch && typeof onApplyPatch === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-sm';
      btn.style.marginTop = '0.6rem';
      btn.style.display = 'inline-flex';
      btn.textContent = 'Apply Change & Regenerate';
      btn.addEventListener('click', () => {
        onApplyPatch(suggestedPatch);
        btn.disabled = true;
        btn.textContent = 'Applied ✓';
      });
      div.appendChild(document.createElement('br'));
      div.appendChild(btn);
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    appendMsg('user', trimmed);
    history.push({ role: 'user', content: trimmed });
    inputEl.value = '';

    const typing = document.createElement('div');
    typing.className = 'ai-msg assistant';
    typing.textContent = 'Thinking…';
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const ctx = getTripContext ? getTripContext() : null;
      const res = await api.post('/assistant/chat', {
        message: trimmed,
        tripId: ctx?.id || null,
        tripContext: ctx || null,
        history: history.slice(-8),
      });
      typing.remove();
      const { reply, suggestedPatch, provider } = res.data;
      badgeEl.textContent = provider === 'fallback'
        ? 'Smart built-in mode (no live AI key)'
        : `Connected via ${provider}`;
      appendMsg('assistant', reply, suggestedPatch);
      history.push({ role: 'assistant', content: reply });
    } catch (err) {
      typing.remove();
      if (err.status === 503 || err.status === 0 || err.code === 'BACKEND_OFFLINE' || err.code === 'NETWORK_ERROR') {
        const ctx = getTripContext ? getTripContext() : null;
        const dest = ctx?.destination?.name || 'your destination';
        const q = trimmed.toLowerCase();
        let reply = `I'm running in local preview mode for your ${ctx?.preferences?.durationDays || 4}-day ${dest} plan.\n\nTry asking to switch to cheaper hotels, use train transport, make the trip more relaxed, or change duration!`;
        let patch = null;
        if (q.includes('hotel') || q.includes('cheap')) {
          reply = `For ${dest}, switching to a Hostel or Homestay can lower accommodation costs significantly (estimated). Click below to apply and regenerate!`;
          patch = { accommodationType: 'hostel' };
        } else if (q.includes('transport') || q.includes('train') || q.includes('bus') || q.includes('expensive')) {
          reply = `Switching to Train or Bus for domestic routes typically offers the best cost-to-comfort balance (estimated). Click below to update!`;
          patch = { preferredTransport: ctx?.destination?.scope === 'international' ? 'flight' : 'train' };
        } else if (q.includes('relax') || q.includes('slow')) {
          reply = `I can slow down the pace for ${dest} with longer midday rest breaks and less crowded viewpoints. Click below to apply!`;
          patch = { travelStyles: ['relaxed', 'less_crowded'] };
        } else if (q.includes('adventure')) {
          reply = `Let's add more active morning experiences to your ${dest} schedule while keeping afternoon rest intact.`;
          patch = { travelStyles: [...new Set([...(ctx?.preferences?.travelStyles || []), 'adventure'])] };
        } else {
          const dm = q.match(/(\d{1,2})\s*days?/);
          if (dm) {
            const newDays = Math.min(30, Math.max(1, Number(dm[1])));
            reply = `I can rebuild your ${dest} itinerary for ${newDays} days with recalculated stay, food, and transit estimates.`;
            patch = { durationDays: newDays };
          }
        }
        badgeEl.textContent = 'Local preview mode';
        appendMsg('assistant', reply, patch);
        history.push({ role: 'assistant', content: reply });
      } else {
        appendMsg('assistant', err.message || 'Sorry, I could not respond right now.');
        showToast('Assistant temporarily unavailable.', 'warning');
      }
    }
  };

  fab.addEventListener('click', () => drawer.classList.toggle('open'));
  drawer.querySelector('#aiCloseBtn').addEventListener('click', () => drawer.classList.remove('open'));
  drawer.querySelector('#aiQuickPrompts').addEventListener('click', (e) => {
    const chip = e.target.closest('.ai-prompt-chip');
    if (chip) sendMessage(chip.textContent);
  });
  drawer.querySelector('#aiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });
}
