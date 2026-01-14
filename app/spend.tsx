/**
 * Spend Points screen - Request to spend points
 */

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { calculateBalance } from '@/lib/balance';
import { spendRequestStorage } from '@/lib/storage';
import { formatDate, generateId } from '@/lib/utils';
import type { BalanceSummary, SpendRequest } from '@/types';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function SpendScreen() {
  const { user, couple } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [balance, setBalance] = useState<BalanceSummary | null>(null);
  const [recentRequests, setRecentRequests] = useState<SpendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [description, setDescription] = useState('');
  const [points, setPoints] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!couple) {
      router.back();
      return;
    }
    loadData();
  }, [couple, user]);

  const loadData = async () => {
    if (!couple || !user) return;

    try {
      const [balanceData, requests] = await Promise.all([
        calculateBalance(couple.id, user.id),
        spendRequestStorage.findByCoupleId(couple.id),
      ]);
      setBalance(balanceData);
      setRecentRequests(requests.slice(0, 10).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSpend = async () => {
    if (!description.trim() || !couple || !user || !balance) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    const pointsNum = parseInt(points, 10);
    if (isNaN(pointsNum) || pointsNum <= 0) {
      Alert.alert('Error', 'Please enter a valid point value');
      return;
    }

    if (pointsNum > balance.currentBalance) {
      Alert.alert('Error', 'You don\'t have enough points');
      return;
    }

    setCreating(true);
    try {
      await spendRequestStorage.create({
        id: generateId(),
        coupleId: couple.id,
        userId: user.id,
        description: description.trim(),
        points: pointsNum,
        status: 'approved', // Auto-approve for Phase 1
      });

      setDescription('');
      setPoints('');
      await loadData();
      Alert.alert('Success', `Spent ${pointsNum} points: ${description.trim()}`);
    } catch {
      Alert.alert('Error', 'Failed to create spend request');
    } finally {
      setCreating(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  const colors = Colors[colorScheme ?? 'light'];
  const inputBg = colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5';
  const inputText = colors.text;

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ThemedText type="link">Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title">Spend Points</ThemedText>
        <View style={styles.placeholder} />
      </ThemedView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {balance && (
          <ThemedView style={[styles.balanceCard, { backgroundColor: colors.tint + '15' }]}>
            <ThemedText style={styles.balanceLabel}>Available Balance</ThemedText>
            <ThemedText type="title" style={[styles.balanceAmount, { color: colors.tint }]}>
              {balance.currentBalance} points
            </ThemedText>
          </ThemedView>
        )}

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Spend Request</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: inputText }]}
            placeholder="What do you want to spend on?"
            placeholderTextColor={colors.icon}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={2}
          />
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: inputText }]}
            placeholder="Points to spend"
            placeholderTextColor={colors.icon}
            value={points}
            onChangeText={setPoints}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: colors.tint }]}
            onPress={handleSpend}
            disabled={creating || !balance || parseInt(points, 10) > (balance?.currentBalance || 0)}
          >
            {creating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.submitButtonText}>Spend Points</ThemedText>
            )}
          </TouchableOpacity>
        </ThemedView>

        {recentRequests.length > 0 && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Recent Spending</ThemedText>
            {recentRequests.map((request) => (
              <ThemedView key={request.id} style={styles.requestCard}>
                <ThemedView style={styles.requestInfo}>
                  <ThemedText type="defaultSemiBold">{request.description}</ThemedText>
                  <ThemedText style={styles.requestPoints}>-{request.points} points</ThemedText>
                </ThemedView>
                <ThemedText style={styles.requestDate}>{formatDate(request.createdAt)}</ThemedText>
              </ThemedView>
            ))}
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 24,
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
  section: {
    gap: 12,
  },
  input: {
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 50,
  },
  submitButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  requestCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
    gap: 4,
  },
  requestInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestPoints: {
    fontWeight: '600',
    color: '#F44336',
  },
  requestDate: {
    opacity: 0.5,
    fontSize: 12,
    marginTop: 4,
  },
});