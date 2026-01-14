/**
 * Authentication context for managing user sessions
 * Simple implementation for prototyping - can be swapped for real auth later
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, Couple } from '@/types';
import { userStorage, coupleStorage } from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface AuthContextType {
  user: User | null;
  couple: Couple | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshCouple: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCouple = useCallback(async () => {
    if (!user) {
      setCouple(null);
      return;
    }
    const userCouple = await coupleStorage.findByUserId(user.id);
    if (userCouple) {
      await coupleStorage.setCurrent(userCouple.id);
      setCouple(userCouple);
    } else {
      setCouple(null);
    }
  }, [user]);

  useEffect(() => {
    async function loadUser() {
      try {
        const userId = await userStorage.getCurrent();
        if (userId) {
          const foundUser = await userStorage.findById(userId);
          if (foundUser) {
            setUser(foundUser);
            const userCouple = await coupleStorage.findByUserId(foundUser.id);
            if (userCouple) {
              await coupleStorage.setCurrent(userCouple.id);
              setCouple(userCouple);
            }
          }
        }
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  useEffect(() => {
    if (user) {
      refreshCouple();
    }
  }, [user, refreshCouple]);

  const signIn = useCallback(async (email: string, password: string) => {
    // Simple auth for prototyping - just find user by email
    // In production, you'd verify password hash
    const foundUser = await userStorage.findByEmail(email);
    if (!foundUser) {
      throw new Error('User not found');
    }
    // For prototyping, we accept any password
    await userStorage.setCurrent(foundUser.id);
    setUser(foundUser);
    await refreshCouple();
  }, [refreshCouple]);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    // Check if user already exists
    const existingUser = await userStorage.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    const newUser = await userStorage.create({
      id: generateId(),
      email,
      name,
    });
    
    await userStorage.setCurrent(newUser.id);
    setUser(newUser);
    setCouple(null);
  }, []);

  const signOut = useCallback(async () => {
    await userStorage.setCurrent(null);
    await coupleStorage.setCurrent(null);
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