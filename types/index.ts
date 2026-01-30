/**
 * Core data models for Brownie Points app
 */

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Couple {
  id: string;
  name: string;
  userId1: string;
  userId2: string | null;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  coupleId: string;
  name: string;
  description?: string;
  points: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Status for negotiation workflow
  status: 'draft' | 'proposed' | 'active' | 'archived';
  proposedPoints?: number; // The current value on the table
  proposerId?: string; // Who made the last offer
  negotiationHistory?: {
    userId: string;
    points: number;
    timestamp: string;
    note?: string;
  }[];
  // Optional: template flag for reusable tasks
  isTemplate?: boolean;
}

export interface EarnEvent {
  id: string;
  coupleId: string;
  userId: string;
  taskId: string;
  taskName: string; // Denormalized for history
  points: number;
  notes?: string;
  createdAt: string;
  // Status for propose/approve flow
  status: 'approved' | 'pending' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
}

export interface SpendRequest {
  id: string;
  coupleId: string;
  userId: string;
  description: string;
  points: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  respondedAt?: string;
  respondedBy?: string;
}

export interface Approval {
  id: string;
  entityType: 'earn' | 'spend';
  entityId: string;
  coupleId: string;
  requestedBy: string;
  approvedBy: string;
  status: 'approved' | 'rejected';
  createdAt: string;
}

// Activity feed item (union type for different event types)
export type ActivityItem =
  | { type: 'earn'; data: EarnEvent }
  | { type: 'spend'; data: SpendRequest }
  | { type: 'task_created'; data: { id: string; coupleId: string; task: Task; userId: string; createdAt: string } }
  | { type: 'couple_joined'; data: { coupleId: string; userId: string; createdAt: string } };

// Balance summary
export interface BalanceSummary {
  userId: string;
  coupleId: string;
  totalEarned: number;
  totalSpent: number;
  currentBalance: number;
  lastUpdated: string;
}