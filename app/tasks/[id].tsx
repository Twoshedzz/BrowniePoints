import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { taskStorage } from '@/lib/storage';
import type { Task } from '@/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function TaskDetailScreen() {
    const { id } = useLocalSearchParams();
    const { user, couple } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();

    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [counterPoints, setCounterPoints] = useState('');
    const [showCounterInput, setShowCounterInput] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (typeof id === 'string') {
            loadTask(id);
        }
    }, [id]);

    const loadTask = async (taskId: string) => {
        try {
            const fetchedTask = await taskStorage.findById(taskId);
            setTask(fetchedTask);
            if (fetchedTask?.proposedPoints) {
                setCounterPoints(fetchedTask.proposedPoints.toString());
            }
        } catch (error) {
            console.error('Error loading task:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        if (!task) return;
        setSubmitting(true);
        try {
            await taskStorage.update(task.id, {
                status: 'active',
                points: task.proposedPoints, // Finalize points
                negotiationHistory: [
                    ...(task.negotiationHistory || []),
                    {
                        userId: user?.id || '',
                        points: task.proposedPoints || 0,
                        timestamp: new Date().toISOString(),
                        note: 'Accepted offer',
                    }
                ]
            });
            Alert.alert('Success', 'Task accepted and active!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to accept task');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCounter = async () => {
        if (!task || !counterPoints) return;
        const points = parseInt(counterPoints, 10);
        if (isNaN(points) || points <= 0) {
            Alert.alert('Error', 'Invalid points');
            return;
        }

        setSubmitting(true);
        try {
            await taskStorage.update(task.id, {
                status: 'proposed',
                proposedPoints: points,
                proposerId: user?.id,
                negotiationHistory: [
                    ...(task.negotiationHistory || []),
                    {
                        userId: user?.id || '',
                        points: points,
                        timestamp: new Date().toISOString(),
                        note: 'Counter-offer',
                    }
                ]
            });
            setShowCounterInput(false);
            await loadTask(task.id);
            Alert.alert('Success', 'Counter-offer sent!');
        } catch (error) {
            Alert.alert('Error', 'Failed to send counter-offer');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !task) {
        return (
            <ThemedView style={styles.container}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    const colors = Colors[colorScheme ?? 'light'];
    const isMyProposal = task.proposerId === user?.id;
    const isProposed = task.status === 'proposed';
    const isActive = task.status === 'active';

    return (
        <ThemedView style={styles.container}>
            <ThemedView style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <ThemedText type="link">Back</ThemedText>
                </TouchableOpacity>
                <ThemedText type="title">Negotiation</ThemedText>
                <View style={{ width: 40 }} />
            </ThemedView>

            <ScrollView contentContainerStyle={styles.content}>
                <ThemedText type="subtitle">{task.name}</ThemedText>
                <ThemedText style={styles.description}>{task.description}</ThemedText>

                <View style={styles.statusCard}>
                    <ThemedText style={styles.label}>Current Status</ThemedText>
                    {isActive ? (
                        <ThemedText style={styles.activeStatus}>✅ Active ({task.points} pts)</ThemedText>
                    ) : (
                        <View>
                            <ThemedText style={styles.proposedPoints}>
                                {task.proposedPoints} points
                            </ThemedText>
                            <ThemedText style={styles.proposer}>
                                {isMyProposal ? 'Proposed by You' : 'Proposed by Partner'}
                            </ThemedText>
                        </View>
                    )}
                </View>

                {/* Negotiation Controls */}
                {isProposed && !isMyProposal && !showCounterInput && (
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: '#4CAF50' }]}
                            onPress={handleAccept}
                            disabled={submitting}
                        >
                            {submitting ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.btnText}>Accept {task.proposedPoints}</ThemedText>}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: '#FF9800' }]}
                            onPress={() => setShowCounterInput(true)}
                            disabled={submitting}
                        >
                            <ThemedText style={styles.btnText}>Counter Offer</ThemedText>
                        </TouchableOpacity>
                    </View>
                )}

                {isProposed && isMyProposal && (
                    <ThemedText style={styles.waitingText}>
                        Waiting for partner to respond...
                    </ThemedText>
                )}

                {showCounterInput && (
                    <View style={styles.counterForm}>
                        <ThemedText>Your Counter Proposal:</ThemedText>
                        <TextInput
                            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
                            value={counterPoints}
                            onChangeText={setCounterPoints}
                            keyboardType="numeric"
                            autoFocus
                        />
                        <View style={styles.actions}>
                            <TouchableOpacity style={[styles.button, { backgroundColor: colors.tint }]} onPress={handleCounter}>
                                <ThemedText style={styles.btnText}>Send Offer</ThemedText>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, { backgroundColor: '#999' }]} onPress={() => setShowCounterInput(false)}>
                                <ThemedText style={styles.btnText}>Cancel</ThemedText>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* History */}
                {task.negotiationHistory && task.negotiationHistory.length > 0 && (
                    <View style={styles.history}>
                        <ThemedText type="defaultSemiBold">Negotiation History</ThemedText>
                        {task.negotiationHistory.map((entry, index) => (
                            <View key={index} style={styles.historyItem}>
                                <ThemedText>{entry.points} pts - {entry.userId === user?.id ? 'You' : 'Partner'}</ThemedText>
                                <ThemedText style={styles.timestamp}>{new Date(entry.timestamp).toLocaleTimeString()}</ThemedText>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
    },
    content: { padding: 20, gap: 20 },
    description: { opacity: 0.8 },
    statusCard: {
        padding: 20,
        backgroundColor: 'rgba(150, 150, 150, 0.1)',
        borderRadius: 12,
        alignItems: 'center'
    },
    label: { fontSize: 12, textTransform: 'uppercase', opacity: 0.6, marginBottom: 8 },
    proposedPoints: { fontSize: 32, fontWeight: 'bold' },
    activeStatus: { fontSize: 24, fontWeight: 'bold', color: '#4CAF50' },
    proposer: { opacity: 0.7, marginTop: 4 },
    actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
    button: { flex: 1, padding: 16, borderRadius: 8, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold' },
    waitingText: { textAlign: 'center', fontStyle: 'italic', opacity: 0.6 },
    counterForm: { gap: 10, padding: 15, borderWidth: 1, borderColor: '#ccc', borderRadius: 8 },
    input: { borderWidth: 1, padding: 10, borderRadius: 6, fontSize: 18 },
    history: { marginTop: 20, gap: 10 },
    historyItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccc' },
    timestamp: { opacity: 0.5, fontSize: 12 }
});
