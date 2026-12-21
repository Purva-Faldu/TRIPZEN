-- ============================================================================
-- TRIPZEN PostgreSQL Schema Migration 001
-- Normalized relational schema covering all 15 core tables + password resets
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Utility trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));

-- Password reset tokens (hashed at rest)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pwd_reset_user ON password_reset_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_pwd_reset_expires ON password_reset_tokens (expires_at);

-- 2. user_profiles
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  phone VARCHAR(30),
  home_city VARCHAR(100),
  home_country VARCHAR(100) DEFAULT 'India',
  preferred_currency CHAR(3) NOT NULL DEFAULT 'INR',
  default_food_preference VARCHAR(40) DEFAULT 'vegetarian',
  default_travel_style VARCHAR(40) DEFAULT 'balanced',
  default_budget_tier VARCHAR(40) DEFAULT 'standard',
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. destination_categories
CREATE TABLE IF NOT EXISTS destination_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_name VARCHAR(50),
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_dest_categories_order ON destination_categories (display_order);

-- 4. destinations
CREATE TABLE IF NOT EXISTS destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  state_or_region VARCHAR(120),
  country VARCHAR(100) NOT NULL,
  scope VARCHAR(20) NOT NULL CHECK (scope IN ('domestic', 'international')),
  short_description TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  best_season VARCHAR(80),
  ideal_min_days INTEGER NOT NULL DEFAULT 2 CHECK (ideal_min_days >= 1),
  ideal_max_days INTEGER NOT NULL DEFAULT 7 CHECK (ideal_max_days >= ideal_min_days),
  daily_budget_min INTEGER NOT NULL CHECK (daily_budget_min >= 0),
  daily_budget_mid INTEGER NOT NULL CHECK (daily_budget_mid >= daily_budget_min),
  daily_budget_luxury INTEGER NOT NULL CHECK (daily_budget_luxury >= daily_budget_mid),
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  rating NUMERIC(3, 2) DEFAULT 4.50 CHECK (rating >= 0 AND rating <= 5),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_hidden_gem BOOLEAN NOT NULL DEFAULT FALSE,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  hidden_places JSONB NOT NULL DEFAULT '[]'::jsonb,
  categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_destinations_scope ON destinations (scope);
CREATE INDEX IF NOT EXISTS idx_destinations_country ON destinations (country);
CREATE INDEX IF NOT EXISTS idx_destinations_featured ON destinations (is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_destinations_categories_gin ON destinations USING GIN (categories);

-- 5. hotels
CREATE TABLE IF NOT EXISTS hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(40) NOT NULL CHECK (category IN (
    'budget', 'standard', 'premium', 'luxury', 'hostel', 'resort', 'homestay', 'camping'
  )),
  price_per_night_inr INTEGER NOT NULL CHECK (price_per_night_inr >= 0),
  rating NUMERIC(3, 2) CHECK (rating >= 0 AND rating <= 5),
  location_area VARCHAR(140),
  distance_from_center_km NUMERIC(5, 2) DEFAULT 1.5,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  data_source VARCHAR(30) NOT NULL DEFAULT 'sample',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_hotels_dest_cat_price ON hotels (destination_id, category, price_per_night_inr);

-- 6. restaurants
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(180) NOT NULL,
  cuisine VARCHAR(100),
  dining_style VARCHAR(40) CHECK (dining_style IN (
    'street_food', 'local', 'budget', 'premium', 'hotel_meals'
  )),
  dietary_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  avg_meal_cost_inr INTEGER NOT NULL CHECK (avg_meal_cost_inr >= 0),
  rating NUMERIC(3, 2) CHECK (rating >= 0 AND rating <= 5),
  location_area VARCHAR(140),
  recommended_dishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  data_source VARCHAR(30) NOT NULL DEFAULT 'sample',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_restaurants_dest_cost ON restaurants (destination_id, avg_meal_cost_inr);
CREATE INDEX IF NOT EXISTS idx_restaurants_dietary_gin ON restaurants USING GIN (dietary_tags);

-- 7. transport_options
CREATE TABLE IF NOT EXISTS transport_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  mode VARCHAR(40) NOT NULL CHECK (mode IN (
    'bus', 'train', 'flight', 'private_car', 'rental_car', 'bike', 'self_drive', 'public_transport'
  )),
  origin_hub VARCHAR(120) DEFAULT 'Major Indian City',
  distance_km INTEGER,
  duration_hours NUMERIC(5, 2),
  est_round_trip_per_person_inr INTEGER NOT NULL CHECK (est_round_trip_per_person_inr >= 0),
  comfort_level VARCHAR(30),
  notes TEXT,
  data_source VARCHAR(30) NOT NULL DEFAULT 'estimated',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_transport_dest_mode ON transport_options (destination_id, mode);

-- 8. trips
CREATE TABLE IF NOT EXISTS trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES destinations(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  destination_name VARCHAR(160) NOT NULL,
  destination_scope VARCHAR(20) NOT NULL CHECK (destination_scope IN ('domestic', 'international')),
  status VARCHAR(20) NOT NULL DEFAULT 'planned' CHECK (status IN ('draft', 'planned', 'completed', 'archived')),
  total_budget_inr INTEGER NOT NULL CHECK (total_budget_inr > 0),
  budget_basis VARCHAR(20) NOT NULL DEFAULT 'total' CHECK (budget_basis IN ('per_person', 'total')),
  estimated_total_inr INTEGER NOT NULL DEFAULT 0,
  remaining_budget_inr INTEGER NOT NULL DEFAULT 0,
  budget_sufficient BOOLEAN NOT NULL DEFAULT TRUE,
  adults INTEGER NOT NULL DEFAULT 2 CHECK (adults >= 1),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
  group_type VARCHAR(30) NOT NULL DEFAULT 'couple',
  duration_days INTEGER NOT NULL CHECK (duration_days >= 1 AND duration_days <= 30),
  start_date DATE,
  end_date DATE,
  summary_note TEXT,
  budget_alternatives JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_trips_user_created ON trips (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trips_destination ON trips (destination_id);

-- 9. trip_preferences
CREATE TABLE IF NOT EXISTS trip_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL UNIQUE REFERENCES trips(id) ON DELETE CASCADE,
  categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  accommodation_type VARCHAR(40) NOT NULL DEFAULT 'budget',
  room_type VARCHAR(30) NOT NULL DEFAULT 'double',
  food_preference VARCHAR(40) NOT NULL DEFAULT 'vegetarian',
  dining_styles JSONB NOT NULL DEFAULT '[]'::jsonb,
  transport_modes JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_transport VARCHAR(40) NOT NULL DEFAULT 'train',
  travel_styles JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. itineraries
CREATE TABLE IF NOT EXISTS itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1),
  theme VARCHAR(160) NOT NULL,
  summary TEXT,
  estimated_day_cost_inr INTEGER NOT NULL DEFAULT 0,
  rest_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trip_id, day_number)
);
CREATE INDEX IF NOT EXISTS idx_itineraries_trip_day ON itineraries (trip_id, day_number);

-- 11. itinerary_activities
CREATE TABLE IF NOT EXISTS itinerary_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  time_slot VARCHAR(30) NOT NULL,
  title VARCHAR(180) NOT NULL,
  activity_type VARCHAR(40) NOT NULL CHECK (activity_type IN (
    'travel', 'checkin', 'checkout', 'sightseeing', 'activity', 'meal', 'leisure', 'shopping'
  )),
  location_name VARCHAR(160),
  description TEXT,
  travel_time_minutes INTEGER DEFAULT 0,
  transport_mode VARCHAR(40),
  food_recommendation TEXT,
  estimated_cost_inr INTEGER NOT NULL DEFAULT 0,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6)
);
CREATE INDEX IF NOT EXISTS idx_itin_activities_day ON itinerary_activities (itinerary_id, sort_order);

-- 12. trip_expenses
CREATE TABLE IF NOT EXISTS trip_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category VARCHAR(40) NOT NULL CHECK (category IN (
    'transportation', 'accommodation', 'food', 'sightseeing',
    'activities', 'local_transport', 'shopping', 'emergency_buffer'
  )),
  label VARCHAR(120) NOT NULL,
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  share_percent NUMERIC(5, 2) DEFAULT 0,
  notes TEXT,
  UNIQUE (trip_id, category)
);
CREATE INDEX IF NOT EXISTS idx_trip_expenses_trip ON trip_expenses (trip_id);

-- 13. saved_destinations
CREATE TABLE IF NOT EXISTS saved_destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  notes VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, destination_id)
);
CREATE INDEX IF NOT EXISTS idx_saved_dest_user ON saved_destinations (user_id, created_at DESC);

-- 14. reviews
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  destination_id UUID REFERENCES destinations(id) ON DELETE SET NULL,
  author_name VARCHAR(100) NOT NULL,
  author_label VARCHAR(80),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reviews_dest ON reviews (destination_id);

-- 15. shared_trips
CREATE TABLE IF NOT EXISTS shared_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  share_token VARCHAR(128) NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ,
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_shared_trips_token ON shared_trips (share_token) WHERE is_revoked = FALSE;

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER trg_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON destinations;
CREATE TRIGGER trg_destinations_updated_at BEFORE UPDATE ON destinations FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_trips_updated_at ON trips;
CREATE TRIGGER trg_trips_updated_at BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION set_updated_at();
