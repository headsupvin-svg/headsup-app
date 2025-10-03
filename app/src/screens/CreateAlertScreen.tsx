// ===== FILE: app/src/screens/CreateAlertScreen.tsx (Updated) ===== 

import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAlerts } from '../contexts/AlertContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type CreateAlertScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateAlert'>;

const CreateAlertScreen = () => {
    const navigation = useNavigation<CreateAlertScreenNavigationProp>();
    const { createAlert } = useAlerts();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [keywords, setKeywords] = useState('');
    const [frequency, setFrequency] = useState<'Hourly' | 'Daily' | 'Weekly' | 'Monthly'>('Daily');
    const [isLoading, setIsLoading] = useState(false);

    // Placeholder check - replace with actual user subscription check
    const isProUser = true; 
    const MAX_FREE_ALERTS = 3; 

    const handleCreateAlert = async () => {
        if (!title || !description || !keywords) {
            Alert.alert('Missing Fields', 'Please fill in the title, description, and keywords.');
            return;
        }

        // Add a check for free users exceeding the limit
        // if (!isProUser && useAlerts().alerts.length >= MAX_FREE_ALERTS) {
        //     Alert.alert(
        //         'Upgrade Required', 
        //         `You have reached the maximum of ${MAX_FREE_ALERTS} alerts for the free plan. Please upgrade to Pro.`,
        //         [{ text: 'Upgrade Now', onPress: () => navigation.navigate('Upgrade') }] // FIXED navigation target
        //     );
        //     return;
        // }

        setIsLoading(true);

        try {
            const newAlertData = {
                title,
                description,
                keywords,
                frequency,
            };
            
            // The refactored createAlert now handles the initial document creation AND
            // triggers the backend function for classification/initial setup.
            await createAlert(newAlertData); 

            Alert.alert('Success', 'Alert created and is now being processed.', [
                { text: 'OK', onPress: () => navigation.navigate('Home') },
            ]);
            
        } catch (error: any) {
            console.error('Alert creation failed:', error);
            Alert.alert('Error', error.message || 'Failed to create alert. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Create New Alert</Text>
            
            <Text style={styles.label}>Alert Title</Text>
            <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Tesla Model X Recall"
            />

            <Text style={styles.label}>Detailed Description</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Explain what you are looking for (up to 500 chars)"
                multiline
                maxLength={500}
            />

            <Text style={styles.label}>Keywords (Comma Separated)</Text>
            <TextInput
                style={styles.input}
                value={keywords}
                onChangeText={setKeywords}
                placeholder="e.g., recall, model x, battery, nhtsa"
            />
            
            <Text style={styles.label}>Monitoring Frequency</Text>
            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={frequency}
                    onValueChange={(itemValue) => setFrequency(itemValue)}
                    style={styles.picker}
                >
                    <Picker.Item label="Hourly" value="Hourly" />
                    <Picker.Item label="Daily (Recommended)" value="Daily" />
                    <Picker.Item label="Weekly" value="Weekly" />
                    <Picker.Item label="Monthly" value="Monthly" />
                </Picker>
            </View>

            <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleCreateAlert}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Create Alert</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8f8f8',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#1a202c',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2d3748',
        marginTop: 15,
        marginBottom: 5,
    },
    input: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#4a5568',
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    pickerContainer: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        marginTop: 5,
        marginBottom: 10,
    },
    picker: {
        color: '#4a5568',
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 50,
    },
    buttonDisabled: {
        backgroundColor: '#99c2ff',
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    },
});

export default CreateAlertScreen;