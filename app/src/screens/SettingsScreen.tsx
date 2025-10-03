// ===== FILE: app/src/screens/SettingsScreen.tsx (New Production-Ready Screen) =====

import React, { FC } from 'react';
import { 
    StyleSheet, 
    View, 
    Text, 
    ScrollView, 
    TouchableOpacity, 
    StatusBar, 
    Alert as NativeAlert,
    Switch 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { useAuth } from '../contexts/AuthContext'; 
// NOTE: Adjust the path if your theme is not directly inside 'src'
import { Colors, Spacing, Radii, FontSizes } from '../theme/theme'; 

type SettingsScreenProps = StackScreenProps<any, 'SettingsScreen'>; 

// --- Component Helpers ---

interface SettingsItemProps {
    title: string;
    iconName: string;
    onPress?: () => void;
    isToggle?: boolean;
    toggleValue?: boolean;
    onToggleChange?: (value: boolean) => void;
    isDestructive?: boolean;
    subText?: string;
}

const SettingsItem: FC<SettingsItemProps> = ({ 
    title, 
    iconName, 
    onPress, 
    isToggle = false, 
    toggleValue = false, 
    onToggleChange,
    isDestructive = false,
    subText
}) => {
    const isAction = onPress || isToggle;
    const Component = isAction ? TouchableOpacity : View;

    return (
        <Component 
            style={styles.itemContainer} 
            onPress={onPress}
            disabled={!onPress && !isToggle}
        >
            <View style={styles.itemLeft}>
                <View style={styles.iconWrapper}>
                    <Icon name={iconName} size={20} color={isDestructive ? Colors.destructive : Colors.textSecondary} />
                </View>
                <View>
                    <Text style={[styles.itemTitle, isDestructive && styles.destructiveText]}>
                        {title}
                    </Text>
                    {subText && <Text style={styles.itemSubText}>{subText}</Text>}
                </View>
            </View>
            
            <View style={styles.itemRight}>
                {isToggle ? (
                    <Switch
                        value={toggleValue}
                        onValueChange={onToggleChange}
                        trackColor={{ false: Colors.placeholder, true: Colors.accent }}
                        thumbColor={Colors.white}
                    />
                ) : (
                    onPress && <Icon name="chevron-right" size={20} color={Colors.textSecondary} />
                )}
            </View>
        </Component>
    );
};


// --- Main Screen ---
const SettingsScreen: FC<SettingsScreenProps> = ({ navigation }) => {
    const { logout } = useAuth(); // Assuming useAuth provides a logout function
    const [isPushEnabled, setIsPushEnabled] = React.useState(true);

    const handleLogout = () => {
        NativeAlert.alert(
            "Confirm Logout",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Logout", onPress: logout, style: "destructive" }
            ]
        );
    };

    const handleTogglePush = (value: boolean) => {
        setIsPushEnabled(value);
        // In a production app, this would call a service function:
        // settingsService.updatePushNotifications(value);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle='dark-content' />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon name="arrow-left" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={styles.iconButton} /> 
            </View>

            <ScrollView style={styles.container}>
                
                {/* Account Section */}
                <Text style={styles.sectionHeader}>Account</Text>
                <SettingsItem
                    title="Profile Information"
                    iconName="user"
                    onPress={() => navigation.navigate('ProfileScreen' as never)}
                    subText="Update your name and email address"
                />
                <SettingsItem
                    title="Change Password"
                    iconName="lock"
                    onPress={() => NativeAlert.alert('Action', 'Navigate to password change screen')}
                />
                
                {/* Notifications Section */}
                <Text style={styles.sectionHeader}>Notifications</Text>
                <SettingsItem
                    title="Push Notifications"
                    iconName="bell"
                    isToggle
                    toggleValue={isPushEnabled}
                    onToggleChange={handleTogglePush}
                    subText={isPushEnabled ? 'Alerts will be sent to your device' : 'Notifications are currently disabled'}
                />
                
                {/* Support & Legal Section */}
                <Text style={styles.sectionHeader}>Support & Legal</Text>
                <SettingsItem
                    title="Terms of Service"
                    iconName="book"
                    onPress={() => NativeAlert.alert('Action', 'Open Terms of Service')}
                />
                <SettingsItem
                    title="Privacy Policy"
                    iconName="shield"
                    onPress={() => NativeAlert.alert('Action', 'Open Privacy Policy')}
                />
                <SettingsItem
                    title="App Version"
                    iconName="info"
                    subText="1.0.0 (Build 42)"
                />

                {/* Logout Section */}
                <Text style={styles.sectionHeader} />
                <SettingsItem
                    title="Log Out"
                    iconName="log-out"
                    onPress={handleLogout}
                    isDestructive
                />
                
                <View style={{height: 50}} />
            </ScrollView>
        </SafeAreaView>
    );
};


// --- STYLES ---
const styles = StyleSheet.create({
    safeArea: { 
        flex: 1, 
        backgroundColor: Colors.background || '#f0f4f8' 
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.medium || 16,
        paddingVertical: Spacing.large || 20,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border || '#e2e8f0',
        backgroundColor: Colors.card || 'white',
    },
    iconButton: { padding: Spacing.small || 8 },
    headerTitle: { 
        fontSize: FontSizes.h2 || 24, 
        fontWeight: 'bold' as 'bold', 
        color: Colors.text || '#1a202c' 
    },
    container: {
        paddingHorizontal: Spacing.large || 20,
        paddingBottom: Spacing.large || 20,
    },
    sectionHeader: {
        fontSize: FontSizes.body || 16,
        fontWeight: 'bold' as 'bold',
        color: Colors.primary || '#007AFF',
        marginTop: Spacing.large || 20,
        marginBottom: Spacing.small || 8,
        textTransform: 'uppercase',
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.card || 'white',
        paddingVertical: Spacing.medium || 12,
        paddingHorizontal: Spacing.medium || 16,
        borderRadius: Radii.medium || 8,
        marginBottom: 1, // Slight separation for list items
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconWrapper: {
        marginRight: Spacing.medium || 10,
        width: 30, // Fixed width for consistent alignment
        alignItems: 'center',
    },
    itemTitle: {
        fontSize: FontSizes.body || 16,
        color: Colors.text || '#2d3748',
        fontWeight: '500' as '500',
    },
    itemSubText: {
        fontSize: FontSizes.bodySecondary || 12,
        color: Colors.textSecondary || '#718096',
        marginTop: 2,
    },
    itemRight: {
        marginLeft: Spacing.medium || 10,
    },
    destructiveText: {
        color: Colors.destructive || 'red',
        fontWeight: '700' as '700',
    }
});

export default SettingsScreen;