// ===== FILE: app/src/screens/AlertsScreen.tsx (Production Ready) ===== 

import React, { FC, useState, useEffect } from 'react';
import { 
    StyleSheet, 
    View, 
    Text, 
    ScrollView, 
    TouchableOpacity, 
    StatusBar, 
    Modal, 
    Alert as NativeAlert,
    ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { useAlerts } from '../contexts/AlertContext'; 
// NOTE: Adjust the path if your theme is not directly inside 'src'
import { Colors, Spacing, Radii, FontSizes } from '../theme/theme'; 


type AlertsScreenProps = StackScreenProps<any, 'AlertsScreen'>; 

const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'N/A';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const parseMetadata = (metadata: string | any): any => {
    if (typeof metadata === 'string') {
        try {
            return JSON.parse(metadata);
        } catch {
            return {};
        }
    }
    return metadata || {};
};

// --- STYLES (Retained from your code) ---
const getStyles = (colors: typeof Colors) => StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.medium,
        paddingVertical: Spacing.large,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.background,
    },
    iconButton: { padding: Spacing.small },
    headerTitle: { fontSize: FontSizes.h2, fontWeight: 'bold' as 'bold', color: colors.text },
    container: {
        padding: Spacing.large,
    },
    card: {
        backgroundColor: colors.card,
        padding: Spacing.medium,
        borderRadius: Radii.medium,
        marginBottom: Spacing.medium,
        borderLeftWidth: 4,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.small,
    },
    statusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusCircle: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: Spacing.small,
    },
    cardStatus: {
        fontSize: FontSizes.bodySecondary,
        fontWeight: 'bold' as 'bold',
    },
    cardQuery: {
        fontSize: FontSizes.body,
        fontWeight: '600' as '600',
        marginBottom: Spacing.small,
        color: colors.text,
    },
    cardDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.small,
    },
    cardIntent: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.primary,
        fontWeight: '500' as '500',
    },
    cardEntity: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.accent,
        fontWeight: '500' as '500',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: Spacing.medium,
        marginTop: Spacing.small,
    },
    cardDate: {
        fontSize: FontSizes.bodySecondary,
        color: colors.textSecondary,
    },
    menuButton: {
        padding: Spacing.small,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    menuPositioner: {
        position: 'absolute',
        top: 60,
        right: 20,
        backgroundColor: colors.card,
        borderRadius: Radii.small,
        overflow: 'hidden',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: Spacing.xLarge,
        padding: Spacing.large,
    },
    emptyText: {
        fontSize: FontSizes.h2,
        color: colors.text,
        fontWeight: '600' as '600',
        marginBottom: Spacing.small,
    },
    emptySubtext: {
        fontSize: FontSizes.bodySecondary,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    processingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.secondary,
        paddingHorizontal: Spacing.small,
        paddingVertical: 2,
        borderRadius: Radii.small,
        marginLeft: Spacing.small,
        gap: 4, // Added small gap for indicator
    },
    processingText: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.white,
        fontWeight: 'bold' as 'bold',
    },
    debugContainer: {
        backgroundColor: colors.card,
        padding: Spacing.medium,
        borderRadius: Radii.small,
        marginBottom: Spacing.medium,
        marginHorizontal: Spacing.large,
    },
    debugText: {
        fontSize: FontSizes.bodySecondary,
        color: colors.textSecondary,
        fontFamily: 'monospace',
    },
    errorText: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.destructive,
        textAlign: 'center',
        marginBottom: Spacing.medium,
    }
});

const menuStyles = (colors: typeof Colors) => StyleSheet.create({
    menuContainer: {
        paddingVertical: Spacing.small,
        backgroundColor: colors.card,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.medium,
        paddingHorizontal: Spacing.medium,
    },
    menuText: {
        fontSize: FontSizes.body,
        color: colors.text,
        marginLeft: Spacing.medium,
    },
});

// --- ALERT CARD COMPONENT ---
interface AlertCardProps {
    alert: {
        id: string;
        rawQuery: string;
        intent: string;
        entity: string;
        status: 'Active' | 'Paused';
        createdAt: Date;
        metadata: string;
        runFrequency: number;
    };
}

const AlertCard: FC<AlertCardProps> = ({ alert }) => {
    // Correctly reference context actions
    const { pauseAlert, resumeAlert, deleteAlert } = useAlerts(); 
    const styles = getStyles(Colors);
    const mStyles = menuStyles(Colors);

    const [isMenuVisible, setIsMenuVisible] = useState(false);
    
    const metadata = parseMetadata(alert.metadata);
    // Check if AI is currently processing OR if intent is placeholder
    const isProcessing = metadata.aiProcessing === true || alert.intent === 'Processing with AI...'; 
    const isActive = alert.status === 'Active' && !isProcessing;
    
    // Status colors: Active (accent), Processing (primary), Paused (placeholder)
    const statusColor = isActive ? Colors.accent : (isProcessing ? Colors.primary : Colors.placeholder); 
    
    const handleAction = async (action: 'toggle' | 'delete') => {
        setIsMenuVisible(false);

        if (action === 'toggle') {
            const currentStatus = alert.status;
            const actionName = currentStatus === 'Active' ? 'pause' : 'resume';
            const actionFunc = currentStatus === 'Active' ? pauseAlert : resumeAlert;
            
            try {
                await actionFunc(alert.id); // Use alert.id
            } catch (error) {
                NativeAlert.alert('Error', `Failed to ${actionName} alert.`);
            }
        } else if (action === 'delete') {
            NativeAlert.alert(
                "Confirm Deletion",
                `Are you sure you want to delete the alert: "${alert.rawQuery}"?`,
                [
                    { text: "Cancel", style: "cancel" },
                    { 
                        text: "Delete", 
                        onPress: async () => {
                            try {
                                await deleteAlert(alert.id); // Use alert.id
                            } catch (error) {
                                NativeAlert.alert('Error', `Failed to delete alert.`);
                            }
                        }, 
                        style: "destructive" 
                    }
                ]
            );
        }
    };

    return (
        <TouchableOpacity style={[styles.card, { borderLeftColor: statusColor }]} activeOpacity={0.8}>
            <View style={styles.cardHeader}>
                <View style={styles.statusIndicator}>
                    <View style={[styles.statusCircle, { backgroundColor: statusColor }]} />
                    <Text style={[styles.cardStatus, { color: statusColor }]}>
                        {isProcessing ? 'Processing' : alert.status}
                        {isProcessing && (
                            <View style={styles.processingBadge}>
                                <ActivityIndicator size="small" color={Colors.white} /> 
                                <Text style={styles.processingText}>AI</Text>
                            </View>
                        )}
                    </Text>
                </View>

                <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuButton}>
                    <Icon name="more-vertical" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>

            <Text style={styles.cardQuery} numberOfLines={2}>{alert.rawQuery}</Text>
            
            <View style={styles.cardDetails}>
                <Text style={styles.cardIntent}>Type: {alert.intent}</Text>
                <Text style={styles.cardEntity}>About: {alert.entity}</Text>
            </View>
            
            <View style={styles.cardFooter}>
                <Text style={styles.cardDate}>Tracking Since {formatDate(alert.createdAt)}</Text>
                <Text style={styles.cardDate}>Run Freq: {alert.runFrequency} min</Text>
            </View>
            
            <Modal
                transparent={true}
                animationType="fade"
                visible={isMenuVisible}
                onRequestClose={() => setIsMenuVisible(false)}
            >
                <TouchableOpacity activeOpacity={1} style={styles.modalOverlay} onPress={() => setIsMenuVisible(false)}>
                    <View style={styles.menuPositioner}>
                        <AlertActionMenu 
                            alert={alert} 
                            onAction={handleAction} 
                            onClose={() => setIsMenuVisible(false)} 
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </TouchableOpacity>
    );
};

// --- ALERT ACTION MENU COMPONENT ---
interface AlertActionMenuProps {
    alert: AlertCardProps['alert'];
    onAction: (action: 'toggle' | 'delete') => void;
    onClose: () => void;
}

const AlertActionMenu: FC<AlertActionMenuProps> = ({ alert, onAction }) => {
    const mStyles = menuStyles(Colors);
    const isCurrentlyActive = alert.status === 'Active';

    return (
        <View style={mStyles.menuContainer}>
            <TouchableOpacity style={mStyles.menuItem} onPress={() => onAction('toggle')}>
                <Icon name={isCurrentlyActive ? 'pause-circle' : 'play-circle'} size={18} color={Colors.primary} />
                <Text style={mStyles.menuText}>
                    {isCurrentlyActive ? 'Pause Alert' : 'Activate Alert'}
                </Text>
            </TouchableOpacity>
            <TouchableOpacity style={mStyles.menuItem} onPress={() => onAction('delete')}>
                <Icon name="trash-2" size={18} color={Colors.destructive} />
                <Text style={[mStyles.menuText, { color: Colors.destructive }]}>Delete Alert</Text>
            </TouchableOpacity>
        </View>
    );
};

// --- MAIN SCREEN COMPONENT ---
const AlertsScreen: FC<AlertsScreenProps> = ({ navigation }) => {
    const { alerts, loading, error, refreshAlerts } = useAlerts(); 
    const styles = getStyles(Colors);

    const handleRefresh = async () => {
        await refreshAlerts(); 
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle='dark-content' /> 
            
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon name="arrow-left" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Active Alerts ({alerts.length})</Text>
                <TouchableOpacity onPress={handleRefresh} style={styles.iconButton}>
                    <Icon name="refresh-cw" size={20} color={Colors.text} />
                </TouchableOpacity>
            </View>
            
            {/* Debug Info (visible only in development) */}
            {__DEV__ && (
                <View style={styles.debugContainer}>
                    <Text style={styles.debugText}>Debug: {alerts.length} alerts, loading: {loading.toString()}</Text>
                    {error && <Text style={styles.errorText}>Error: {error}</Text>}
                </View>
            )}
            
            <ScrollView contentContainerStyle={styles.container}>
                {loading ? (
                    <View style={styles.emptyState}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                        <Text style={styles.emptyText}>Loading your alerts...</Text>
                        <Text style={styles.emptySubtext}>Fetching data from database</Text>
                    </View>
                ) : error ? (
                    <View style={styles.emptyState}>
                        <Icon name="alert-triangle" size={48} color={Colors.destructive} style={{marginBottom: Spacing.small}} />
                        <Text style={styles.emptyText}>Failed to load alerts</Text>
                        <Text style={styles.emptySubtext}>{error}</Text>
                        <TouchableOpacity onPress={handleRefresh} style={{ marginTop: Spacing.medium }}>
                            <Text style={{ color: Colors.primary }}>Tap to retry</Text>
                        </TouchableOpacity>
                    </View>
                ) : alerts.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Icon name="zap" size={48} color={Colors.placeholder} style={{marginBottom: Spacing.small}} />
                        <Text style={styles.emptyText}>You haven't set up any alerts yet.</Text>
                        <Text style={styles.emptySubtext}>Go to the Home screen or click below to begin.</Text>
                        <TouchableOpacity 
                            onPress={() => navigation.navigate('CreateAlert' as never)} 
                            style={{ marginTop: Spacing.medium, padding: Spacing.small }}
                        >
                            <Text style={{ color: Colors.primary, fontWeight: 'bold' }}>Create New Alert</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    // Render the fixed AlertCard list
                    alerts.map((alert) => <AlertCard key={alert.id} alert={alert} />)
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default AlertsScreen;