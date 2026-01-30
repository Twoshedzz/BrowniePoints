/**
 * Authentication context using Supabase Auth or Mock Mode
 * 
 * This context manages user authentication and sessions using Supabase Auth.
 * User profiles are stored in the profiles table.
 */

import { mockUserStorage } from '@/lib/mockStorage'; // Import for direct access in mock mode
import { coupleStorage, userStorage } from '@/lib/storage'; // Import userStorage
import { supabase } from '@/lib/supabase';
import type { User as AppUser, Couple } from '@/types';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Check for mock mode
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

interface AuthContextType {
  user: AppUser | null;
  couple: Couple | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshCouple: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper to convert Supabase user to app user
  const convertUser = useCallback(async (authUser: SupabaseUser | null): Promise<AppUser | null> => {
    if (!authUser) return null;

    // Profile is created automatically by database trigger (handle_new_user)
    // Retry the query a few times to allow time for the trigger to complete and session to be established
    let profile = null;
    let error = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const result = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (result.data) {
        profile = result.data;
        break;
      }
      error = result.error;

      // Wait before retrying (exponential backoff)
      if (attempt < 4) {
        await new Promise(resolve => setTimeout(resolve, 100 * (attempt + 1)));
      }
    }

    if (!profile) {
      console.error('Profile not found for user:', authUser.id, error);
      return null;
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      createdAt: profile.created_at || new Date().toISOString(),
      updatedAt: profile.updated_at || new Date().toISOString(),
    };
  }, []);

  // Load user on mount and listen to auth changes
  useEffect(() => {
    if (USE_MOCK) {
      // In mock mode, don't check Supabase session automatically
      // unless you want to persist mock sessions (e.g. in localStorage)
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const appUser = await convertUser(session.user);
        setUser(appUser);
      }
      setLoading(false);
    });

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const appUser = await convertUser(session.user);
        setUser(appUser);
      } else {
        setUser(null);
        setCouple(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [convertUser]);

  // Refresh couple when user changes
  const refreshCouple = useCallback(async () => {
    if (!user) {
      setCouple(null);
      return;
    }
    const userCouple = await coupleStorage.findByUserId(user.id);
    setCouple(userCouple);
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshCouple();
    } else {
      setCouple(null);
    }
  }, [user, refreshCouple]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (USE_MOCK) {
      console.log('[Mock] Signing in as:', email);
      const mockUser = await userStorage.findByEmail(email);
      if (mockUser) {
        setUser(mockUser);
        // Couple refresh happens via effect
      } else {
        // Fallback for easy testing: create if not exists
        const newUser = await mockUserStorage.create(email, email.split('@')[0]);
        setUser(newUser);
      }
      return;
    }

    console.log('Attempting sign in for:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Sign in error:', error);
      throw error;
    }
    if (!data.user) {
      console.error('Sign in failed: no user returned');
      throw new Error('Sign in failed');
    }

    console.log('Sign in successful, converting user...');
    const appUser = await convertUser(data.user);
    if (!appUser) {
      console.error('Failed to convert user to app user');
      throw new Error('Failed to load user profile');
    }
    console.log('User converted successfully, setting user state');
    setUser(appUser);
    await refreshCouple();
  }, [convertUser, refreshCouple]);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    if (USE_MOCK) {
      console.log('[Mock] Signing up as:', email);
      const newUser = await mockUserStorage.create(email, name);
      setUser(newUser);
      return;
    }

    // Sign up with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) throw error;
    if (!data.user) throw new Error('Sign up failed');

    // Profile is created automatically by database trigger (handle_new_user)
    // The trigger runs with SECURITY DEFINER, so it bypasses RLS
    // convertUser will fetch the profile that was created by the trigger
    const appUser = await convertUser(data.user);
    if (!appUser) throw new Error('Failed to create user profile');

    setUser(appUser);
    setCouple(null);
  }, [convertUser]);

  const signOut = useCallback(async () => {
    if (USE_MOCK) {
      console.log('[Mock] Signing out');
      setUser(null);
      setCouple(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setCouple(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        couple,
        loading,
        signIn,
        signUp,
        signOut,
        refreshCouple,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
