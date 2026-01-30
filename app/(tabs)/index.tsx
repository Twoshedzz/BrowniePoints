/**
 * Home screen - Shows balance and main features
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { calculateBalance } from '@/lib/balance';
import { formatPoints } from '@/lib/utils';
import type { BalanceSummary } from '@/types';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

import { taskStorage } from '@/lib/storage';
import { Task } from '@/types';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

export default function HomeScreen() {
  const { user, couple, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [balance, setBalance] = useState<BalanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingProposals, setPendingProposals] = useState<Task[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [user, couple])
  );

  const loadData = async () => {
    if (!user || !couple) {
      setBalance(null);
      setPendingProposals([]);
      setLoading(false);
      return;
    }

    try {
      const [balanceData, tasks] = await Promise.all([
        calculateBalance(couple.id, user.id),
        taskStorage.findByCoupleId(couple.id)
      ]);
      setBalance(balanceData);

      // Filter for proposals where ACTION is required by the current user
      // OR tasks the current user is waiting on (optional, but good for context)
      const proposals = tasks.filter(t =>
        t.status === 'proposed' &&
        t.proposerId !== user.id // Proposals waiting for MY response
      );
      setPendingProposals(proposals);

    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (authLoading || loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Brownie Points</ThemedText>
        <TouchableOpacity onPress={signOut} style={styles.signOutButton}>
          <ThemedText type="link">Sign Out</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {!couple ? (
        <ThemedView style={styles.noCoupleContainer}>
          <ThemedText type="subtitle" style={styles.noCoupleTitle}>
            Get Started
          </ThemedText>
          <ThemedText style={styles.noCoupleText}>
            Create or join a couple to start tracking brownie points!
          </ThemedText>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tint }]}
            onPress={() => router.push('/couple/create')}
          >
            <ThemedText style={styles.buttonText}>Create Couple</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { borderColor: colors.tint }]}
            onPress={() => router.push('/couple/join')}
          >
            <ThemedText style={[styles.buttonText, { color: colors.tint }]}>
              Join Couple
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      ) : (
        <>
          {/* Pending Proposals Alert */}
          {pendingProposals.length > 0 && (
            <ThemedView style={[styles.alertCard, { borderColor: colors.tint }]}>
              <ThemedText type="subtitle" style={{ color: colors.tint }}>Action Required</ThemedText>
              {pendingProposals.map(task => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.proposalItem}
                  onPress={() => router.push(`/tasks/${task.id}`)}
                >
                  <ThemedText>
                    Partner proposed <ThemedText type="defaultSemiBold">{task.proposedPoints} pts</ThemedText> for "{task.name}"
                  </ThemedText>
                  <ThemedText type="link">View</ThemedText>
                </TouchableOpacity>
              ))}
            </ThemedView>
          )}

          {balance && (
            <ThemedView style={[styles.balanceCard, { backgroundColor: colors.tint + '15' }]}>
              <ThemedText style={styles.balanceLabel}>Your Balance</ThemedText>
              <ThemedText type="title" style={[styles.balanceAmount, { color: colors.tint }]}>
                {formatPoints(balance.currentBalance)}
              </ThemedText>
              <ThemedView style={styles.balanceDetails}>
                <ThemedView style={styles.balanceItem}>
                  <ThemedText style={styles.balanceItemLabel}>Earned</ThemedText>
                  <ThemedText style={styles.balanceItemValue}>
                    {formatPoints(balance.totalEarned)}
                  </ThemedText>
                </ThemedView>
                <ThemedView style={styles.balanceItem}>
                  <ThemedText style={styles.balanceItemLabel}>Spent</ThemedText>
                  <ThemedText style={styles.balanceItemValue}>
                    {formatPoints(balance.totalSpent)}
                  </ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>
          )}

          <ThemedView style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push('/tasks')}
            >
              <ThemedText style={styles.actionButtonText}>View Tasks</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push('/earn')}
            >
              <ThemedText style={styles.actionButtonText}>Earn Points</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.tint }]}
              onPress={() => router.push('/spend')}
            >
              <ThemedText style={styles.actionButtonText}>Spend Points</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  signOutButton: {
    padding: 8,
  },
  noCoupleContainer: {
    gap: 16,
    alignItems: 'center',
    paddingVertical: 40,
  },
  noCoupleTitle: {
    textAlign: 'center',
  },
  noCoupleText: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 8,
  },
  alertCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  proposalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#ccc',
  },
  balanceCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  balanceLabel: {
    fontSize: 14,
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  balanceDetails: {
    flexDirection: 'row',
    gap: 32,
    marginTop: 16,
  },
  balanceItem: {
    alignItems: 'center',
    gap: 4,
  },
  balanceItemLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  balanceItemValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  actionsContainer: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});