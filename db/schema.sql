-- Pop News PostgreSQL Schema (Supabase)
-- Run in Supabase SQL Editor

-- users: phone is identity, no password
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(20) UNIQUE NOT NULL,
  timezone VARCHAR(50) NOT NULL DEFAULT 'America/New_York',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- preferences: multi-select topics, delivery time
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  topics TEXT[] NOT NULL DEFAULT '{}',
  delivery_time TIME NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- delivery_log: one row per user per day
CREATE TABLE delivery_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  delivery_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL,
  provider VARCHAR(20) NOT NULL,
  message_preview TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, delivery_date)
);

CREATE INDEX idx_delivery_log_user_date ON delivery_log(user_id, delivery_date);
CREATE INDEX idx_users_phone ON users(phone);
