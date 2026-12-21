/**
 * TRIPZEN Pure-SVG Budget Chart Renderer
 * Harmonized 60:30:10 Sage, Forest & Warm Gold Palette.
 */
import { escapeHtml, formatINR } from './utils.js';

const CHART_COLORS = [
  '#173D35', // Transportation - Primary Dark Forest
  '#245447', // Accommodation - Dark Hover Forest
  '#D49A55', // Food - Warm Gold Accent
  '#4A6B60', // Sightseeing - Deep Sage
  '#64746B', // Activities - Secondary Text Sage
  '#87948C', // Local Transport - Muted Sage
  '#A8BDB1', // Shopping - Primary Mid-tone
  '#C4D4CA', // Emergency Buffer - Light Mid-tone
];

export function renderBudgetDonut(container, lineItems, totalEst) {
  if (!container || !Array.isArray(lineItems)) return;
  const total = Math.max(1, lineItems.reduce((s, i) => s + (i.amountInr || 0), 0));
  const r = 74;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const segments = lineItems.map((item, idx) => {
    const frac = (item.amountInr || 0) / total;
    const len = frac * circ;
    const seg = `<circle
      cx="100" cy="100" r="${r}"
      fill="none"
      stroke="${CHART_COLORS[idx % CHART_COLORS.length]}"
      stroke-width="24"
      stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}"
      stroke-dashoffset="${(-offset).toFixed(2)}"
      transform="rotate(-90 100 100)"
    ><title>${escapeHtml(item.label)}: ${formatINR(item.amountInr)} (${item.sharePercent}%)</title></circle>`;
    offset += len;
    return seg;
  }).join('');

  container.innerHTML = `
    <svg viewBox="0 0 200 200" width="228" height="228" role="img" aria-label="Budget breakdown donut chart">
      <circle cx="100" cy="100" r="${r}" fill="none" stroke="#EDF1ED" stroke-width="24" />
      ${segments}
      <text x="100" y="94" text-anchor="middle" font-size="11" font-weight="500" fill="#64746B" font-family="Plus Jakarta Sans, sans-serif">Est. Total</text>
      <text x="100" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#173D35" font-family="Outfit, sans-serif">${escapeHtml(formatINR(totalEst))}</text>
    </svg>
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;font-size:0.75rem;">
      ${lineItems.map((item, idx) => `
        <span style="display:inline-flex;align-items:center;gap:6px;color:#64746B;">
          <i style="width:10px;height:10px;border-radius:3px;background:${CHART_COLORS[idx % CHART_COLORS.length]};display:inline-block;"></i>
          ${escapeHtml(item.label)}
        </span>
      `).join('')}
    </div>
  `;
}

export function renderBudgetBars(container, lineItems) {
  if (!container || !Array.isArray(lineItems)) return;
  const maxVal = Math.max(1, ...lineItems.map((i) => i.amountInr || 0));

  container.innerHTML = lineItems.map((item, idx) => {
    const widthPct = Math.max(2, Math.round(((item.amountInr || 0) / maxVal) * 100));
    const color = CHART_COLORS[idx % CHART_COLORS.length];
    return `
      <div>
        <div class="bar-row-top">
          <span><strong>${escapeHtml(item.label)}</strong> <small style="color:var(--color-text-muted)">(${item.sharePercent}%)</small></span>
          <strong style="color:var(--color-dark)">${formatINR(item.amountInr)}</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${widthPct}%;background:${color};"></div>
        </div>
        <div style="font-size:0.75rem;color:var(--color-text-muted);margin-top:4px;">${escapeHtml(item.notes || '')}</div>
      </div>
    `;
  }).join('');
}
