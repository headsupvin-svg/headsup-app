// ===== FILE: app/src/components/CustomDrawerContent.tsx (JSX Cleanup Fix) ===== 

import React from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { DrawerContentScrollView, DrawerItemList, DrawerContentComponentProps } from '@react-navigation/drawer';
import { DrawerItem } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../contexts/AuthContext'; 
import { useUser } from '../contexts/UserContext'; 
import { Colors, Spacing, FontSizes } from '../theme/theme'; 

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
    const { logout, user } = useAuth(); 
    const { profile } = useUser(); 

    const profileName = user?.name || user?.email?.split('@')[0] || 'User';
    const subscriptionStatus = profile?.subscriptionStatus || 'FREE';

    return (
        <View style={styles.container}>
            <DrawerContentScrollView {...props}>
                <View style={styles.header}>
                    <Icon name="head-alert" size={50} color={Colors.primary} />
                    <Text style={styles.appName}>HeadsUp App</Text>
                    {user && (
                        <>
                            <Text style={styles.userName}>{profileName}</Text>
                            <Text style={[styles.userStatus, subscriptionStatus === 'PRO' && styles.proStatus]}>
                                {subscriptionStatus}
                            </Text>
                        </>
                    )}
                    {/* CRITICAL FIX: Ensure no raw text here. All text is wrapped in <Text>. */}
                </View>
                
                <DrawerItemList {...props} />
                
                {/* Custom Item: Upgrade (Show only if not PRO) */}
                {subscriptionStatus !== 'PRO' && (
                    <DrawerItem
                        label="Upgrade to Pro"
                        onPress={() => props.navigation.navigate('Upgrade' as never)} 
                        icon={({ color, size }) => <Icon name="crown" size={size} color={color} />}
                        style={styles.upgradeItem}
                        labelStyle={styles.upgradeLabel}
                    />
                )}

                <View style={styles.separator} />

                <DrawerItem
                    label="Help & Support"
                    onPress={() => Linking.openURL('mailto:support@headsup.com')}
                    icon={({ color, size }) => <Icon name="help-circle-outline" size={size} color={color} />}
                />

                {user && (
                    <DrawerItem
                        label="Logout"
                        onPress={logout}
                        icon={({ color, size }) => <Icon name="logout" size={size} color={Colors.destructive} />}
                        labelStyle={styles.logoutLabel}
                    />
                )}

            </DrawerContentScrollView>
            <View style={styles.footer}>
                {/* Ensure version text is also correctly wrapped and styled */}
                <Text style={styles.versionText}>v1.0.0 (Production Build)</Text>
            </View>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: Spacing.large,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    appName: {
        fontSize: FontSizes.h4,
        fontWeight: 'bold' as 'bold',
        color: Colors.text,
        marginTop: Spacing.small,
    },
    userName: {
        fontSize: FontSizes.body,
        color: Colors.text,
        fontWeight: '600' as '600',
        marginTop: Spacing.small,
    },
    userStatus: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.textSecondary,
        marginTop: 2,
        paddingHorizontal: Spacing.small,
        paddingVertical: 2,
        borderRadius: 5,
        backgroundColor: Colors.border,
    },
    proStatus: {
        color: Colors.white,
        backgroundColor: Colors.accent,
        fontWeight: 'bold' as 'bold',
    },
    separator: {
        borderBottomColor: Colors.border,
        borderBottomWidth: 1,
        marginVertical: Spacing.small,
        marginHorizontal: Spacing.medium,
    },
    upgradeItem: {
        backgroundColor: Colors.warning,
        marginHorizontal: Spacing.small,
        borderRadius: 8,
        marginTop: Spacing.small,
    },
    upgradeLabel: {
        fontWeight: 'bold' as 'bold',
        color: Colors.text,
    },
    logoutLabel: {
        color: Colors.destructive,
    },
    footer: {
        padding: Spacing.small,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        alignItems: 'center',
    },
    versionText: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.textSecondary,
    },
});

export default CustomDrawerContent;