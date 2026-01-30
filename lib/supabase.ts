/**
 * Supabase client configuration
 * 
 * This file sets up the Supabase client for database operations and authentication.
 * Environment variables are used for the Supabase URL and anon key.
 */

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Get Supabase URL and anon key from environment variables
// For development with Expo web, we need to use process.env directly
// For production (Vercel/Netlify), set these as environment variables
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey || '';

// Debug logging (remove in production)
if (typeof window !== 'undefined') {
  if (supabaseUrl && supabaseAnonKey) {
    console.log('✅ Supabase Config Loaded:', {
      url: supabaseUrl.substring(0, 30) + '...',
      key: supabaseAnonKey.substring(0, 30) + '...',
    });
  } else {
    console.error('❌ Supabase Config Missing:', {
      url: supabaseUrl ? 'OK' : 'MISSING',
      key: supabaseAnonKey ? 'OK' : 'MISSING',
    });
    console.error('Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY');
  }
}

// Create the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Disable for mobile apps, enable for web if needed
  },
});
