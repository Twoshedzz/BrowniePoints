/**
 * Simple local storage wrapper for prototyping
 * Can be swapped out for a backend (Supabase, etc.) later
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { User, Couple, Task, EarnEvent, SpendRequest } from '@/types';

const STORAGE_KEYS = {
  USERS: 'brownie_points_users',
  COUPLES: 'brownie_points_couples',
  TASKS: 'brownie_points_tasks',
  EARN_EVENTS: 'brownie_points_earn_events',
  SPEND_REQUESTS: 'brownie_points_spend_requests',
  CURRENT_USER: 'brownie_points_current_user',
  CURRENT_COUPLE: 'brownie_points_current_couple',
} as const;

// Simple storage wrapper that works for both web and native
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return AsyncStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    return AsyncStorage.setItem(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    return AsyncStorage.removeItem(key);
  },
};

// Helper to get/set arrays from storage
async function getArray<T>(key: string): Promise<T[]> {
  const data = await storage.getItem(key);
  return data ? JSON.parse(data) : [];
}

async function setArray<T>(key: string, items: T[]): Promise<void> {
  await storage.setItem(key, JSON.stringify(items));
}

async function addItem<T extends { id: string }>(key: string, item: T): Promise<T> {
  const items = await getArray<T>(key);
  items.push(item);
  await setArray(key, items);
  return item;
}

async function updateItem<T extends { id: string }>(key: string, id: string, updates: Partial<T>): Promise<T | null> {
  const items = await getArray<T>(key);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updates };
  await setArray(key, items);
  return items[index];
}

async function removeItem<T extends { id: string }>(key: string, id: string): Promise<boolean> {
  const items = await getArray<T>(key);
  const filtered = items.filter((item) => item.id !== id);
  await setArray(key, filtered);
  return filtered.length < items.length;
}

async function findItem<T extends { id: string }>(key: string, id: string): Promise<T | null> {
  const items = await getArray<T>(key);
  return items.find((item) => item.id === id) || null;
}

// User operations
export const userStorage = {
  async create(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      createdAt: now,
      updatedAt: now,
    };
    return addItem(STORAGE_KEYS.USERS, newUser);
  },
  async findById(id: string): Promise<User | null> {
    return findItem(STORAGE_KEYS.USERS, id);
  },
  async findByEmail(email: string): Promise<User | null> {
    const users = await getArray<User>(STORAGE_KEYS.USERS);
    return users.find((u) => u.email === email) || null;
  },
  async setCurrent(userId: string | null): Promise<void> {
    if (userId) {
      await storage.setItem(STORAGE_KEYS.CURRENT_USER, userId);
    } else {
      await storage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },
  async getCurrent(): Promise<string | null> {
    return storage.getItem(STORAGE_KEYS.CURRENT_USER);
  },
};

// Couple operations
export const coupleStorage = {
  async create(couple: Omit<Couple, 'createdAt' | 'updatedAt'>): Promise<Couple> {
    const now = new Date().toISOString();
    const newCouple: Couple = {
      ...couple,
      createdAt: now,
      updatedAt: now,
    };
    return addItem(STORAGE_KEYS.COUPLES, newCouple);
  },
  async findById(id: string): Promise<Couple | null> {
    return findItem(STORAGE_KEYS.COUPLES, id);
  },
  async findByInviteCode(inviteCode: string): Promise<Couple | null> {
    const couples = await getArray<Couple>(STORAGE_KEYS.COUPLES);
    return couples.find((c) => c.inviteCode === inviteCode) || null;
  },
  async findByUserId(userId: string): Promise<Couple | null> {
    const couples = await getArray<Couple>(STORAGE_KEYS.COUPLES);
    return couples.find((c) => c.userId1 === userId || c.userId2 === userId) || null;
  },
  async update(id: string, updates: Partial<Couple>): Promise<Couple | null> {
    const now = new Date().toISOString();
    return updateItem(STORAGE_KEYS.COUPLES, id, { ...updates, updatedAt: now });
  },
  async setCurrent(coupleId: string | null): Promise<void> {
    if (coupleId) {
      await storage.setItem(STORAGE_KEYS.CURRENT_COUPLE, coupleId);
    } else {
      await storage.removeItem(STORAGE_KEYS.CURRENT_COUPLE);
    }
  },
  async getCurrent(): Promise<string | null> {
    return storage.getItem(STORAGE_KEYS.CURRENT_COUPLE);
  },
};

// Task operations
export const taskStorage = {
  async create(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<Task> {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...task,
      createdAt: now,
      updatedAt: now,
    };
    return addItem(STORAGE_KEYS.TASKS, newTask);
  },
  async findByCoupleId(coupleId: string): Promise<Task[]> {
    const tasks = await getArray<Task>(STORAGE_KEYS.TASKS);
    return tasks.filter((t) => t.coupleId === coupleId);
  },
  async findById(id: string): Promise<Task | null> {
    return findItem(STORAGE_KEYS.TASKS, id);
  },
};

// Earn event operations
export const earnEventStorage = {
  async create(event: Omit<EarnEvent, 'createdAt'>): Promise<EarnEvent> {
    const now = new Date().toISOString();
    const newEvent: EarnEvent = {
      ...event,
      createdAt: now,
    };
    return addItem(STORAGE_KEYS.EARN_EVENTS, newEvent);
  },
  async findByCoupleId(coupleId: string): Promise<EarnEvent[]> {
    const events = await getArray<EarnEvent>(STORAGE_KEYS.EARN_EVENTS);
    return events.filter((e) => e.coupleId === coupleId);
  },
  async update(id: string, updates: Partial<EarnEvent>): Promise<EarnEvent | null> {
    return updateItem(STORAGE_KEYS.EARN_EVENTS, id, updates);
  },
};

// Spend request operations
export const spendRequestStorage = {
  async create(request: Omit<SpendRequest, 'createdAt'>): Promise<SpendRequest> {
    const now = new Date().toISOString();
    const newRequest: SpendRequest = {
      ...request,
      createdAt: now,
    };
    return addItem(STORAGE_KEYS.SPEND_REQUESTS, newRequest);
  },
  async findByCoupleId(coupleId: string): Promise<SpendRequest[]> {
    const requests = await getArray<SpendRequest>(STORAGE_KEYS.SPEND_REQUESTS);
    return requests.filter((r) => r.coupleId === coupleId);
  },
  async update(id: string, updates: Partial<SpendRequest>): Promise<SpendRequest | null> {
    return updateItem(STORAGE_KEYS.SPEND_REQUESTS, id, updates);
  },
};