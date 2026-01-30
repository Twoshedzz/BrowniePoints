-- Fix: Add INSERT policy for profiles table
-- Run this in your Supabase SQL Editor if profiles table already exists
-- This script drops the policy if it exists and recreates it

-- Drop the policy if it exists (to avoid conflicts)
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
