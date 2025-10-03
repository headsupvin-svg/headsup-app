// ===== FILE: app/src/components/NotificationItem.tsx (Re-provided Component) ===== 

import React, { FC } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Colors, Spacing, Radii, FontSizes } from '../theme/theme'; 

// Interface for Notification, based on common structures
interface Notification {
    $id: string; // Appwrite ID
    type: string; // e.g., 'Alert Triggered', 'System Update'
    title: string;
    message: string;
    isRead: boolean;
    timestamp: string; // ISO string
}

interface NotificationItemProps {
    notification: Notification;
    onPress: () => void;
}

const NotificationItem: FC<NotificationItemProps> = ({ notification, onPress }) => {
    
    // Determine the icon based on the notification type
    const iconName = notification.type.includes('Triggered') ? 'alert-triangle' : 'info';
    const indicatorColor = notification.isRead ? Colors.textSecondary : Colors.destructive;

    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
            {/* Unread indicator dot */}
            {!notification.isRead && <View style={styles.unreadIndicator} />}
            
            <Icon name={iconName} size={20} color={indicatorColor} style={styles.icon} />
            
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1} 
                      style={[styles.title, !notification.isRead && styles.unreadTitle]}>
                    {notification.title}
                </Text>
                <Text style={styles.message} numberOfLines={1}>
                    {notification.message}
                </Text>
            </View>
            
            <Icon name="chevron-right" size={20} color={Colors.border} />
        </TouchableOpacity>
    );
};

// --- STYLES ---
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.medium || 12,
        paddingHorizontal: Spacing.small || 10,
        backgroundColor: Colors.card || 'white',
        borderBottomWidth: 1,
        borderBottomColor: Colors.border || '#e2e8f0',
    },
    unreadIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.destructive || 'red',
        marginRight: Spacing.small || 8,
    },
    icon: {
        marginHorizontal: Spacing.small || 8,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: FontSizes.body || 16,
        fontWeight: '500' as '500',
        color: Colors.text || '#1a202c',
    },
    unreadTitle: {
        fontWeight: '700' as '700', // Highlight unread titles
    },
    message: {
        fontSize: FontSizes.bodySecondary || 14,
        color: Colors.textSecondary || '#718096',
        marginTop: 2,
    }
});

export default NotificationItem;