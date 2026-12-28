'use strict';

const db = require('../config/db');
const { isMemory, mem, CATEGORIES, DEST_BY_SLUG, DEST_SEARCH_INDEX, DEMO_TESTIMONIALS } = require('./store');

function listCategories() {
  return CATEGORIES;
}

function listDestinations({ scope, category, search, featured, page = 1, limit = 12 }) {
  const hasScope = scope === 'domestic' || scope === 'international';
  const wantFeatured = featured === true || featured === 'true';
  const q = search ? search.toLowerCase() : '';

  // Single O(N) pass using precomputed projections, category Set, and lowercase searchText
  const matched = [];
  for (let i = 0; i < DEST_SEARCH_INDEX.length; i++) {
    const entry = DEST_SEARCH_INDEX[i];
    const p = entry.projection;
    if (hasScope && p.scope !== scope) continue;
    if (category && !entry.categorySet.has(category)) continue;
    if (wantFeatured && !p.isFeatured) continue;
    if (q && !entry.searchText.includes(q)) continue;
    matched.push(p);
  }

  const total = matched.length;
  const start = (page - 1) * limit;
  return { items: matched.slice(start, start + limit), total };
}

function getDestinationBySlug(slug) {
  return DEST_BY_SLUG.get(slug) || null;
}

async function listTestimonials() {
  if (isMemory()) return DEMO_TESTIMONIALS;
  try {
    const { rows } = await db.query(
      `SELECT id, author_name, author_label, rating, comment, is_demo
       FROM reviews ORDER BY created_at DESC LIMIT 6`
    );
    if (rows.length > 0) {
      return rows.map((r) => ({
        id: r.id,
        authorName: r.author_name,
        authorLabel: r.author_label,
        rating: r.rating,
        comment: r.comment,
        isDemo: r.is_demo,
      }));
    }
  } catch (_) {
    // Fallback to demo testimonials if DB table empty/unavailable
  }
  return DEMO_TESTIMONIALS;
}

async function toggleSavedDestination(userId, destinationSlug) {
  const dest = getDestinationBySlug(destinationSlug);
  if (!dest) return null;

  if (isMemory()) {
    if (!mem.savedDestinations.has(userId)) {
      mem.savedDestinations.set(userId, new Set());
    }
    const set = mem.savedDestinations.get(userId);
    let saved = false;
    if (set.has(destinationSlug)) {
      set.delete(destinationSlug);
      saved = false;
    } else {
      set.add(destinationSlug);
      saved = true;
    }
    return { slug: destinationSlug, saved };
  }

  const destRow = await db.query(`SELECT id FROM destinations WHERE slug = $1 LIMIT 1`, [destinationSlug]);
  if (!destRow.rows[0]) return null;
  const destId = destRow.rows[0].id;

  const existing = await db.query(
    `SELECT id FROM saved_destinations WHERE user_id = $1 AND destination_id = $2 LIMIT 1`,
    [userId, destId]
  );
  if (existing.rows[0]) {
    await db.query(`DELETE FROM saved_destinations WHERE id = $1`, [existing.rows[0].id]);
    return { slug: destinationSlug, saved: false };
  }
  await db.query(
    `INSERT INTO saved_destinations (user_id, destination_id) VALUES ($1, $2)`,
    [userId, destId]
  );
  return { slug: destinationSlug, saved: true };
}

async function getSavedDestinationSlugs(userId) {
  if (!userId) return [];
  if (isMemory()) {
    return Array.from(mem.savedDestinations.get(userId) || []);
  }
  try {
    const { rows } = await db.query(
      `SELECT d.slug FROM saved_destinations sd
       JOIN destinations d ON d.id = sd.destination_id
       WHERE sd.user_id = $1 ORDER BY sd.created_at DESC`,
      [userId]
    );
    return rows.map((r) => r.slug);
  } catch (_) {
    return [];
  }
}

module.exports = {
  listCategories,
  listDestinations,
  getDestinationBySlug,
  listTestimonials,
  toggleSavedDestination,
  getSavedDestinationSlugs,
};
