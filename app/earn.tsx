/**
 * Earn Points screen - Log completed tasks
 */

import { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, FlatList, View, TextInput, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { taskStorage, earnEventStorage } from '@/lib/storage';
import { generateId, formatDate } from '@/lib/utils';
import type { Task, EarnEvent } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function EarnScreen() {
  const { user, couple } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [recentEvents, setRecentEvents] = useState<EarnEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!couple) {
      router.back();
      return;
    }
    loadData();
  }, [couple]);

  const loadData = async () => {
    if (!couple) return;

    try {
      const [fetchedTasks, events] = await Promise.all([
        taskStorage.findByCoupleId(couple.id),
        earnEventStorage.findByCoupleId(couple.id),
      ]);
      setTasks(fetchedTasks);
      setRecentEvents(events.slice(0, 10).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleEarn = async () => {
    if (!selectedTask || !couple || !user) {
      Alert.alert('Error', 'Please select a task');
      return;
    }

    setCreating(true);
    try {
      await earnEventStorage.create({
        id: generateId(),
        coupleId: couple.id,
        userId: user.id,
        taskId: selectedTask.id,
        taskName: selectedTask.name,
        points: selectedTask.points,
        notes: notes.trim() || undefined,
        status: 'approved', // Auto-approve for Phase 1
      });

      setSelectedTask(null);
      setNotes('');
      await loadData();
      Alert.alert('Success', `Earned ${selectedTask.points} points for ${selectedTask.name}!`);
    } catch {
      Alert.alert('Error', 'Failed to log points');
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

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ThemedText type="link">Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title">Earn Points</ThemedText>
        <View style={styles.placeholder} />
      </ThemedView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Select Task</ThemedText>
          {tasks.length === 0 ? (
            <ThemedText style={styles.emptyText}>No tasks available. Create tasks first.</ThemedText>
          ) : (
            <FlatList
              data={tasks}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.taskOption,
                    selectedTask?.id === item.id && { backgroundColor: colors.tint + '20', borderColor: colors.tint },
                  ]}
                  onPress={() => setSelectedTask(item)}
                >
                  <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
                  <ThemedText style={styles.taskPoints}>{item.points} points</ThemedText>
                </TouchableOpacity>
              )}
            />
          )}
        </ThemedView>

        {selectedTask && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Add Notes (Optional)</ThemedText>
            <TextInput
              style={[styles.notesInput, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5', color: colors.text }]}
              placeholder="Add any notes about this task..."
              placeholderTextColor={colors.icon}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: colors.tint }]}
              onPress={handleEarn}
              disabled={creating}
            >
              {creating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.submitButtonText}>
                  Earn {selectedTask.points} Points
                </ThemedText>
              )}
            </TouchableOpacity>
          </ThemedView>
        )}

        {recentEvents.length > 0 && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Recent Activity</ThemedText>
            {recentEvents.map((event) => (
              <ThemedView key={event.id} style={styles.eventCard}>
                <ThemedView style={styles.eventInfo}>
                  <ThemedText type="defaultSemiBold">{event.taskName}</ThemedText>
                  <ThemedText style={styles.eventPoints}>+{event.points} points</ThemedText>
                </ThemedView>
                {event.notes && <ThemedText style={styles.eventNotes}>{event.notes}</ThemedText>}
                <ThemedText style={styles.eventDate}>{formatDate(event.createdAt)}</ThemedText>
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
  section: {
    gap: 12,
  },
  taskOption: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskPoints: {
    fontWeight: '600',
    opacity: 0.7,
  },
  emptyText: {
    opacity: 0.6,
    textAlign: 'center',
    padding: 20,
  },
  notesInput: {
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 80,
    textAlignVertical: 'top',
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
  eventCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
    gap: 4,
  },
  eventInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventPoints: {
    fontWeight: '600',
    color: '#4CAF50',
  },
  eventNotes: {
    opacity: 0.7,
    fontSize: 14,
    marginTop: 4,
  },
  eventDate: {
    opacity: 0.5,
    fontSize: 12,
    marginTop: 4,
  },
});