'use strict';

const db = require('../config/db');
const { isMemory, mem, newId } = require('./store');

async function createTrip(userId, plan) {
  const id = newId();
  const now = new Date().toISOString();

  if (isMemory()) {
    const record = {
      id,
      userId,
      status: 'planned',
      summaryNote: null,
      createdAt: now,
      updatedAt: now,
      ...plan,
    };
    mem.trips.set(id, record);
    if (!mem.tripsByUser.has(userId)) {
      mem.tripsByUser.set(userId, new Set());
    }
    mem.tripsByUser.get(userId).add(id);
    return record;
  }

  return db.withTransaction(async (client) => {
    const destLookup = await client.query(`SELECT id FROM destinations WHERE slug = $1 LIMIT 1`, [plan.destination.slug]);
    const destinationId = destLookup.rows[0]?.id || null;

    const tripRes = await client.query(
      `INSERT INTO trips (
         id, user_id, destination_id, title, destination_name, destination_scope,
         status, total_budget_inr, budget_basis, estimated_total_inr, remaining_budget_inr,
         budget_sufficient, adults, children, group_type, duration_days, start_date, end_date,
         budget_alternatives
       ) VALUES ($1,$2,$3,$4,$5,$6,'planned',$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb)
       RETURNING id, created_at, updated_at`,
      [
        id,
        userId,
        destinationId,
        plan.title,
        plan.destination.name,
        plan.destination.scope,
        plan.budget.totalBudgetInr,
        plan.budget.budgetBasis,
        plan.budget.estimatedTotalInr,
        plan.budget.remainingBudgetInr,
        plan.budget.isSufficient,
        plan.preferences.adults,
        plan.preferences.children,
        plan.preferences.groupType,
        plan.preferences.durationDays,
        plan.preferences.startDate || null,
        plan.preferences.endDate || null,
        JSON.stringify(plan.budget.alternatives || []),
      ]
    );

    await client.query(
      `INSERT INTO trip_preferences (
         trip_id, categories, accommodation_type, room_type, food_preference,
         dining_styles, transport_modes, preferred_transport, travel_styles
       ) VALUES ($1,$2::jsonb,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9::jsonb)`,
      [
        id,
        JSON.stringify(plan.preferences.categories || []),
        plan.preferences.accommodationType,
        plan.preferences.roomType,
        plan.preferences.foodPreference,
        JSON.stringify(plan.preferences.diningStyles || []),
        JSON.stringify(plan.preferences.transportModes || []),
        plan.preferences.preferredTransport,
        JSON.stringify(plan.preferences.travelStyles || []),
      ]
    );

    for (const day of plan.itinerary) {
      const itinRes = await client.query(
        `INSERT INTO itineraries (trip_id, day_number, theme, summary, estimated_day_cost_inr, rest_note)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [id, day.dayNumber, day.theme, day.restNote, day.estimatedDayCostInr, day.restNote]
      );
      const itinId = itinRes.rows[0].id;
      for (let idx = 0; idx < day.activities.length; idx++) {
        const a = day.activities[idx];
        await client.query(
          `INSERT INTO itinerary_activities (
             itinerary_id, sort_order, time_slot, title, activity_type, location_name,
             description, travel_time_minutes, transport_mode, food_recommendation,
             estimated_cost_inr, latitude, longitude
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            itinId, idx + 1, a.timeSlot, a.title, a.activityType, a.locationName,
            a.description, a.travelTimeMinutes || 0, a.transportMode || null,
            a.foodRecommendation || null, a.estimatedCostInr || 0,
            a.lat ?? null, a.lng ?? null,
          ]
        );
      }
    }

    if (plan.budget.lineItems.length > 0) {
      await client.query(
        `INSERT INTO trip_expenses (trip_id, category, label, amount_inr, share_percent, notes)
         SELECT $1, * FROM UNNEST($2::text[], $3::text[], $4::int[], $5::numeric[], $6::text[])`,
        [
          id,
          plan.budget.lineItems.map((item) => item.category),
          plan.budget.lineItems.map((item) => item.label),
          plan.budget.lineItems.map((item) => item.amountInr),
          plan.budget.lineItems.map((item) => item.sharePercent),
          plan.budget.lineItems.map((item) => item.notes),
        ]
      );
    }

    return {
      id,
      userId,
      status: 'planned',
      summaryNote: null,
      createdAt: tripRes.rows[0].created_at,
      updatedAt: tripRes.rows[0].updated_at,
      ...plan,
    };
  });
}

async function listUserTrips(userId) {
  if (isMemory()) {
    const ids = mem.tripsByUser.get(userId);
    if (!ids || ids.size === 0) return [];
    const results = [];
    for (const tripId of ids) {
      const t = mem.trips.get(tripId);
      if (t) results.push(t);
    }
    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  const { rows } = await db.query(
    `SELECT t.*, tp.categories, tp.accommodation_type, tp.room_type, tp.food_preference,
            tp.dining_styles, tp.transport_modes, tp.preferred_transport, tp.travel_styles,
            d.slug AS dest_slug, d.image_url AS dest_image
     FROM trips t
     LEFT JOIN trip_preferences tp ON tp.trip_id = t.id
     LEFT JOIN destinations d ON d.id = t.destination_id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC`,
    [userId]
  );

  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    title: r.title,
    status: r.status,
    summaryNote: r.summary_note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    destination: {
      slug: r.dest_slug,
      name: r.destination_name,
      scope: r.destination_scope,
      imageUrl: r.dest_image || '/assets/images/cat-mountains.jpg',
    },
    budget: {
      totalBudgetInr: r.total_budget_inr,
      budgetBasis: r.budget_basis,
      estimatedTotalInr: r.estimated_total_inr,
      remainingBudgetInr: r.remaining_budget_inr,
      isSufficient: r.budget_sufficient,
      travellers: r.adults + r.children,
      costPerPersonInr: Math.round(r.estimated_total_inr / Math.max(1, r.adults + r.children)),
      dailyAverageInr: Math.round(r.estimated_total_inr / Math.max(1, r.duration_days)),
    },
    preferences: {
      categories: r.categories || [],
      accommodationType: r.accommodation_type,
      roomType: r.room_type,
      foodPreference: r.food_preference,
      diningStyles: r.dining_styles || [],
      transportModes: r.transport_modes || [],
      preferredTransport: r.preferred_transport,
      travelStyles: r.travel_styles || [],
      adults: r.adults,
      children: r.children,
      groupType: r.group_type,
      durationDays: r.duration_days,
      startDate: r.start_date,
      endDate: r.end_date,
    },
  }));
}

async function getTripById(id) {
  if (isMemory()) {
    return mem.trips.get(id) || null;
  }
  const { rows } = await db.query(
    `SELECT t.*, tp.categories, tp.accommodation_type, tp.room_type, tp.food_preference,
            tp.dining_styles, tp.transport_modes, tp.preferred_transport, tp.travel_styles,
            d.slug AS dest_slug, d.state_or_region, d.country, d.image_url, d.best_season,
            d.short_description, d.latitude, d.longitude, d.rating, d.hidden_places
     FROM trips t
     LEFT JOIN trip_preferences tp ON tp.trip_id = t.id
     LEFT JOIN destinations d ON d.id = t.destination_id
     WHERE t.id = $1 LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  const r = rows[0];

  const itinRows = await db.query(`SELECT * FROM itineraries WHERE trip_id = $1 ORDER BY day_number ASC`, [id]);
  const actRows = await db.query(
    `SELECT ia.* FROM itinerary_activities ia
     JOIN itineraries i ON i.id = ia.itinerary_id
     WHERE i.trip_id = $1 ORDER BY i.day_number ASC, ia.sort_order ASC`,
    [id]
  );
  const expRows = await db.query(`SELECT * FROM trip_expenses WHERE trip_id = $1`, [id]);

  const actByItin = new Map();
  for (const a of actRows.rows) {
    if (!actByItin.has(a.itinerary_id)) actByItin.set(a.itinerary_id, []);
    actByItin.get(a.itinerary_id).push({
      timeSlot: a.time_slot,
      title: a.title,
      activityType: a.activity_type,
      locationName: a.location_name,
      description: a.description,
      travelTimeMinutes: a.travel_time_minutes,
      transportMode: a.transport_mode,
      foodRecommendation: a.food_recommendation,
      estimatedCostInr: a.estimated_cost_inr,
      lat: a.latitude ? Number(a.latitude) : null,
      lng: a.longitude ? Number(a.longitude) : null,
    });
  }

  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    status: r.status,
    summaryNote: r.summary_note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    destination: {
      slug: r.dest_slug,
      name: r.destination_name,
      stateOrRegion: r.state_or_region,
      country: r.country,
      scope: r.destination_scope,
      imageUrl: r.image_url || '/assets/images/cat-mountains.jpg',
      bestSeason: r.best_season,
      shortDescription: r.short_description,
      lat: r.latitude ? Number(r.latitude) : null,
      lng: r.longitude ? Number(r.longitude) : null,
      rating: r.rating ? Number(r.rating) : 4.5,
      hiddenPlaces: r.hidden_places || [],
    },
    preferences: {
      budget: r.total_budget_inr,
      budgetBasis: r.budget_basis,
      destinationScope: r.destination_scope,
      categories: r.categories || [],
      adults: r.adults,
      children: r.children,
      groupType: r.group_type,
      durationDays: r.duration_days,
      startDate: r.start_date,
      endDate: r.end_date,
      accommodationType: r.accommodation_type,
      roomType: r.room_type,
      foodPreference: r.food_preference,
      diningStyles: r.dining_styles || [],
      transportModes: r.transport_modes || [],
      preferredTransport: r.preferred_transport,
      travelStyles: r.travel_styles || [],
    },
    budget: {
      totalBudgetInr: r.total_budget_inr,
      budgetBasis: r.budget_basis,
      estimatedTotalInr: r.estimated_total_inr,
      remainingBudgetInr: r.remaining_budget_inr,
      shortfallInr: r.budget_sufficient ? 0 : r.estimated_total_inr - r.total_budget_inr,
      isSufficient: r.budget_sufficient,
      travellers: r.adults + r.children,
      costPerPersonInr: Math.round(r.estimated_total_inr / Math.max(1, r.adults + r.children)),
      dailyAverageInr: Math.round(r.estimated_total_inr / Math.max(1, r.duration_days)),
      alternatives: r.budget_alternatives || [],
      lineItems: expRows.rows.map((e) => ({
        category: e.category,
        label: e.label,
        amountInr: e.amount_inr,
        sharePercent: Number(e.share_percent),
        notes: e.notes,
      })),
    },
    itinerary: itinRows.rows.map((i) => ({
      dayNumber: i.day_number,
      theme: i.theme,
      restNote: i.rest_note,
      estimatedDayCostInr: i.estimated_day_cost_inr,
      activities: actByItin.get(i.id) || [],
    })),
  };
}

async function updateTripMeta(id, userId, updates) {
  if (isMemory()) {
    const t = mem.trips.get(id);
    if (!t || t.userId !== userId) return null;
    if (updates.title) t.title = updates.title;
    if (updates.status) t.status = updates.status;
    if (updates.summaryNote !== undefined) t.summaryNote = updates.summaryNote;
    t.updatedAt = new Date().toISOString();
    return t;
  }
  const { rows } = await db.query(
    `UPDATE trips
     SET title = COALESCE($1, title),
         status = COALESCE($2, status),
         summary_note = COALESCE($3, summary_note)
     WHERE id = $4 AND user_id = $5
     RETURNING id, title, status, summary_note, updated_at`,
    [updates.title ?? null, updates.status ?? null, updates.summaryNote ?? null, id, userId]
  );
  return rows[0] || null;
}

async function deleteTrip(id, userId) {
  if (isMemory()) {
    const t = mem.trips.get(id);
    if (!t || t.userId !== userId) return false;
    mem.trips.delete(id);
    mem.tripsByUser.get(userId)?.delete(id);
    return true;
  }
  const res = await db.query(`DELETE FROM trips WHERE id = $1 AND user_id = $2`, [id, userId]);
  return res.rowCount > 0;
}

async function createShareLink(tripId, userId, shareToken, expiresAt) {
  if (isMemory()) {
    mem.sharedTrips.set(shareToken, {
      tripId,
      createdBy: userId,
      expiresAt: expiresAt.toISOString(),
      isRevoked: false,
      viewCount: 0,
      createdAt: new Date().toISOString(),
    });
    return { shareToken, expiresAt: expiresAt.toISOString() };
  }
  await db.query(
    `INSERT INTO shared_trips (trip_id, share_token, created_by, expires_at) VALUES ($1,$2,$3,$4)`,
    [tripId, shareToken, userId, expiresAt]
  );
  return { shareToken, expiresAt: expiresAt.toISOString() };
}

async function getSharedTrip(shareToken) {
  if (isMemory()) {
    const rec = mem.sharedTrips.get(shareToken);
    if (!rec || rec.isRevoked || new Date(rec.expiresAt) < new Date()) return null;
    rec.viewCount += 1;
    const trip = mem.trips.get(rec.tripId);
    if (!trip) return null;
    const { userId: _omit, ...safeTrip } = trip;
    return { trip: safeTrip, viewCount: rec.viewCount, expiresAt: rec.expiresAt };
  }
  const { rows } = await db.query(
    `UPDATE shared_trips
     SET view_count = view_count + 1
     WHERE share_token = $1 AND is_revoked = FALSE AND (expires_at IS NULL OR expires_at > NOW())
     RETURNING trip_id, view_count, expires_at`,
    [shareToken]
  );
  if (!rows[0]) return null;
  const full = await getTripById(rows[0].trip_id);
  if (!full) return null;
  const { userId: _omit, ...safeTrip } = full;
  return { trip: safeTrip, viewCount: rows[0].view_count, expiresAt: rows[0].expires_at };
}

module.exports = {
  createTrip,
  listUserTrips,
  getTripById,
  updateTripMeta,
  deleteTrip,
  createShareLink,
  getSharedTrip,
};
