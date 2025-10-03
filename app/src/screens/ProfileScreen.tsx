import React, { FC } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { Colors, Spacing, Radii, FontSizes } from '../theme';

type ProfileScreenProps = StackScreenProps<any, 'Profile'>;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.medium,
        paddingVertical: Spacing.large,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        backgroundColor: Colors.background,
    },
    iconButton: { padding: Spacing.small },
    headerTitle: { fontSize: FontSizes.h2, fontWeight: 'bold', color: Colors.text },
    container: {
        flex: 1,
        padding: Spacing.large,
    },
    profileHeader: {
        alignItems: 'center',
        paddingVertical: Spacing.large,
        marginBottom: Spacing.large,
        backgroundColor: Colors.card,
        borderRadius: Radii.medium,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.medium,
    },
    userName: { fontSize: FontSizes.h2, color: Colors.text, fontWeight: 'bold' as 'bold' },
    userEmail: { fontSize: FontSizes.bodySecondary, color: Colors.textSecondary, marginBottom: Spacing.large },
    
    sectionTitle: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.textSecondary,
        marginTop: Spacing.medium,
        marginBottom: Spacing.small,
        textTransform: 'uppercase',
        paddingHorizontal: Spacing.small,
    },
    settingsGroup: {
        backgroundColor: Colors.card,
        borderRadius: Radii.medium,
        marginBottom: Spacing.large,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.medium,
        paddingHorizontal: Spacing.medium,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    settingIconContainer: {
        width: 30,
        marginRight: Spacing.medium,
    },
    settingLabel: {
        flex: 1,
        fontSize: FontSizes.body,
        color: Colors.text,
    }
});

const SettingItem: FC<any> = ({ icon, label, isDestructive = false, onPress }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
        <View style={styles.settingIconContainer}>
            <Icon name={icon} size={20} color={isDestructive ? Colors.destructive : Colors.textSecondary} />
        </View>
        <Text style={[styles.settingLabel, isDestructive && { color: Colors.destructive }]}>{label}</Text>
        <Icon name="chevron-right" size={18} color={Colors.textSecondary} />
    </TouchableOpacity>
);

const ProfileScreen: FC<ProfileScreenProps> = ({ navigation }) => {
    const user = { name: 'Palle', email: 'palle@headsup.com' };

    const handleSignOut = () => {
        alert('Signed out! (Mock action)');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle='light-content' />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon name="arrow-left" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile & Settings</Text>
                <View style={styles.iconButton} />
            </View>
            
            <ScrollView style={styles.container}>
                
                <View style={styles.profileHeader}>
                    <View style={styles.avatar}>
                        <Icon name="user" size={32} color={Colors.white} />
                    </View>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userEmail}>{user.email}</Text>
                </View>

                <Text style={styles.sectionTitle}>Account</Text>
                <View style={styles.settingsGroup}>
                    <SettingItem icon="credit-card" label="Manage Subscription" onPress={() => navigation.navigate('Payments')} />
                    <SettingItem icon="lock" label="Security & Password" onPress={() => {}} />
                    <SettingItem icon="bell" label="Notification Preferences" onPress={() => {}} />
                </View>
                
                <Text style={styles.sectionTitle}>General</Text>
                <View style={styles.settingsGroup}>
                    <SettingItem icon="help-circle" label="Help & Support" onPress={() => {}} />
                    <SettingItem icon="file-text" label="Privacy Policy" onPress={() => {}} />
                </View>

                <View style={styles.settingsGroup}>
                    <SettingItem icon="log-out" label="Sign Out" isDestructive onPress={handleSignOut} />
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

export default ProfileScreen;