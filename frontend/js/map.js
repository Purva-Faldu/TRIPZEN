/**
 * YatraSetu Interactive Map Module
 * Renders sightseeing stops, hotels, restaurants & arrival hub with route lines,
 * Haversine distance estimates, and external "Open in Maps" links.
 * Uses Leaflet (OpenStreetMap) when available, with a crisp SVG coordinate map fallback.
 */
import { escapeHtml, computeHaversineKm, safeExternalUrl } from './utils.js';

function collectPins(trip) {
  const pins = [];
  const seen = new Set();
  const pushPin = (p) => {
    if (p.lat === null || p.lat === undefined || p.lng === null || p.lng === undefined) return;
    const key = `${p.kind}:${p.name}`;
    if (seen.has(key)) return;
    seen.add(key);
    pins.push(p);
  };

  if (trip.destination?.lat && trip.destination?.lng) {
    pushPin({ kind: 'hub', name: `${trip.destination.name} Hub`, lat: Number(trip.destination.lat), lng: Number(trip.destination.lng), detail: 'Arrival & Orientation Point' });
  }
  (trip.hotels?.recommendations || []).slice(0, 2).forEach((h) => {
    pushPin({ kind: 'hotel', name: h.name, lat: Number(h.lat), lng: Number(h.lng), detail: h.location });
  });
  (trip.restaurants?.recommendations || []).slice(0, 3).forEach((r) => {
    pushPin({ kind: 'food', name: r.name, lat: Number(r.lat), lng: Number(r.lng), detail: r.dietaryLabel });
  });
  (trip.itinerary || []).forEach((day) => {
    (day.activities || []).forEach((a) => {
      if (['sightseeing', 'activity', 'leisure', 'shopping'].includes(a.activityType)) {
        pushPin({ kind: 'spot', name: a.title, lat: Number(a.lat), lng: Number(a.lng), detail: `Day ${day.dayNumber} · ${a.timeSlot}` });
      }
    });
  });

  return pins;
}

const PIN_COLORS = {
  hub: '#071C25',   // Midnight Navy
  hotel: '#092631', // Deep Navy
  food: '#D5AC62',  // Champagne Gold
  spot: '#77756E',  // Muted Charcoal
};

function renderSvgRouteMap(container, trip, pins) {
  if (!pins.length) {
    container.innerHTML = `<div class="empty-state"><h3>Coordinates unavailable for this destination</h3></div>`;
    return;
  }

  const lats = pins.map((p) => p.lat);
  const lngs = pins.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.02, maxLat - minLat);
  const lngSpan = Math.max(0.02, maxLng - minLng);

  const W = 800;
  const H = 400;
  const pad = 48;

  const project = (lat, lng) => ({
    x: pad + ((lng - minLng) / lngSpan) * (W - pad * 2),
    y: H - pad - ((lat - minLat) / latSpan) * (H - pad * 2),
  });

  const spots = pins.filter((p) => p.kind === 'spot' || p.kind === 'hub');
  let routeDistKm = 0;
  for (let i = 1; i < spots.length; i++) {
    routeDistKm += computeHaversineKm(spots[i - 1].lat, spots[i - 1].lng, spots[i].lat, spots[i].lng);
  }

  const polylinePts = spots.map((s) => {
    const pt = project(s.lat, s.lng);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const markersSvg = pins.map((p, i) => {
    const pt = project(p.lat, p.lng);
    const color = PIN_COLORS[p.kind] || '#092631';
    return `
      <g>
        <circle cx="${pt.x}" cy="${pt.y}" r="11" fill="${color}" stroke="#FFFFFF" stroke-width="3" />
        <text x="${pt.x}" y="${pt.y + 4}" text-anchor="middle" font-size="9" font-weight="700" fill="#FFFFFF" font-family="Outfit, sans-serif">${i + 1}</text>
        <title>${escapeHtml(p.name)} — ${escapeHtml(p.detail || '')}</title>
      </g>`;
  }).join('');

  container.innerHTML = `
    <div style="height:100%;display:flex;flex-direction:column;">
      <div style="padding:0.65rem 1rem;background:#fff;border-bottom:1px solid var(--color-border);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;font-size:0.82rem;">
        <strong>${escapeHtml(trip.destination?.name || '')} Interactive Route Plot</strong>
        <span style="color:var(--color-text-muted);">Est. sightseeing loop: <strong>${routeDistKm.toFixed(1)} km</strong> (straight-line approximation)</span>
      </div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;flex:1;background:var(--color-surface-light);">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(23,61,53,0.07)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#grid)" />
        <polyline points="${polylinePts}" fill="none" stroke="#092631" stroke-width="2.5" stroke-dasharray="7 6" opacity="0.72" />
        ${markersSvg}
      </svg>
    </div>
  `;
}

export function renderTripMap(mapContainerId, listContainerId, trip) {
  const container = document.getElementById(mapContainerId);
  const listHost = document.getElementById(listContainerId);
  if (!container) return;

  const pins = collectPins(trip);

  // If Leaflet global is loaded via CDN, render live OpenStreetMap tiles
  if (typeof window.L !== 'undefined' && pins.length) {
    try {
      container.innerHTML = '';
      const map = window.L.map(container).setView([pins[0].lat, pins[0].lng], 12);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const routeCoords = [];
      pins.forEach((p, idx) => {
        const color = PIN_COLORS[p.kind] || '#092631';
        const marker = window.L.circleMarker([p.lat, p.lng], {
          radius: 9,
          fillColor: color,
          color: '#fff',
          weight: 2.5,
          fillOpacity: 0.95,
        }).addTo(map);
        marker.bindPopup(`<strong>${idx + 1}. ${escapeHtml(p.name)}</strong><br/>${escapeHtml(p.detail || '')}`);
        if (p.kind === 'spot' || p.kind === 'hub') routeCoords.push([p.lat, p.lng]);
      });

      if (routeCoords.length > 1) {
        window.L.polyline(routeCoords, { color: '#092631', weight: 3, dashArray: '6,6' }).addTo(map);
      }
      const group = window.L.featureGroup(pins.map((p) => window.L.marker([p.lat, p.lng])));
      map.fitBounds(group.getBounds().pad(0.2));
      setTimeout(() => map.invalidateSize(), 150);
    } catch (_) {
      renderSvgRouteMap(container, trip, pins);
    }
  } else {
    renderSvgRouteMap(container, trip, pins);
  }

  if (listHost) {
    listHost.innerHTML = pins.map((p, idx) => {
      const mapsUrl = safeExternalUrl(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.lat},${p.lng}`)}`);
      const color = PIN_COLORS[p.kind] || '#092631';
      return `
        <div class="card" style="padding:0.85rem 1rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <span style="width:28px;height:28px;border-radius:50%;background:${color};color:#fff;font-size:0.78rem;font-weight:700;display:grid;place-items:center;flex-shrink:0;">${idx + 1}</span>
            <div>
              <strong style="font-size:0.9rem;display:block;color:var(--color-secondary);">${escapeHtml(p.name)}</strong>
              <span style="font-size:0.76rem;color:var(--color-text-muted);">${escapeHtml(p.detail || '')}</span>
            </div>
          </div>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Open Maps ↗</a>
        </div>
      `;
    }).join('');
  }
}
