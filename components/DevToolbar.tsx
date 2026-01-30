import { useAuth } from '@/contexts/AuthContext';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Only check environment in a way that's safe for both web and native
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

export function DevToolbar() {
    const { user, signIn } = useAuth();

    if (!USE_MOCK) return null;

    const handleSwitchUser = async (email: string) => {
        // In mock mode, password doesn't matter
        await signIn(email, 'password');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>🔧 Mock Mode</Text>
            <View style={styles.buttonGroup}>
                <TouchableOpacity
                    style={[styles.button, user?.email === 'pete@example.com' && styles.activeButton]}
                    onPress={() => handleSwitchUser('pete@example.com')}
                >
                    <Text style={[styles.buttonText, user?.email === 'pete@example.com' && styles.activeButtonText]}>
                        Pete
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, user?.email === 'marcia@example.com' && styles.activeButton]}
                    onPress={() => handleSwitchUser('marcia@example.com')}
                >
                    <Text style={[styles.buttonText, user?.email === 'marcia@example.com' && styles.activeButtonText]}>
                        Marcia
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderRadius: 8,
        padding: 10,
        flexDirection: 'column',
        gap: 8,
        zIndex: 9999,
    },
    label: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 4,
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: 8,
    },
    button: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 4,
        backgroundColor: '#333',
        minWidth: 60,
        alignItems: 'center',
    },
    activeButton: {
        backgroundColor: '#0a7ea4',
    },
    buttonText: {
        color: '#aaa',
        fontSize: 12,
        fontWeight: '600',
    },
    activeButtonText: {
        color: '#fff',
    },
});
