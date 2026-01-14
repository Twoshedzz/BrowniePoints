/**
 * Tasks screen - View and manage tasks
 */

import { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, FlatList, View, TextInput, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { taskStorage } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import type { Task } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TasksScreen() {
  const { user, couple } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskPoints, setNewTaskPoints] = useState('10');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!couple) {
      router.back();
      return;
    }
    loadTasks();
  }, [couple]);

  const loadTasks = async () => {
    if (!couple) return;

    try {
      const fetchedTasks = await taskStorage.findByCoupleId(couple.id);
      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTaskName.trim() || !couple || !user) {
      Alert.alert('Error', 'Please enter a task name');
      return;
    }

    const points = parseInt(newTaskPoints, 10);
    if (isNaN(points) || points <= 0) {
      Alert.alert('Error', 'Please enter a valid point value');
      return;
    }

    setCreating(true);
    try {
      await taskStorage.create({
        id: generateId(),
        coupleId: couple.id,
        name: newTaskName.trim(),
        points,
        createdBy: user.id,
      });

      setNewTaskName('');
      setNewTaskPoints('10');
      setShowAddForm(false);
      await loadTasks();
    } catch {
      Alert.alert('Error', 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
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
        <ThemedText type="title">Tasks</ThemedText>
        <View style={styles.placeholder} />
      </ThemedView>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>No tasks yet</ThemedText>
            <ThemedText style={styles.emptySubtext}>Create your first task to get started</ThemedText>
          </ThemedView>
        }
        renderItem={({ item }) => (
          <ThemedView style={styles.taskCard}>
            <ThemedView style={styles.taskInfo}>
              <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
              <ThemedText style={styles.taskPoints}>{item.points} points</ThemedText>
            </ThemedView>
          </ThemedView>
        )}
      />

      {showAddForm && (
        <ThemedView style={styles.formContainer}>
          <ThemedText type="subtitle">Add Task</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: inputText }]}
            placeholder="Task name"
            placeholderTextColor={colors.icon}
            value={newTaskName}
            onChangeText={setNewTaskName}
          />
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: inputText }]}
            placeholder="Points"
            placeholderTextColor={colors.icon}
            value={newTaskPoints}
            onChangeText={setNewTaskPoints}
            keyboardType="numeric"
          />
          <ThemedView style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.formButton, { backgroundColor: colors.icon }]}
              onPress={() => setShowAddForm(false)}
            >
              <ThemedText style={styles.formButtonText}>Cancel</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.formButton, { backgroundColor: colors.tint }]}
              onPress={handleAddTask}
              disabled={creating}
            >
              {creating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.formButtonText}>Add</ThemedText>
              )}
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>
      )}

      {!showAddForm && (
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={() => setShowAddForm(true)}
        >
          <ThemedText style={styles.addButtonText}>+ Add Task</ThemedText>
        </TouchableOpacity>
      )}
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
  list: {
    padding: 20,
    gap: 12,
  },
  taskCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  taskInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskPoints: {
    fontWeight: '600',
    opacity: 0.7,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    opacity: 0.6,
    textAlign: 'center',
  },
  addButton: {
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  formContainer: {
    padding: 20,
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  input: {
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  formButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  formButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});