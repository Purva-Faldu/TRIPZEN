/**
 * YatraSetu Branded PDF Export & Full-Trip Print Report Module
 * - Primary: Generates a downloadable multi-page `.pdf` file directly via jsPDF.
 * - Fallback: Opens a clean, styled full-trip print-to-PDF window when offline.
 * Respects the YatraSetu 60:30:10 sage/forest/gold design system.
 */
import { escapeHtml, formatINR, formatLabel, showToast } from './utils.js';

function safeFileSlug(str) {
  return String(str || 'trip')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'trip';
}

function pdfCurrency(amount) {
  // jsPDF built-in Helvetica doesn't include the ₹ glyph cleanly, so use "INR "
  const num = Math.round(Number(amount) || 0);
  return 'INR ' + num.toLocaleString('en-IN');
}

function sanitizePdfText(text) {
  return String(text ?? '')
    .replace(/₹/g, 'INR ')
    .replace(/[–—]/g, '-')
    .replace(/[·•]/g, '|')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function downloadTripPdf(trip) {
  if (!trip) {
    showToast('No trip loaded to export.', 'warning');
    return;
  }

  const jsPdfCtor = window.jspdf?.jsPDF;
  if (!jsPdfCtor) {
    showToast('Opening formatted Print / Save as PDF view…', 'info');
    openFormattedPrintView(trip);
    return;
  }

  try {
    const doc = new jsPdfCtor({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 42;
    const contentW = pageW - margin * 2;
    let y = 0;

    const ensureSpace = (needed = 40) => {
      if (y + needed > pageH - 52) {
        doc.addPage();
        y = 46;
      }
    };

    const drawSectionTitle = (title) => {
      ensureSpace(44);
      y += 10;
      doc.setFillColor(220, 230, 223); // #DCE6DF mid-tone band
      doc.roundedRect(margin, y, contentW, 26, 6, 6, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(23, 61, 53); // #173D35
      doc.text(sanitizePdfText(title), margin + 12, y + 17);
      y += 38;
    };

    const b = trip.budget || {};
    const p = trip.preferences || {};
    const d = trip.destination || {};

    // Top Brand Header Banner (#173D35)
    doc.setFillColor(23, 61, 53);
    doc.rect(0, 0, pageW, 118, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(212, 154, 85); // #D49A55 warm gold accent
    doc.text('YatraSetu  |  Your Journey. Your Budget. Your Perfect Plan.', margin, 32);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text(sanitizePdfText(trip.title || 'Your Trip Plan'), margin, 64, { maxWidth: contentW });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(220, 230, 223);
    const metaLine = `${d.name || ''}${d.country ? ', ' + d.country : ''}  |  ${p.durationDays || 1} Day(s)  |  ${b.travellers || 1} Traveller(s)  |  Diet: ${formatLabel(p.foodPreference)}  |  Transport: ${formatLabel(p.preferredTransport)}`;
    doc.text(sanitizePdfText(metaLine), margin, 90, { maxWidth: contentW });
    y = 140;

    // KPI Summary Boxes
    const kpis = [
      { label: 'TOTAL BUDGET', val: pdfCurrency(b.totalBudgetInr) },
      { label: 'ESTIMATED TOTAL', val: pdfCurrency(b.estimatedTotalInr) },
      { label: 'REMAINING', val: pdfCurrency(b.remainingBudgetInr) },
      { label: 'PER PERSON', val: pdfCurrency(b.costPerPersonInr) },
    ];
    const boxGap = 10;
    const boxW = (contentW - boxGap * 3) / 4;
    kpis.forEach((k, idx) => {
      const bx = margin + idx * (boxW + boxGap);
      doc.setFillColor(245, 247, 244); // #F5F7F4
      doc.setDrawColor(196, 212, 202); // #C4D4CA
      doc.roundedRect(bx, y, boxW, 48, 6, 6, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 107);
      doc.text(k.label, bx + 10, y + 18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(23, 61, 53);
      doc.text(k.val, bx + 10, y + 36);
    });
    y += 66;

    // Budget Status Banner
    if (b.isSufficient === false) {
      ensureSpace(40);
      doc.setFillColor(248, 236, 236);
      doc.setDrawColor(230, 199, 199);
      doc.roundedRect(margin, y, contentW, 30, 6, 6, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(155, 59, 59);
      doc.text(sanitizePdfText(`Budget Shortfall Warning: Estimated cost is ${pdfCurrency(b.shortfallInr)} over your selected budget.`), margin + 12, y + 19);
      y += 42;
    }

    // 1. Budget Breakdown
    drawSectionTitle('1. 8-Category Budget Breakdown (Estimated)');
    (b.lineItems || []).forEach((item, i) => {
      ensureSpace(22);
      if (i % 2 === 0) {
        doc.setFillColor(245, 247, 244);
        doc.rect(margin, y - 4, contentW, 20, 'F');
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(38, 51, 46);
      doc.text(sanitizePdfText(`${item.label} (${item.sharePercent}%)`), margin + 8, y + 10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 107);
      doc.text(sanitizePdfText(item.notes || ''), margin + 175, y + 10, { maxWidth: contentW - 265 });
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(23, 61, 53);
      doc.text(pdfCurrency(item.amountInr), pageW - margin - 8, y + 10, { align: 'right' });
      y += 22;
    });

    // 2. Day-Wise Itinerary
    drawSectionTitle('2. Day-Wise Travel Itinerary');
    (trip.itinerary || []).forEach((day) => {
      ensureSpace(56);
      doc.setFillColor(237, 241, 237); // #EDF1ED
      doc.roundedRect(margin, y, contentW, 24, 5, 5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(23, 61, 53);
      doc.text(sanitizePdfText(`Day ${day.dayNumber}: ${day.theme}`), margin + 10, y + 16);
      doc.setFontSize(9);
      doc.text(`Est. ${pdfCurrency(day.estimatedDayCostInr)}`, pageW - margin - 10, y + 16, { align: 'right' });
      y += 32;

      if (day.restNote) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 107);
        doc.text(sanitizePdfText(day.restNote), margin + 10, y);
        y += 14;
      }

      (day.activities || []).forEach((act) => {
        const descLines = doc.splitTextToSize(sanitizePdfText(act.description || ''), contentW - 150);
        const rowH = Math.max(24, descLines.length * 11 + 16);
        ensureSpace(rowH + 6);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(23, 61, 53);
        doc.text(sanitizePdfText(act.timeSlot), margin + 10, y + 10);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(38, 51, 46);
        doc.text(sanitizePdfText(act.title), margin + 76, y + 10, { maxWidth: contentW - 160 });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(100, 116, 107);
        doc.text(descLines, margin + 76, y + 22);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(23, 61, 53);
        doc.text(act.estimatedCostInr > 0 ? pdfCurrency(act.estimatedCostInr) : 'Free / Incl.', pageW - margin - 10, y + 10, { align: 'right' });
        y += rowH + 4;
      });
      y += 8;
    });

    // 3. Hotels (Sample)
    if (trip.hotels?.recommendations?.length) {
      drawSectionTitle('3. Hotel Recommendations (Sample / Estimated)');
      trip.hotels.recommendations.forEach((h) => {
        ensureSpace(34);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(38, 51, 46);
        doc.text(sanitizePdfText(`${h.name}  (Est. ${pdfCurrency(h.estimatedPricePerNightInr)}/night)`), margin + 8, y + 10);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(100, 116, 107);
        doc.text(sanitizePdfText(`${h.location} | ${h.distanceFromAttractionsKm} km from center | Rating: ${h.rating}* (sample)`), margin + 8, y + 22);
        y += 30;
      });
    }

    // 4. Food & Dining
    if (trip.restaurants?.recommendations?.length) {
      drawSectionTitle(`4. Food & Dining (${formatLabel(p.foodPreference)} - Sample)`);
      trip.restaurants.recommendations.forEach((r) => {
        ensureSpace(32);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(38, 51, 46);
        doc.text(sanitizePdfText(`${r.name}  (Est. ${pdfCurrency(r.estimatedMealCostInr)}/meal)`), margin + 8, y + 10);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(100, 116, 107);
        doc.text(sanitizePdfText(`${r.cuisine} | ${r.location} | Try: ${(r.recommendedDishes || []).join(', ')}`), margin + 8, y + 22, { maxWidth: contentW - 16 });
        y += 30;
      });
    }

    // 5. Transport Comparison
    if (trip.transport?.options?.length) {
      drawSectionTitle('5. Transport Mode Comparison (Estimated Fares)');
      trip.transport.options.forEach((o) => {
        ensureSpace(22);
        doc.setFont('helvetica', o.isSelected ? 'bold' : 'normal');
        doc.setFontSize(9);
        doc.setTextColor(o.isSelected ? 23 : 38, o.isSelected ? 61 : 51, o.isSelected ? 53 : 46);
        doc.text(sanitizePdfText(`${o.label}${o.isSelected ? ' (Selected)' : ''}  -  ~${o.distanceKm} km | ~${o.estimatedOneWayDurationHours} hrs one-way`), margin + 8, y + 10);
        doc.text(pdfCurrency(o.estimatedRoundTripCostInr), pageW - margin - 8, y + 10, { align: 'right' });
        y += 20;
      });
    }

    // Page footers with page numbers & disclaimer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setDrawColor(227, 234, 228);
      doc.line(margin, pageH - 36, pageW - margin, pageH - 36);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(135, 148, 140);
      doc.text('YatraSetu planning estimate | Hotels, dining & fares are sample/estimated values, not live bookings.', margin, pageH - 22);
      doc.text(`Page ${i} of ${pageCount}`, pageW - margin, pageH - 22, { align: 'right' });
    }

    const filename = `YatraSetu-${safeFileSlug(d.name || trip.title)}-${p.durationDays || 1}-days.pdf`;
    doc.save(filename);
    showToast(`Downloaded ${filename}`, 'success');
  } catch (err) {
    showToast('Direct PDF failed — opening printable PDF view instead.', 'warning');
    openFormattedPrintView(trip);
  }
}

export function openFormattedPrintView(trip) {
  if (!trip) return;
  const b = trip.budget || {};
  const p = trip.preferences || {};
  const d = trip.destination || {};

  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) {
    window.print();
    return;
  }

  const html = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(trip.title || 'YatraSetu Plan')}</title>
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #26332E; background: #FFFFFF; margin: 0; padding: 32px; line-height: 1.5; }
      .header { background: #173D35; color: #FFFFFF; padding: 24px 28px; border-radius: 12px; margin-bottom: 20px; }
      .header .brand { color: #D49A55; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; margin-bottom: 6px; }
      .header h1 { margin: 0 0 8px; font-size: 24px; }
      .header p { margin: 0; font-size: 13px; color: #DCE6DF; }
      .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
      .kpi { background: #F5F7F4; border: 1px solid #C4D4CA; border-radius: 8px; padding: 12px; }
      .kpi span { display: block; font-size: 10px; color: #64746B; font-weight: 600; }
      .kpi strong { font-size: 16px; color: #173D35; }
      h2 { background: #DCE6DF; color: #173D35; font-size: 14px; padding: 8px 12px; border-radius: 6px; margin: 22px 0 10px; }
      table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      th, td { border-bottom: 1px solid #E3EAE4; padding: 8px; text-align: left; vertical-align: top; }
      th { background: #EDF1ED; color: #173D35; }
      .day { border: 1px solid #E3EAE4; border-radius: 8px; margin-bottom: 14px; overflow: hidden; break-inside: avoid; }
      .day-head { background: #EDF1ED; padding: 8px 12px; font-weight: 700; color: #173D35; display: flex; justify-content: space-between; font-size: 13px; }
      .note { font-size: 11px; color: #64746B; margin-top: 24px; border-top: 1px solid #E3EAE4; padding-top: 10px; }
      .print-btn { background: #173D35; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; margin-bottom: 16px; }
      @media print { .print-btn { display: none; } body { padding: 12px; } }
    </style>
  </head>
  <body>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    <div class="header">
      <div class="brand">YatraSetu · Your Journey. Your Budget. Your Perfect Plan.</div>
      <h1>${escapeHtml(trip.title)}</h1>
      <p>${escapeHtml(d.name || '')}${d.country ? ', ' + escapeHtml(d.country) : ''} · ${p.durationDays || 1} Day(s) · ${b.travellers || 1} Traveller(s) · Diet: ${escapeHtml(formatLabel(p.foodPreference))} · Transport: ${escapeHtml(formatLabel(p.preferredTransport))}</p>
    </div>
    <div class="kpis">
      <div class="kpi"><span>TOTAL BUDGET</span><strong>${formatINR(b.totalBudgetInr)}</strong></div>
      <div class="kpi"><span>ESTIMATED TOTAL</span><strong>${formatINR(b.estimatedTotalInr)}</strong></div>
      <div class="kpi"><span>REMAINING</span><strong>${formatINR(b.remainingBudgetInr)}</strong></div>
      <div class="kpi"><span>PER PERSON</span><strong>${formatINR(b.costPerPersonInr)}</strong></div>
    </div>
    <h2>1. 8-Category Budget Breakdown (Estimated)</h2>
    <table>
      <thead><tr><th>Category</th><th>Share</th><th>Notes</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        ${(b.lineItems || []).map((i) => `<tr><td><strong>${escapeHtml(i.label)}</strong></td><td>${i.sharePercent}%</td><td>${escapeHtml(i.notes || '')}</td><td style="text-align:right;"><strong>${formatINR(i.amountInr)}</strong></td></tr>`).join('')}
      </tbody>
    </table>
    <h2>2. Day-Wise Travel Itinerary</h2>
    ${(trip.itinerary || []).map((day) => `
      <div class="day">
        <div class="day-head"><span>Day ${day.dayNumber}: ${escapeHtml(day.theme)}</span><span>Est. ${formatINR(day.estimatedDayCostInr)}</span></div>
        <table>
          <tbody>
            ${(day.activities || []).map((a) => `<tr><td style="width:90px;"><strong>${escapeHtml(a.timeSlot)}</strong></td><td><strong>${escapeHtml(a.title)}</strong><br/><span style="color:#64746B;">${escapeHtml(a.description || '')}</span></td><td style="width:95px;text-align:right;">${a.estimatedCostInr > 0 ? formatINR(a.estimatedCostInr) : 'Free / Incl.'}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `).join('')}
    <p class="note">YatraSetu Disclaimer: Hotel listings, ratings, dining suggestions, and transport fares are sample/estimated planning figures when live APIs are unconfigured.</p>
  </body>
  </html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
