/**
 * Home screen - Shows balance and main features
 */

import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { calculateBalance } from '@/lib/balance';
import { formatPoints } from '@/lib/utils';
import type { BalanceSummary } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const { user, couple, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [balance, setBalance] = useState<BalanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    loadBalance();
  }, [user, couple]);

  const loadBalance = async () => {
    if (!user || !couple) {
      setBalance(null);
      setLoading(false);
      return;
    }

    try {
      const balanceData = await calculateBalance(couple.id, user.id);
      setBalance(balanceData);
    } catch (error) {
      console.error('Error loading balance:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBalance();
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