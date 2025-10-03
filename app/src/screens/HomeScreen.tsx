// ===== FILE: app/src/screens/HomeScreen.tsx (Definitive Null Safety) ===== 

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, SafeAreaView, Dimensions, ScrollView } from 'react-native';
import { useAlerts } from '../contexts/AlertContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Colors, Spacing, Radii, FontSizes } from '../theme/theme'; 
import AlertCard from '../components/AlertCard'; 
import NotificationItem from '../components/NotificationItem'; 

// Assuming RootStackParamList includes 'Home', 'CreateAlert', etc.
interface RootStackParamList {
    Home: undefined;
    CreateAlert: undefined;
    AlertDetail: { alertId: string };
    // Add other screens here
}

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const { width } = Dimensions.get('window');

const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    
    // FIX: Provide default empty array values during destructuring to guarantee 'filter' works.
    const { 
        alerts = [], 
        notifications = [], 
        isLoading, 
        error, 
        refreshAlerts, 
        markNotificationAsRead,
    } = useAlerts(); 

    // CRITICAL FIX: The check now safely uses the defaulted array
    const unreadNotificationsCount = notifications.filter(n => !n.isRead).length; 

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't set up any alerts yet.</Text>
            <TouchableOpacity style={styles.createButton} onPress={() => navigation.navigate('CreateAlert')}>
                <Text style={styles.createButtonText}>+ Create Your First Alert</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={refreshAlerts} />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Welcome Back</Text>
                    
                    {/* Notifications Section */}
                    <Text style={styles.sectionTitle}>
                        Recent Notifications 
                        {unreadNotificationsCount > 0 && 
                            <Text style={styles.unreadBadge}> ({unreadNotificationsCount} unread)</Text>
                        }
                    </Text>
                    
                    <View style={styles.notificationList}>
                        {notifications.length > 0 ? (
                            notifications.slice(0, 3).map(notification => (
                                <NotificationItem 
                                    key={notification.$id} 
                                    notification={notification} 
                                    onPress={() => markNotificationAsRead(notification.$id)}
                                />
                            ))
                        ) : (
                            <Text style={styles.noNotificationText}>No recent notifications.</Text>
                        )}
                    </View>

                    {/* Alerts Section Header */}
                    <View style={styles.alertsHeader}>
                        <Text style={styles.sectionTitle}>Your Active Alerts ({alerts.length})</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('CreateAlert')}>
                            <Text style={styles.linkText}>Create New</Text>
                        </TouchableOpacity>
                    </View>
                    
                    {error && <Text style={styles.errorText}>Error: {error}</Text>}
                    
                    {alerts.length === 0 && !isLoading && renderEmptyState()}
                </View>

                {/* Displaying Alerts */}
                {alerts.map((item) => (
                    <TouchableOpacity 
                        key={item.id}
                        style={styles.cardWrapper}
                        onPress={() => navigation.navigate('AlertDetail', { alertId: item.id })} 
                    >
                        <AlertCard alert={item as any} onPress={() => navigation.navigate('AlertDetail', { alertId: item.id })} />
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};



// --- STYLES (Your existing styles) ---
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Colors.background || '#f0f4f8',
    },
    listContent: {
        paddingHorizontal: width * 0.04,
        paddingBottom: 20,
    },
    header: {
        paddingVertical: 20,
    },
    title: {
        fontSize: FontSizes.h1 || 28,
        fontWeight: '700' as '700',
        color: Colors.text || '#1a202c',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: FontSizes.h4 || 18,
        fontWeight: '600' as '600',
        color: Colors.text || '#2d3748',
        marginTop: 15,
        marginBottom: 10,
    },
    unreadBadge: {
        fontSize: FontSizes.body || 14,
        color: Colors.destructive || '#e53e3e',
    },
    alertsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    linkText: {
        color: Colors.primary || '#007AFF',
        fontWeight: '600' as '600',
    },
    notificationList: {
        backgroundColor: Colors.card || 'white',
        borderRadius: Radii.medium || 10,
        padding: Spacing.medium || 10,
        marginBottom: Spacing.medium || 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    noNotificationText: {
        color: Colors.textSecondary || '#718096',
        paddingVertical: Spacing.medium || 10,
        textAlign: 'center',
    },
    cardWrapper: {
        marginBottom: Spacing.small || 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.large || 30,
        backgroundColor: Colors.card || 'white',
        borderRadius: Radii.medium || 10,
        marginTop: Spacing.medium || 20,
    },
    emptyText: {
        fontSize: FontSizes.h4 || 16,
        color: Colors.text || '#4a5568',
        marginBottom: Spacing.medium || 20,
    },
    createButton: {
        backgroundColor: Colors.primary || '#007AFF',
        paddingHorizontal: Spacing.large || 20,
        paddingVertical: Spacing.medium || 12,
        borderRadius: Radii.medium || 8,
    },
    createButtonText: {
        color: Colors.white || 'white',
        fontWeight: '700' as '700',
        fontSize: FontSizes.body || 16,
    },
    errorText: {
        color: Colors.destructive || 'red',
        textAlign: 'center',
        marginVertical: Spacing.medium || 10,
    }
});

export default HomeScreen;