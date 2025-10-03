// ===== FILE: app/src/screens/AlertDetailScreen.tsx (Fixed) ===== 

import React, { useMemo, useState, FC } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert as NativeAlert, ActivityIndicator, StatusBar } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAlerts } from '../contexts/AlertContext';
import { Colors, Spacing, Radii, FontSizes } from '../theme/theme'; // Assuming this path is correct
import Icon from 'react-native-vector-icons/Feather';

// Define the assumed RootStackParamList (adjust if your navigator name is different)
type RootStackParamList = {
    AlertDetail: { alertId: string }; // Use 'alertId' in route, then map to 'id'
    // ... other routes
};
type AlertDetailScreenRouteProp = RouteProp<RootStackParamList, 'AlertDetail'>;
type AlertDetailScreenProps = StackScreenProps<any, 'AlertDetail'>;


// Helper function for date formatting
const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return 'N/A';
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'N/A';
    
    // Returns: Jan 1, 2023 10:30 AM
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const AlertDetailScreen: FC<AlertDetailScreenProps> = ({ navigation }) => {
    const route = useRoute<AlertDetailScreenRouteProp>();
    // CRITICAL FIX: Use the key defined in the route params (alertId), which maps to the object's 'id'
    const { alertId } = route.params; 

    // FIX: Use the specific context actions defined in your AlertContext
    const { alerts, pauseAlert, resumeAlert, deleteAlert } = useAlerts(); 
    const [isUpdating, setIsUpdating] = useState(false);

    const alertDetails = useMemo(() => {
        // Find alert using the 'id' field, matching your context's object structure
        return alerts.find(a => a.id === alertId); 
    }, [alerts, alertId]);

    if (!alertDetails) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Alert not found.</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.goBackButton}>
                    <Text style={styles.goBackButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const isPaused = alertDetails.status === 'Paused';
    const actionButtonText = isPaused ? 'Re-Activate Alert' : 'Pause Alert';

    const handleToggleStatus = async () => {
        const newStatusAction = isPaused ? resumeAlert : pauseAlert;
        const actionName = isPaused ? 'resume' : 'pause';

        NativeAlert.alert(
            `${actionName.charAt(0).toUpperCase()}${actionName.slice(1)} Alert`,
            `Are you sure you want to ${actionName} the alert: "${alertDetails.rawQuery}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: actionName.toUpperCase(), 
                    onPress: async () => {
                        setIsUpdating(true);
                        try {
                            // Use the alert's internal 'id' for the action
                            await newStatusAction(alertDetails.id); 
                            NativeAlert.alert('Success', `Alert status updated to ${isPaused ? 'Active' : 'Paused'}.`);
                            if (!isPaused) {
                                // If we paused the alert, go back to the list
                                navigation.goBack(); 
                            }
                        } catch (error) {
                            NativeAlert.alert('Error', `Failed to ${actionName} alert.`);
                        } finally {
                            setIsUpdating(false);
                        }
                    },
                    style: !isPaused ? 'destructive' : 'default', // Red for pause/destructive action
                },
            ]
        );
    };

    const handleDelete = () => {
        NativeAlert.alert(
            "Confirm Deletion",
            `Are you sure you want to permanently delete the alert: "${alertDetails.rawQuery}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: 'DELETE', 
                    onPress: async () => {
                        setIsUpdating(true);
                        try {
                            await deleteAlert(alertDetails.id);
                            NativeAlert.alert('Success', 'Alert deleted.');
                            navigation.goBack();
                        } catch (error) {
                            NativeAlert.alert('Error', 'Failed to delete alert.');
                        } finally {
                            setIsUpdating(false);
                        }
                    },
                    style: 'destructive',
                },
            ]
        );
    };


    const statusStyle = alertDetails.status === 'Active' ? styles.statusActive : styles.statusDisabled;
    
    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle='dark-content' />
            
            {/* Custom Header with Back Button and Delete Icon */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon name="arrow-left" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>{alertDetails.rawQuery}</Text>
                <TouchableOpacity onPress={handleDelete} style={styles.iconButton} disabled={isUpdating}>
                    <Icon name="trash-2" size={20} color={Colors.destructive} />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.container}>
                
                <View style={styles.card}>
                    <View style={styles.statusRow}>
                        <Text style={styles.label}>Status:</Text>
                        <Text style={[styles.statusText, statusStyle]}>
                            {alertDetails.status}
                        </Text>
                    </View>

                    <Text style={styles.label}>Raw Query</Text>
                    <Text style={styles.detailText}>{alertDetails.rawQuery}</Text>
                    
                    <Text style={styles.label}>AI Classification</Text>
                    <Text style={styles.detailText}>Type: {alertDetails.intent} / Entity: {alertDetails.entity}</Text>

                    <Text style={styles.label}>Monitoring Frequency</Text>
                    <Text style={styles.detailText}>{alertDetails.runFrequency} minutes</Text>

                    <Text style={styles.label}>Tracking Since</Text>
                    <Text style={styles.detailText}>{formatDate(alertDetails.createdAt)}</Text>
                    
                    <Text style={styles.label}>Last Checked</Text>
                    <Text style={styles.detailText}>{formatDate(alertDetails.lastRunAt)}</Text>

                    {/* SYNTAX FIX: Wrap the two adjacent <Text> elements in a Fragment */}
                    {alertDetails.status === 'Active' && (
                        <>
                            <Text style={styles.label}>Next Check Estimate</Text>
                            {/* NOTE: We assume 'nextRunAt' field exists on the alert for this to work */}
                            <Text style={styles.detailText}>
                                {alertDetails.lastRunAt && formatDate(new Date(alertDetails.lastRunAt.getTime() + alertDetails.runFrequency * 60000))}
                            </Text>
                        </>
                    )}
                </View>

                <TouchableOpacity 
                    style={[styles.actionButton, isPaused ? styles.enableButton : styles.disableButton]}
                    onPress={handleToggleStatus}
                    disabled={isUpdating}
                >
                    {isUpdating ? (
                        <ActivityIndicator color={Colors.white || 'white'} />
                    ) : (
                        <Text style={styles.actionButtonText}>{actionButtonText}</Text>
                    )}
                </TouchableOpacity>

                <View style={{height: 30}} />
            </ScrollView>
        </SafeAreaView>
    );
};

// --- STYLES ---
const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: Colors.background || '#f8f8f8' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.medium || 16,
        paddingVertical: Spacing.small || 8,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border || '#e2e8f0',
        backgroundColor: Colors.card || 'white',
    },
    headerTitle: {
        fontSize: FontSizes.h3 || 18,
        fontWeight: '700' as '700',
        color: Colors.text || '#1a202c',
        flex: 1,
        textAlign: 'center',
    },
    iconButton: { padding: Spacing.small || 8 },
    container: {
        flex: 1,
        padding: Spacing.large || 20,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: FontSizes.h2 || 18,
        color: Colors.destructive || 'red',
        marginBottom: Spacing.medium || 10,
    },
    goBackButton: {
        padding: Spacing.medium || 10,
        backgroundColor: Colors.primary || '#007AFF',
        borderRadius: Radii.medium || 8,
    },
    goBackButtonText: {
        color: Colors.white || 'white',
        fontWeight: 'bold' as 'bold',
    },
    card: {
        backgroundColor: Colors.card || 'white',
        borderRadius: Radii.medium || 10,
        padding: Spacing.large || 20,
        marginBottom: Spacing.large || 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    label: {
        fontSize: FontSizes.bodySecondary || 14,
        fontWeight: '600' as '600',
        color: Colors.textSecondary || '#4a5568',
        marginTop: Spacing.medium || 10,
        marginBottom: 3,
    },
    detailText: {
        fontSize: FontSizes.body || 16,
        color: Colors.text || '#2d3748',
        marginBottom: Spacing.small || 5,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.medium || 10,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border || '#e2e8f0',
        paddingBottom: Spacing.small || 8,
    },
    statusText: {
        fontSize: FontSizes.h3 || 16,
        fontWeight: 'bold' as 'bold',
        marginLeft: Spacing.small || 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radii.small || 5,
    },
    statusActive: {
        color: Colors.accent || '#38a169',
        backgroundColor: Colors.background || '#e6fffa',
    },
    statusDisabled: {
        color: Colors.placeholder || '#718096',
        backgroundColor: Colors.background || '#edf2f7',
    },
    actionButton: {
        padding: Spacing.medium || 15,
        borderRadius: Radii.medium || 8,
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        marginTop: Spacing.medium || 10,
    },
    disableButton: {
        backgroundColor: Colors.destructive || '#e53e3e',
    },
    enableButton: {
        backgroundColor: Colors.primary || '#007AFF',
    },
    actionButtonText: {
        color: Colors.white || 'white',
        fontSize: FontSizes.h3 || 18,
        fontWeight: '700' as '700',
    },
});

export default AlertDetailScreen;