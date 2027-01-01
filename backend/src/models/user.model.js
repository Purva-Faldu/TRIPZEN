'use strict';

const db = require('../config/db');
const { isMemory, mem, newId } = require('./store');

async function findByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (isMemory()) {
    const id = mem.usersByEmail.get(normalized);
    return id ? mem.users.get(id) || null : null;
  }
  const { rows } = await db.query(
    `SELECT id, full_name, email, password_hash, role, is_active, email_verified, last_login_at, created_at, updated_at
     FROM users WHERE LOWER(email) = $1 LIMIT 1`,
    [normalized]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    passwordHash: r.password_hash,
    role: r.role,
    isActive: r.is_active,
    emailVerified: r.email_verified,
    lastLoginAt: r.last_login_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

async function findById(id) {
  if (isMemory()) {
    return mem.users.get(id) || null;
  }
  const { rows } = await db.query(
    `SELECT id, full_name, email, role, is_active, email_verified, last_login_at, created_at, updated_at
     FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    role: r.role,
    isActive: r.is_active,
    emailVerified: r.email_verified,
    lastLoginAt: r.last_login_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

async function createUser({ fullName, email, passwordHash, role = 'user' }) {
  const normalized = String(email || '').trim().toLowerCase();
  if (isMemory()) {
    const id = newId();
    const now = new Date().toISOString();
    const user = { id, fullName, email: normalized, passwordHash, role, isActive: true, emailVerified: false, lastLoginAt: now, createdAt: now, updatedAt: now };
    mem.users.set(id, user);
    mem.usersByEmail.set(normalized, id);
    mem.profiles.set(id, {
      userId: id,
      phone: null,
      homeCity: null,
      homeCountry: 'India',
      preferredCurrency: 'INR',
      defaultFoodPreference: 'vegetarian',
      defaultTravelStyle: 'balanced',
      defaultBudgetTier: 'standard',
      bio: null,
    });
    return user;
  }
  return db.withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, last_login_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, full_name, email, role, is_active, email_verified, last_login_at, created_at, updated_at`,
      [fullName, normalized, passwordHash, role]
    );
    const u = rows[0];
    await client.query(`INSERT INTO user_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`, [u.id]);
    return {
      id: u.id,
      fullName: u.full_name,
      email: u.email,
      role: u.role,
      isActive: u.is_active,
      emailVerified: u.email_verified,
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
      updatedAt: u.updated_at,
    };
  });
}

async function touchLastLogin(userId) {
  if (isMemory()) {
    const u = mem.users.get(userId);
    if (u) u.lastLoginAt = new Date().toISOString();
    return;
  }
  await db.query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [userId]);
}

async function updatePassword(userId, passwordHash) {
  if (isMemory()) {
    const u = mem.users.get(userId);
    if (u) {
      u.passwordHash = passwordHash;
      u.updatedAt = new Date().toISOString();
    }
    return;
  }
  await db.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [passwordHash, userId]);
}

async function getProfile(userId) {
  if (isMemory()) {
    return mem.profiles.get(userId) || null;
  }
  const { rows } = await db.query(
    `SELECT user_id, phone, home_city, home_country, preferred_currency,
            default_food_preference, default_travel_style, default_budget_tier, bio, avatar_url
     FROM user_profiles WHERE user_id = $1 LIMIT 1`,
    [userId]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    userId: r.user_id,
    phone: r.phone,
    homeCity: r.home_city,
    homeCountry: r.home_country,
    preferredCurrency: r.preferred_currency,
    defaultFoodPreference: r.default_food_preference,
    defaultTravelStyle: r.default_travel_style,
    defaultBudgetTier: r.default_budget_tier,
    bio: r.bio,
    avatarUrl: r.avatar_url,
  };
}

async function updateProfile(userId, data) {
  if (isMemory()) {
    const u = mem.users.get(userId);
    if (u && data.fullName) u.fullName = data.fullName;
    const p = mem.profiles.get(userId) || { userId };
    Object.assign(p, {
      phone: data.phone !== undefined ? data.phone : p.phone,
      homeCity: data.homeCity !== undefined ? data.homeCity : p.homeCity,
      homeCountry: data.homeCountry !== undefined ? data.homeCountry : p.homeCountry,
      preferredCurrency: data.preferredCurrency || p.preferredCurrency || 'INR',
      defaultFoodPreference: data.defaultFoodPreference || p.defaultFoodPreference || 'vegetarian',
      defaultTravelStyle: data.defaultTravelStyle || p.defaultTravelStyle || 'balanced',
      defaultBudgetTier: data.defaultBudgetTier || p.defaultBudgetTier || 'standard',
      bio: data.bio !== undefined ? data.bio : p.bio,
    });
    mem.profiles.set(userId, p);
    return { user: u, profile: p };
  }

  return db.withTransaction(async (client) => {
    if (data.fullName) {
      await client.query(`UPDATE users SET full_name = $1 WHERE id = $2`, [data.fullName, userId]);
    }
    await client.query(
      `INSERT INTO user_profiles (
         user_id, phone, home_city, home_country, preferred_currency,
         default_food_preference, default_travel_style, default_budget_tier, bio
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (user_id) DO UPDATE SET
         phone = COALESCE(EXCLUDED.phone, user_profiles.phone),
         home_city = COALESCE(EXCLUDED.home_city, user_profiles.home_city),
         home_country = COALESCE(EXCLUDED.home_country, user_profiles.home_country),
         preferred_currency = COALESCE(EXCLUDED.preferred_currency, user_profiles.preferred_currency),
         default_food_preference = COALESCE(EXCLUDED.default_food_preference, user_profiles.default_food_preference),
         default_travel_style = COALESCE(EXCLUDED.default_travel_style, user_profiles.default_travel_style),
         default_budget_tier = COALESCE(EXCLUDED.default_budget_tier, user_profiles.default_budget_tier),
         bio = COALESCE(EXCLUDED.bio, user_profiles.bio)`,
      [
        userId,
        data.phone ?? null,
        data.homeCity ?? null,
        data.homeCountry ?? null,
        data.preferredCurrency ?? 'INR',
        data.defaultFoodPreference ?? 'vegetarian',
        data.defaultTravelStyle ?? 'balanced',
        data.defaultBudgetTier ?? 'standard',
        data.bio ?? null,
      ]
    );
    const userRes = await client.query(`SELECT id, full_name, email, role FROM users WHERE id = $1`, [userId]);
    const profRes = await client.query(`SELECT * FROM user_profiles WHERE user_id = $1`, [userId]);
    const u = userRes.rows[0];
    const r = profRes.rows[0];
    return {
      user: { id: u.id, fullName: u.full_name, email: u.email, role: u.role },
      profile: {
        userId: r.user_id,
        phone: r.phone,
        homeCity: r.home_city,
        homeCountry: r.home_country,
        preferredCurrency: r.preferred_currency,
        defaultFoodPreference: r.default_food_preference,
        defaultTravelStyle: r.default_travel_style,
        defaultBudgetTier: r.default_budget_tier,
        bio: r.bio,
      },
    };
  });
}

async function storeResetToken(userId, tokenHash, expiresAt) {
  if (isMemory()) {
    mem.resetTokens.set(tokenHash, { userId, expiresAt: expiresAt.toISOString(), usedAt: null });
    return;
  }
  await db.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );
}

async function consumeResetToken(tokenHash) {
  if (isMemory()) {
    const rec = mem.resetTokens.get(tokenHash);
    if (!rec || rec.usedAt || new Date(rec.expiresAt) < new Date()) return null;
    rec.usedAt = new Date().toISOString();
    return rec.userId;
  }
  const { rows } = await db.query(
    `UPDATE password_reset_tokens
     SET used_at = NOW()
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
     RETURNING user_id`,
    [tokenHash]
  );
  return rows[0]?.user_id || null;
}

module.exports = {
  findByEmail,
  findById,
  createUser,
  touchLastLogin,
  updatePassword,
  getProfile,
  updateProfile,
  storeResetToken,
  consumeResetToken,
};
