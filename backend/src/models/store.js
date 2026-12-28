'use strict';

/**
 * Unified data-store mode selector.
 * Primary production store: PostgreSQL (`DATA_STORE=postgres`).
 * Optional demo fallback: bounded in-memory maps (`DATA_STORE=memory`).
 */

const crypto = require('crypto');
const env = require('../config/env');
const { CATEGORIES, DESTINATIONS, DEST_BY_SLUG, DEST_SEARCH_INDEX, DEMO_TESTIMONIALS } = require('./catalog.data');

const isMemory = () => env.dataStore === 'memory';

// In-memory store state (used only when DATA_STORE=memory)
const mem = {
  users: new Map(),           // id -> user
  usersByEmail: new Map(),    // lower email -> id
  profiles: new Map(),        // userId -> profile
  resetTokens: new Map(),     // tokenHash -> { userId, expiresAt, usedAt }
  trips: new Map(),           // id -> full trip record
  tripsByUser: new Map(),     // userId -> Set(tripId) for O(U) user trip lookup
  savedDestinations: new Map(), // userId -> Set(destSlug)
  sharedTrips: new Map(),     // shareToken -> { tripId, createdBy, expiresAt, isRevoked, viewCount, createdAt }
  reviews: [...DEMO_TESTIMONIALS],
};

function newId() {
  return crypto.randomUUID();
}

module.exports = { isMemory, mem, newId, CATEGORIES, DESTINATIONS, DEST_BY_SLUG, DEST_SEARCH_INDEX, DEMO_TESTIMONIALS };
