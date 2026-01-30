-- Brownie Points Database Schema for Supabase
-- 
-- Run this SQL in your Supabase SQL Editor to set up the database tables
-- Go to: https://app.supabase.com/project/YOUR_PROJECT/sql/new

-- Enable UUID extension (Supabase usually has this enabled by default)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (Supabase Auth already provides auth.users, we'll extend it with a profiles table)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Couples table
CREATE TABLE IF NOT EXISTS couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  user_id_1 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id_2 UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view couples they belong to
CREATE POLICY "Users can view own couples" ON couples
  FOR SELECT USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- Policy: Users can create couples
CREATE POLICY "Users can create couples" ON couples
  FOR INSERT WITH CHECK (auth.uid() = user_id_1);

-- Policy: Users can update couples they belong to
CREATE POLICY "Users can update own couples" ON couples
  FOR UPDATE USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  points INTEGER NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_template BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view tasks from their couples
CREATE POLICY "Users can view couple tasks" ON tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = tasks.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Policy: Users can create tasks for their couples
CREATE POLICY "Users can create couple tasks" ON tasks
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = tasks.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Earn events table
CREATE TABLE IF NOT EXISTS earn_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  task_name TEXT NOT NULL, -- Denormalized for history
  points INTEGER NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'rejected')),
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE earn_events ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view earn events from their couples
CREATE POLICY "Users can view couple earn events" ON earn_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = earn_events.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Policy: Users can create earn events for their couples
CREATE POLICY "Users can create couple earn events" ON earn_events
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = earn_events.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Policy: Users can update earn events in their couples
CREATE POLICY "Users can update couple earn events" ON earn_events
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = earn_events.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Spend requests table
CREATE TABLE IF NOT EXISTS spend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  points INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  responded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE spend_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view spend requests from their couples
CREATE POLICY "Users can view couple spend requests" ON spend_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = spend_requests.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Policy: Users can create spend requests for their couples
CREATE POLICY "Users can create couple spend requests" ON spend_requests
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = spend_requests.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Policy: Users can update spend requests in their couples
CREATE POLICY "Users can update couple spend requests" ON spend_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM couples 
      WHERE couples.id = spend_requests.couple_id 
      AND (couples.user_id_1 = auth.uid() OR couples.user_id_2 = auth.uid())
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to update updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_couples_updated_at BEFORE UPDATE ON couples
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
