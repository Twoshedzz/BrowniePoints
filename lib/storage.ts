/**
 * Storage layer abstraction
 * 
 * This file dynamically exports either the Supabase implementation or the Mock implementation
 * based on the EXPO_PUBLIC_USE_MOCK environment variable.
 */

import type { Couple, EarnEvent, SpendRequest, Task, User } from '@/types';
import {
  mockCoupleStorage,
  mockEarnEventStorage,
  mockSpendRequestStorage,
  mockTaskStorage,
  mockUserStorage
} from './mockStorage';
import { supabase } from './supabase';

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

// Helper to convert database timestamps to ISO strings
function formatTimestamp(date: string | null): string {
  return date || new Date().toISOString();
}

// Helper to convert database rows to our types
function mapUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: formatTimestamp(row.created_at),
    updatedAt: formatTimestamp(row.updated_at),
  };
}

function mapCouple(row: any): Couple {
  return {
    id: row.id,
    name: row.name,
    userId1: row.user_id_1,
    userId2: row.user_id_2,
    inviteCode: row.invite_code,
    createdAt: formatTimestamp(row.created_at),
    updatedAt: formatTimestamp(row.updated_at),
  };
}

function mapTask(row: any): Task {
  return {
    id: row.id,
    coupleId: row.couple_id,
    name: row.name,
    description: row.description || undefined,
    points: row.points,
    createdBy: row.created_by,
    createdAt: formatTimestamp(row.created_at),
    updatedAt: formatTimestamp(row.updated_at),
    isTemplate: row.is_template || false,
    status: row.status || 'active', // Default to active for backward compatibility
    proposedPoints: row.proposed_points,
    proposerId: row.proposer_id,
    negotiationHistory: row.negotiation_history,
  };
}

function mapEarnEvent(row: any): EarnEvent {
  return {
    id: row.id,
    coupleId: row.couple_id,
    userId: row.user_id,
    taskId: row.task_id,
    taskName: row.task_name,
    points: row.points,
    notes: row.notes || undefined,
    createdAt: formatTimestamp(row.created_at),
    status: row.status,
    approvedBy: row.approved_by || undefined,
    approvedAt: row.approved_at ? formatTimestamp(row.approved_at) : undefined,
  };
}

function mapSpendRequest(row: any): SpendRequest {
  return {
    id: row.id,
    coupleId: row.couple_id,
    userId: row.user_id,
    description: row.description,
    points: row.points,
    status: row.status,
    createdAt: formatTimestamp(row.created_at),
    respondedAt: row.responded_at ? formatTimestamp(row.responded_at) : undefined,
    respondedBy: row.responded_by || undefined,
  };
}

// Supabase Implementations
const supabaseUserStorage = {
  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return mapUser(data);
  },
  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) return null;
    return mapUser(data);
  },
  async setCurrent(): Promise<void> {
    // No-op
  },
  async getCurrent(): Promise<string | null> {
    return null;
  },
};

const supabaseCoupleStorage = {
  async create(couple: Omit<Couple, 'createdAt' | 'updatedAt'>): Promise<Couple> {
    const { data, error } = await supabase
      .from('couples')
      .insert({
        name: couple.name,
        user_id_1: couple.userId1,
        user_id_2: couple.userId2 || null,
        invite_code: couple.inviteCode,
      })
      .select()
      .single();

    if (error) throw error;
    return mapCouple(data);
  },
  async findById(id: string): Promise<Couple | null> {
    const { data, error } = await supabase
      .from('couples')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return mapCouple(data);
  },
  async findByInviteCode(inviteCode: string): Promise<Couple | null> {
    const { data, error } = await supabase
      .from('couples')
      .select('*')
      .eq('invite_code', inviteCode)
      .single();

    if (error || !data) return null;
    return mapCouple(data);
  },
  async findByUserId(userId: string): Promise<Couple | null> {
    const { data, error } = await supabase
      .from('couples')
      .select('*')
      .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
      .maybeSingle();

    if (error || !data) return null;
    return mapCouple(data);
  },
  async update(id: string, updates: Partial<Couple>): Promise<Couple | null> {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.userId2 !== undefined) updateData.user_id_2 = updates.userId2;
    if (updates.inviteCode !== undefined) updateData.invite_code = updates.inviteCode;

    const { data, error } = await supabase
      .from('couples')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;
    return mapCouple(data);
  },
  async setCurrent(): Promise<void> {
    // No-op
  },
  async getCurrent(): Promise<string | null> {
    return null;
  },
};

const supabaseTaskStorage = {
  async create(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        couple_id: task.coupleId,
        name: task.name,
        description: task.description || null,
        points: task.points,
        created_by: task.createdBy,
        is_template: task.isTemplate || false,
        status: task.status || 'draft',
      })
      .select()
      .single();

    if (error) throw error;
    return mapTask(data);
  },
  async findByCoupleId(coupleId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data.map(mapTask);
  },
  async findById(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return mapTask(data);
  },
  async update(id: string, updates: Partial<Task>): Promise<Task | null> {
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.points !== undefined) updateData.points = updates.points;
    if (updates.isTemplate !== undefined) updateData.is_template = updates.isTemplate;
    // Negotiation fields
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.proposedPoints !== undefined) updateData.proposed_points = updates.proposedPoints;
    if (updates.proposerId !== undefined) updateData.proposer_id = updates.proposerId;
    if (updates.negotiationHistory !== undefined) updateData.negotiation_history = updates.negotiationHistory;

    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;
    return mapTask(data);
  },
};

const supabaseEarnEventStorage = {
  async create(event: Omit<EarnEvent, 'createdAt'>): Promise<EarnEvent> {
    const { data, error } = await supabase
      .from('earn_events')
      .insert({
        couple_id: event.coupleId,
        user_id: event.userId,
        task_id: event.taskId,
        task_name: event.taskName,
        points: event.points,
        notes: event.notes || null,
        status: event.status || 'approved',
        approved_by: event.approvedBy || null,
        approved_at: event.approvedAt || null,
      })
      .select()
      .single();

    if (error) throw error;
    return mapEarnEvent(data);
  },
  async findByCoupleId(coupleId: string): Promise<EarnEvent[]> {
    const { data, error } = await supabase
      .from('earn_events')
      .select('*')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data.map(mapEarnEvent);
  },
  async update(id: string, updates: Partial<EarnEvent>): Promise<EarnEvent | null> {
    const updateData: any = {};
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.approvedBy !== undefined) updateData.approved_by = updates.approvedBy;
    if (updates.approvedAt !== undefined) updateData.approved_at = updates.approvedAt;
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    const { data, error } = await supabase
      .from('earn_events')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;
    return mapEarnEvent(data);
  },
};

const supabaseSpendRequestStorage = {
  async create(request: Omit<SpendRequest, 'createdAt'>): Promise<SpendRequest> {
    const { data, error } = await supabase
      .from('spend_requests')
      .insert({
        couple_id: request.coupleId,
        user_id: request.userId,
        description: request.description,
        points: request.points,
        status: request.status || 'approved',
        responded_by: request.respondedBy || null,
        responded_at: request.respondedAt || null,
      })
      .select()
      .single();

    if (error) throw error;
    return mapSpendRequest(data);
  },
  async findByCoupleId(coupleId: string): Promise<SpendRequest[]> {
    const { data, error } = await supabase
      .from('spend_requests')
      .select('*')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data.map(mapSpendRequest);
  },
  async update(id: string, updates: Partial<SpendRequest>): Promise<SpendRequest | null> {
    const updateData: any = {};
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.respondedBy !== undefined) updateData.responded_by = updates.respondedBy;
    if (updates.respondedAt !== undefined) updateData.responded_at = updates.respondedAt;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.points !== undefined) updateData.points = updates.points;

    const { data, error } = await supabase
      .from('spend_requests')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;
    return mapSpendRequest(data);
  },
};

// Export the appropriate storage implementation
export const userStorage = USE_MOCK ? mockUserStorage : supabaseUserStorage;
export const coupleStorage = USE_MOCK ? mockCoupleStorage : supabaseCoupleStorage;
export const taskStorage = USE_MOCK ? mockTaskStorage : supabaseTaskStorage;
export const earnEventStorage = USE_MOCK ? mockEarnEventStorage : supabaseEarnEventStorage;
export const spendRequestStorage = USE_MOCK ? mockSpendRequestStorage : supabaseSpendRequestStorage;

if (USE_MOCK) {
  console.log('⚠️ USING MOCK STORAGE ⚠️');
}
