/**
 * Balance calculation utilities
 */

import type { EarnEvent, SpendRequest, BalanceSummary } from '@/types';
import { earnEventStorage, spendRequestStorage } from './storage';

export async function calculateBalance(coupleId: string, userId: string): Promise<BalanceSummary> {
  const [earnEvents, spendRequests] = await Promise.all([
    earnEventStorage.findByCoupleId(coupleId),
    spendRequestStorage.findByCoupleId(coupleId),
  ]);

  const userEarnEvents = earnEvents.filter(
    (e) => e.userId === userId && e.status === 'approved'
  );
  const userSpendRequests = spendRequests.filter(
    (r) => r.userId === userId && r.status === 'approved'
  );

  const totalEarned = userEarnEvents.reduce((sum, e) => sum + e.points, 0);
  const totalSpent = userSpendRequests.reduce((sum, r) => sum + r.points, 0);
  const currentBalance = totalEarned - totalSpent;

  return {
    userId,
    coupleId,
    totalEarned,
    totalSpent,
    currentBalance,
    lastUpdated: new Date().toISOString(),
  };
}